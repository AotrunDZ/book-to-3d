// app/src/runtime/gltf-role-loader.mjs — Runtime glTF 2.0 loader with strict C14 role-material rebinding
import { createRoleMaterial } from '../../vendor/book-style-kit/index.mjs';

export const CHAPTER_MODEL_MANIFEST = [
  { name: 'voip-telephone', url: './assets/models/voip-telephone.glb' },
  { name: 'dictation-unit', url: './assets/models/dictation-unit.glb' },
  { name: 'architect-desk-lamp', url: './assets/models/architect-desk-lamp.glb' },
  { name: 'california-printer', url: './assets/models/california-printer.glb' },
  { name: 'speech-gpu-tower', url: './assets/models/speech-gpu-tower.glb' },
  { name: 'hinton-figure', url: './assets/models/hinton-figure.glb' }
];

const loadedModels = new Map();
const failedModels = new Map();
const instanceCounts = new Map();
const fallbackCounts = new Map();
const warnedUnknownKeys = new Set();
const KNOWN_SLOT_KEYS = new Set(['variant', 'palette', 'emissive', 'noProcedural']);
let pendingDefaultPreload = null;

function stripBlenderSuffix(rawName) {
  const trimmed = rawName.trim();
  // Avoid stripping a 3-digit decimal value strictly on trailing emissive=<f> (e.g. emissive=0.500)
  if (/\|emissive=\d+\.\d{3}$/.test(trimmed)) return trimmed;
  return trimmed.replace(/(?<=[^\s:.|])\.\d{3}$/, '');
}

/**
 * Parse a Blender material slot name formatted as:
 *   mat::<role>[|variant=<v>][|palette=<i>][|emissive=<f>][|noProcedural=1|true]
 * Strips Blender's trailing `.001` deduplication suffix when preceded by a token.
 * Returns `{ role, opts }` or `null` if the name does not start with `mat::`.
 */
export function parseMaterialSlot(rawName) {
  if (typeof rawName !== 'string') return null;
  const cleaned = stripBlenderSuffix(rawName);
  if (!cleaned.startsWith('mat::')) return null;

  const remainder = cleaned.slice(5);
  const segments = remainder.split('|');
  const role = (segments[0] || '').trim();
  if (!role) return null;

  const opts = {};
  for (let i = 1; i < segments.length; i++) {
    const part = segments[i].trim();
    if (!part) continue;
    const eqIdx = part.indexOf('=');
    if (eqIdx <= 0) continue;
    const key = part.slice(0, eqIdx).trim();
    const val = part.slice(eqIdx + 1).trim();

    if (key === 'variant' && val) {
      opts.variant = val;
    } else if (key === 'palette' && /^\d+$/.test(val)) {
      const idx = Number(val);
      if (Number.isInteger(idx) && idx >= 0) opts.paletteIndex = idx;
    } else if (key === 'emissive' && val !== '') {
      const intensity = Number(val);
      if (Number.isFinite(intensity) && intensity >= 0) opts.emissiveIntensity = intensity;
    } else if (key === 'noProcedural' && (val === '1' || val === 'true')) {
      opts.noProcedural = true;
    } else if (!KNOWN_SLOT_KEYS.has(key)) {
      if (!warnedUnknownKeys.has(key)) {
        warnedUnknownKeys.add(key);
        console.warn(`[gltf-role-loader] Unknown material slot option "${key}=${val}" in "${rawName}"`);
      }
    }
  }

  return { role, opts };
}

function countSceneTriangles(root) {
  let total = 0;
  const visit = obj => {
    if (obj?.isMesh && obj.geometry) {
      const geo = obj.geometry;
      if (geo.index && typeof geo.index.count === 'number') {
        total += Math.floor(geo.index.count / 3);
      } else if (geo.attributes?.position && typeof geo.attributes.position.count === 'number') {
        total += Math.floor(geo.attributes.position.count / 3);
      }
    }
    if (Array.isArray(obj?.children)) {
      for (const child of obj.children) visit(child);
    }
  };
  visit(root);
  return total;
}

/**
 * Asynchronously preload all chapter `.glb` models in parallel in browser environments.
 * Safely no-ops outside a browser (e.g. headless Node unit tests).
 */
export async function preloadChapterModels({ baseUrl = null, manifest = CHAPTER_MODEL_MANIFEST } = {}) {
  if (typeof window === 'undefined' || typeof fetch === 'undefined') {
    return getModelRegistryStatus();
  }

  const isDefaultCall = baseUrl === null && manifest === CHAPTER_MODEL_MANIFEST;
  if (isDefaultCall && pendingDefaultPreload) {
    return pendingDefaultPreload;
  }

  const toLoad = manifest.filter(entry => !loadedModels.has(entry.name));
  if (toLoad.length === 0) {
    return getModelRegistryStatus();
  }

  const run = (async () => {
    let GLTFLoader;
    try {
      ({ GLTFLoader } = await import('../../vendor/three/GLTFLoader.js'));
    } catch (err) {
      const msg = `Failed to load GLTFLoader: ${err?.message || String(err)}`;
      for (const entry of toLoad) {
        failedModels.set(entry.name, msg);
      }
      return getModelRegistryStatus();
    }

    const loader = new GLTFLoader();
    const resolvedBase = baseUrl ?? new URL('../../', import.meta.url);

    await Promise.all(
      toLoad.map(async entry => {
        const modelUrl = new URL(entry.url, resolvedBase).href;
        try {
          const gltf = await loader.loadAsync(modelUrl);
          if (!gltf?.scene) throw new Error(`Empty glTF scene returned for ${entry.name}`);
          const triangles = countSceneTriangles(gltf.scene);
          loadedModels.set(entry.name, { scene: gltf.scene, triangles });
          failedModels.delete(entry.name);
        } catch (err) {
          failedModels.set(entry.name, err?.message || String(err));
        }
      })
    );

    return getModelRegistryStatus();
  })();

  if (isDefaultCall) {
    pendingDefaultPreload = run;
    run.finally(() => {
      if (pendingDefaultPreload === run) pendingDefaultPreload = null;
    });
    return run;
  }
  return run;
}

