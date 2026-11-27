// book-style/kit/materials.mjs — Archival PBR material factory & realistic procedural grain textures
import { MATERIAL_ROLES } from './tokens.mjs';

const derivedRoles = new Map();
const textureCache = new Map();

export function registerDerivedRole(name, { parent, color, roughOffset = 0, metalOffset = 0, emissive_level }) {
  if (!MATERIAL_ROLES[parent]) throw new Error(`Unknown parent role: ${parent}`);
  if (color && (color.toUpperCase() === '#FFFFFF' || color.toUpperCase() === '#000000')) {
    throw new Error(`Forbidden pure white/black surface in derived role ${name}: ${color}`);
  }
  derivedRoles.set(name, { parent, color, roughOffset, metalOffset, emissive_level });
}

function hash2d(x, y) {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263);
  n = (n ^ (n >>> 13)) * 1274126177;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

function makeProceduralTexture(THREE, kind, baseHex) {
  if (typeof document === 'undefined') return null;
  const key = `${kind}:${baseHex}`;
  if (textureCache.has(key)) return textureCache.get(key);
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 512, 512);

  if (kind === 'wood') {
    // Subtle multi-plank fine oak grain — zero harsh zebra stripes
    const planks = [0, 170, 342, 512];
    for (let p = 0; p < 3; p++) {
      const y0 = planks[p];
      const y1 = planks[p + 1];
      const shade = p === 1 ? 'rgba(255,244,225,0.025)' : p === 2 ? 'rgba(28,16,8,0.025)' : 'rgba(0,0,0,0)';
      ctx.fillStyle = shade;
      ctx.fillRect(0, y0, 512, y1 - y0);
      // Hairline plank seam
      if (p > 0) {
        ctx.fillStyle = 'rgba(22,14,8,0.14)';
        ctx.fillRect(0, y0, 512, 1.5);
      }
      // Fine organic wood fibers
      for (let i = 0; i < 160; i++) {
        const fy = y0 + hash2d(i, p * 31) * (y1 - y0);
        const alpha = 0.018 + hash2d(i + 7, p * 19) * 0.032;
        const dark = hash2d(i + 3, p * 47) > 0.38;
        ctx.strokeStyle = dark ? `rgba(26,15,7,${alpha.toFixed(3)})` : `rgba(255,242,218,${(alpha * 0.75).toFixed(3)})`;
        ctx.lineWidth = 0.7 + hash2d(i, p) * 1.1;
        ctx.beginPath();
        const wave = (hash2d(i + 11, p) - 0.5) * 4.5;
        const freq = 0.008 + hash2d(i + 23, p) * 0.012;
        const phase = hash2d(i + 41, p) * Math.PI * 2;
        for (let x = 0; x <= 512; x += 32) {
          const yy = fy + Math.sin(x * freq + phase) * wave;
          if (x === 0) ctx.moveTo(x, yy);
          else ctx.lineTo(x, yy);
        }
        ctx.stroke();
      }
    }
    // Fine porous wood grain ticks
    for (let i = 0; i < 900; i++) {
      const x = Math.floor(hash2d(i, 91) * 512);
      const y = Math.floor(hash2d(i, 173) * 512);
      const w = 6 + Math.floor(hash2d(i, 211) * 16);
      ctx.fillStyle = 'rgba(22,13,6,0.035)';
      ctx.fillRect(x, y, w, 1);
    }
  } else if (kind === 'hammered') {
    // Organic speckled enamel micro-pitting (zero diagonal grid artifacts)
    for (let i = 0; i < 3600; i++) {
      const x = Math.floor(hash2d(i, 13) * 512);
      const y = Math.floor(hash2d(i, 37) * 512);
      const r = 1 + hash2d(i, 59) * 2.4;
      const bright = hash2d(i, 83) > 0.5;
      ctx.fillStyle = bright ? 'rgba(255,255,255,0.032)' : 'rgba(10,12,16,0.052)';
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (kind === 'brushed') {
    // Crisp directional brushed aluminum grain with subtle anisotropic sheen bands
    const sheen = ctx.createLinearGradient(0, 0, 512, 0);
    sheen.addColorStop(0.0, 'rgba(20,24,30,0.08)');
    sheen.addColorStop(0.28, 'rgba(255,255,255,0.12)');
    sheen.addColorStop(0.55, 'rgba(20,24,30,0.05)');
    sheen.addColorStop(0.80, 'rgba(255,255,255,0.10)');
    sheen.addColorStop(1.0, 'rgba(20,24,30,0.07)');
    ctx.fillStyle = sheen;
    ctx.fillRect(0, 0, 512, 512);
    for (let y = 0; y < 512; y++) {
      const n = hash2d(y, 17);
      const a = 0.022 + n * 0.064;
      ctx.fillStyle = n > 0.48 ? `rgba(255,255,255,${a.toFixed(3)})` : `rgba(18,22,28,${a.toFixed(3)})`;
      ctx.fillRect(0, y, 512, 1);
    }
  } else if (kind === 'paper') {
    // Organic archival cotton paper fiber speckles
    for (let i = 0; i < 2400; i++) {
      const x = Math.floor(hash2d(i, 101) * 512);
      const y = Math.floor(hash2d(i, 233) * 512);
      ctx.fillStyle = hash2d(i, 307) > 0.45 ? 'rgba(116,100,76,0.042)' : 'rgba(255,252,244,0.035)';
      ctx.fillRect(x, y, 2, 1);
    }
  } else if (kind === 'fabric') {
    // Subtle woven tailored wool twill micro-grain (prevents smooth plastic/clay suit jackets!)
    for (let i = 0; i < 4200; i++) {
      const x = Math.floor(hash2d(i, 41) * 512);
      const y = Math.floor(hash2d(i, 89) * 512);
      const bright = hash2d(i, 127) > 0.5;
      ctx.fillStyle = bright ? 'rgba(255,252,246,0.036)' : 'rgba(14,16,20,0.048)';
      ctx.fillRect(x, y, 2, 2);
    }
  } else if (kind === 'laminate') {
    // Subtle matte corporate desk laminate micro-speckle (breaks flat grey CG look!)
    for (let i = 0; i < 3000; i++) {
      const x = Math.floor(hash2d(i, 67) * 512);
      const y = Math.floor(hash2d(i, 149) * 512);
      ctx.fillStyle = hash2d(i, 251) > 0.5 ? 'rgba(255,255,255,0.022)' : 'rgba(24,28,32,0.028)';
      ctx.fillRect(x, y, 2, 2);
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  if ('colorSpace' in tex && THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
  textureCache.set(key, tex);
  return tex;
}

export function resolveRoleSpec(role, era = 'C', opts = {}) {
  const derived = derivedRoles.get(role);
  const spec = derived ? MATERIAL_ROLES[derived.parent] : MATERIAL_ROLES[role];
  if (!spec) throw new Error(`Unknown material role: ${role}`);

  let hex = derived?.color || opts.paletteColor;
  if (!hex) {
    if (spec.variants) hex = spec.variants[opts.variant || 'medium'] || spec.variants.medium;
    else if (spec.eras) hex = spec.eras[era] || Object.values(spec.eras)[0];
    else if (spec.palette) hex = spec.palette[(opts.paletteIndex || 0) % spec.palette.length];
    else hex = spec.all;
  }
  if (!hex || hex.toUpperCase() === '#FFFFFF' || hex.toUpperCase() === '#000000') {
    throw new Error(`Invalid or forbidden color resolved for role ${role}: ${hex}`);
  }
  const roughRange = spec.rough || [0.6, 0.8];
  const metalRange = spec.metal || [0, 0];
  // Use upper-mid satin roughness (0.52) for varnished wood so oak/chestnut/walnut hold rich grain with zero blown-out specular hotspot!
  const baseRough = role === 'wood.varnished' ? (roughRange[0] + roughRange[1]) * 0.5 + 0.03 : (roughRange[0] + roughRange[1]) * 0.5;
  const roughness = Math.min(1, Math.max(0.02, baseRough + (derived?.roughOffset || 0)));
  const metalness = Math.min(1, Math.max(0, (metalRange[0] + metalRange[1]) * 0.5 + (derived?.metalOffset || 0)));
  const emissive_level = derived?.emissive_level ?? spec.emissive_level ?? 4;
  const inferredGrain = spec.grain || ((role === 'fabric.suit' || role === 'fabric.casual') ? 'fabric' : (role === 'plastic.silver' ? 'laminate' : null));
  return { hex, roughness, metalness, emissive_level, opacity: spec.opacity ?? 1, grain: inferredGrain };
}

export function createRoleMaterial(THREE, role, era = 'C', opts = {}) {
  const resolved = resolveRoleSpec(role, era, opts);
  const params = {
    color: new THREE.Color(resolved.hex),
    roughness: resolved.roughness,
    metalness: resolved.metalness
  };
  if (resolved.opacity < 1) {
    params.transparent = true;
    params.opacity = resolved.opacity;
  }
  if (resolved.emissive_level === 1) {
    params.emissive = new THREE.Color(resolved.hex);
    params.emissiveIntensity = opts.emissiveIntensity ?? 1.15;
  } else if (resolved.emissive_level === 2) {
    params.emissive = new THREE.Color(resolved.hex);
    params.emissiveIntensity = opts.emissiveIntensity ?? 0.35;
  }
  if (opts.map) {
    params.map = opts.map;
    // Do NOT multiply textured canvas art by saturated base tint (prevents red*white=dark-red text bug!)
    params.color = new THREE.Color('#F7F6F3');
    if (resolved.emissive_level === 2 && opts.emissiveIntensity) {
      params.emissiveMap = opts.map;
      params.emissive = new THREE.Color('#F0EFEA');
    }
  } else if (resolved.grain && !opts.noProcedural) {
    const tex = makeProceduralTexture(THREE, resolved.grain, resolved.hex);
    if (tex) {
      params.map = tex;
      params.color = new THREE.Color('#F7F6F3');
    }
  }
  const mat = new THREE.MeshStandardMaterial(params);
  mat.userData = { role, era, variant: opts.variant || null, emissive_level: resolved.emissive_level };
  return mat;
}