function resolveOverride(baseRole, baseOpts, override) {
  if (typeof override === 'string') {
    return { resolvedRole: override, mergedOpts: { ...baseOpts } };
  }
  if (override && typeof override === 'object') {
    const { role, opts, ...extraOpts } = override;
    return {
      resolvedRole: role || baseRole,
      mergedOpts: { ...baseOpts, ...(opts || {}), ...extraOpts }
    };
  }
  return { resolvedRole: baseRole, mergedOpts: { ...baseOpts } };
}

function buildMaterialCacheKey(role, era, opts) {
  const entries = Object.keys(opts)
    .sort()
    .map(k => [k, opts[k]]);
  return JSON.stringify([role, era, entries]);
}

/**
 * Instantiate a preloaded `.glb` model, cloning its scene tree, indexing named parts,
 * and rebinding every mesh material strictly through C14 `createRoleMaterial`.
 * Returns `null` (and records fallback telemetry) if `name` has not been preloaded.
 */
export function instantiateRoleModel(
  THREE,
  name,
  era = 'C',
  { roleOverrides = {}, castShadow = true, receiveShadow = true, fallbackOnUnknownSlot = false } = {}
) {
  const cached = loadedModels.get(name);
  if (!cached) {
    fallbackCounts.set(name, (fallbackCounts.get(name) || 0) + 1);
    return null;
  }

  const root = cached.scene.clone(true);
  const parts = {};
  const materialCache = new Map();

  const resolveMeshMaterial = (mat, meshName) => {
    const rawName = mat?.name || '';
    const parsed = parseMaterialSlot(rawName);
    if (!parsed) {
      if (!fallbackOnUnknownSlot) {
        throw new Error(
          `Unmapped material slot in model "${name}" on mesh "${meshName || '<unnamed>'}": "${rawName || '<unnamed>'}" (expected "mat::<role>")`
        );
      }
      const fallbackKey = buildMaterialCacheKey('plastic.matte_black', era, {});
      if (!materialCache.has(fallbackKey)) {
        const created = createRoleMaterial(THREE, 'plastic.matte_black', era, {});
        created.userData.blenderModel = name;
        created.userData.slot = rawName;
        materialCache.set(fallbackKey, created);
      }
      return materialCache.get(fallbackKey);
    }

    const { resolvedRole, mergedOpts } = resolveOverride(
      parsed.role,
      parsed.opts,
      roleOverrides[parsed.role]
    );
    const cacheKey = buildMaterialCacheKey(resolvedRole, era, mergedOpts);
    if (!materialCache.has(cacheKey)) {
      const created = createRoleMaterial(THREE, resolvedRole, era, mergedOpts);
      created.userData.blenderModel = name;
      created.userData.slot = rawName;
      materialCache.set(cacheKey, created);
    }
    return materialCache.get(cacheKey);
  };

  root.traverse(obj => {
    if (obj.name) {
      if (!(obj.name in parts)) parts[obj.name] = obj;
      const alias = obj.name.replace(/(?<=[^\s:.|])\.\d{3}$/, '');
      if (alias && alias !== obj.name && !(alias in parts)) {
        parts[alias] = obj;
      }
    }
    if (obj.isMesh) {
      if (Array.isArray(obj.material)) {
        obj.material = obj.material.map(m => resolveMeshMaterial(m, obj.name));
      } else {
        obj.material = resolveMeshMaterial(obj.material, obj.name);
      }
      obj.castShadow = castShadow;
      obj.receiveShadow = receiveShadow;
    }
  });

  instanceCounts.set(name, (instanceCounts.get(name) || 0) + 1);
  return { root, parts };
}

export function resetModelTelemetry({ keepLoaded = false } = {}) {
  if (!keepLoaded) {
    loadedModels.clear();
  }
  failedModels.clear();
  instanceCounts.clear();
  fallbackCounts.clear();
  warnedUnknownKeys.clear();
  pendingDefaultPreload = null;
}

export function getModelRegistryStatus() {
  const manifestNames = CHAPTER_MODEL_MANIFEST.map(m => m.name);
  const loaded = [...loadedModels.keys()];
  const failed = Object.fromEntries(failedModels.entries());
  const instances = Object.fromEntries(instanceCounts.entries());
  const fallbacks = Object.fromEntries(fallbackCounts.entries());
  const trianglesByModel = Object.fromEntries(
    [...loadedModels.entries()].map(([k, v]) => [k, v.triangles])
  );
  const totalInstances = [...instanceCounts.values()].reduce((a, b) => a + b, 0);
  const totalFallbacks = [...fallbackCounts.values()].reduce((a, b) => a + b, 0);

  return {
    manifestNames,
    loaded,
    failed,
    instances,
    fallbacks,
    totalInstances,
    totalFallbacks,
    trianglesByModel
  };
}

export function registerPreloadedModelForTest(name, sceneObj, triangles = 0) {
  loadedModels.set(name, { scene: sceneObj, triangles });
  failedModels.delete(name);
}
