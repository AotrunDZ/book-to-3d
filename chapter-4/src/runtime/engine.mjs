// app/src/runtime/engine.mjs — Shared 3D runtime (Three.js + archival book-style-kit + raycast/keyboard + __gm hook)
import * as THREE from '../../vendor/three/three.module.min.js';
import {
  configureRenderer,
  CameraDirector,
  registerDerivedRole
} from '../../vendor/book-style-kit/index.mjs';
import { ArchivalAudio } from './audio.mjs';
import { mountCutsceneHud } from './cutscene.mjs';
import { FirstPersonHandsRig } from './first-person-hands.mjs';
import { buildTravelCutscene3D, TRAVEL_CUTSCENE_META } from '../chapter/scenes/travel-cutscenes.mjs';

export function inferGestureFromId(id = '') {
  const s = String(id).toLowerCase();
  if (s.includes('keyboard')) return 'type';
  if (
    s.includes('monitor') ||
    s.includes('rack') ||
    s.includes('printer') ||
    s.includes('bookshelf') ||
    s.includes('calendar') ||
    s.includes('window')
  ) return 'inspect';
  if (s.includes('lever') || s.includes('pull') || s.includes('dispatch')) return 'pull';
  if (s.includes('toggle') || s.includes('switch') || s.includes('chip') || s.includes('lamp')) return 'press';
  if (s.includes('phone')) return 'pickup';
  if (s.startsWith('tile.') || s.includes('pair_') || s.includes('dock_')) return 'place';
  if (s.includes('envelope') || s.includes('flip') || s.includes('slip') || s.includes('card') || s.includes('next_') || s.includes('enter_') || s.includes('epilogue')) return 'flip';
  return 'press';
}

export function registerChapter4DerivedRoles() {
  registerDerivedRole('paper.card.matte', { parent: 'paper.card', color: '#F2ECE0', roughOffset: 0.16 });
  registerDerivedRole('paper.card.envelope', { parent: 'paper.card', color: '#E6DBC2', roughOffset: 0.16 });
  registerDerivedRole('paper.card.folder_voice', { parent: 'paper.card', color: '#D4C29A', roughOffset: 0.12 });
  registerDerivedRole('paper.card.folder_video', { parent: 'paper.card', color: '#636E78', roughOffset: 0.12 });
  registerDerivedRole('plastic.colored.deadline_gate', { parent: 'plastic.colored', color: '#8B4439', roughOffset: 0.08 });
  registerDerivedRole('metal.painted_steel.rack_accent', { parent: 'metal.painted_steel', color: '#2F4E73', roughOffset: 0 });
  registerDerivedRole('plastic.matte_black.phone_body', { parent: 'plastic.matte_black', color: '#3B4047', roughOffset: 0.05 });
  registerDerivedRole('plastic.matte_black.phone_handset', { parent: 'plastic.matte_black', color: '#25292E', roughOffset: -0.08 });
  registerDerivedRole('ceramic.white.stoneware', { parent: 'ceramic.white', color: '#DCD5C6', roughOffset: 0.06 });
  registerDerivedRole('paper.notebook.linen', { parent: 'paper.notebook', color: '#DED6C4', roughOffset: 0.12 });
  registerDerivedRole('fabric.upholstery.blotter', { parent: 'fabric.upholstery', color: '#394D43', roughOffset: 0.05 });
  registerDerivedRole('metal.painted_steel.lamp_study', { parent: 'metal.painted_steel', color: '#384D42', roughOffset: 0 });
  registerDerivedRole('metal.brushed.track_bed', { parent: 'metal.brushed', color: '#9BA2AA', roughOffset: 0.05, metalOffset: 0.14 });
  registerDerivedRole('metal.brushed.machined', { parent: 'metal.brushed', color: '#C6CDD4', roughOffset: 0.03, metalOffset: 0.16 });
  registerDerivedRole('wall.plaster.study_cool', { parent: 'wall.plaster', color: '#BAC4BC', roughOffset: 0.06 });
  registerDerivedRole('wood.varnished.ash_cool', { parent: 'wood.varnished', color: '#B7B3A6', roughOffset: 0.08 });
  registerDerivedRole('fabric.casual.dahl_navy', { parent: 'fabric.casual', color: '#455466', roughOffset: 0.06 });
  registerDerivedRole('fabric.casual.dahl_cuff', { parent: 'fabric.casual', color: '#333F4F', roughOffset: 0.14 });
  registerDerivedRole('fabric.casual.jaitly_olive', { parent: 'fabric.casual', color: '#5A5848', roughOffset: 0.08 });
  registerDerivedRole('fabric.casual.vanhoucke_slate', { parent: 'fabric.casual', color: '#7D8790', roughOffset: 0.04 });
  registerDerivedRole('plastic.keycap_ivory', { parent: 'paper.card', color: '#DBD5C8', roughOffset: -0.18 });
}

function collectUniqueMaterials(obj) {
  const mats = new Set();
  if (!obj || typeof obj.traverse !== 'function') return mats;
  obj.traverse(child => {
    if (!child.isMesh || !child.material) return;
    if (Array.isArray(child.material)) {
      for (const m of child.material) {
        if (m) mats.add(m);
      }
    } else {
      mats.add(child.material);
    }
  });
  return mats;
}

export function applyMaterialHighlight(obj, { colorHex, intensity }) {
  if (!obj) return;
  for (const mat of collectUniqueMaterials(obj)) {
    if (!mat || !mat.emissive || typeof mat.emissive.getHex !== 'function') continue;
    const isEmissiveRole =
      mat.userData?.emissive_level === 1 ||
      mat.userData?.emissive_level === 2 ||
      Boolean(mat.emissiveMap);
    const hasOrig = mat.userData?.__origEmissive !== undefined;
    const baseEmissive = hasOrig ? mat.userData.__origEmissive : mat.emissive.getHex();
    const baseIntensity = hasOrig ? mat.userData.__origEmissiveIntensity : mat.emissiveIntensity;
    const eligible =
      !isEmissiveRole &&
      (baseEmissive === 0 || baseIntensity <= 0.1);
    if (!eligible) continue;

    mat.userData = mat.userData || {};
    if (!hasOrig) {
      mat.userData.__origEmissive = baseEmissive;
      mat.userData.__origEmissiveIntensity = baseIntensity;
    }
    mat.emissive.set(colorHex);
    mat.emissiveIntensity = intensity;
  }
}

export function clearMaterialHighlight(obj) {
  if (!obj) return;
  for (const mat of collectUniqueMaterials(obj)) {
    if (!mat || !mat.emissive || typeof mat.emissive.setHex !== 'function') continue;
    if (mat.userData?.__origEmissive !== undefined) {
      mat.emissive.setHex(mat.userData.__origEmissive);
      mat.emissiveIntensity = mat.userData.__origEmissiveIntensity;
      delete mat.userData.__origEmissive;
      delete mat.userData.__origEmissiveIntensity;
    }
  }
}

export class ExperienceEngine {
  constructor(canvas, { captureMode = false, testMode = false, reducedMotion = false } = {}) {
    this.THREE = THREE;
    this.canvas = canvas;
    this.captureMode = captureMode;
    this.testMode = testMode;
    this.reducedMotion = reducedMotion;
    this.audio = new ArchivalAudio();
    this.events = [];
    this.interactables = [];
    this.focusIndex = -1;
    this.hovered = null;
    this.primaryCueObj = null;
    this.cueTime = 0;
    this.activeScene = null;
    this.activeCutscene = null;
    this._previewCutscene = null;
    this._suppressNextClick = false;
    this.sceneRegistry = new Map();
    this.onHudUpdate = null;

    registerChapter4DerivedRoles();

    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: captureMode || testMode
    });
    configureRenderer(THREE, this.renderer);
    this.maxAnisotropy = Math.min(16, this.renderer.capabilities?.getMaxAnisotropy?.() || 8);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(window.innerWidth, window.innerHeight, false);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#2A2825');
    this.camera = new THREE.PerspectiveCamera(41, window.innerWidth / window.innerHeight, 0.05, 40);
    this.scene.add(this.camera);
    this.director = new CameraDirector(THREE, this.camera, { captureMode, reducedMotion });
    this.hands = new FirstPersonHandsRig(THREE, this.camera, { reducedMotion });

    const origApplyShot = this.director.applyBeatShot.bind(this.director);
    this.director.applyBeatShot = (shotType, params, opts) => {
      this.hands.setShotKind(shotType);
      return origApplyShot(shotType, params, opts);
    };

    this.raycaster = new THREE.Raycaster();
    this.pointer = new THREE.Vector2();
    this._pendingPointer = null;
    this._pointerDirty = false;
    this._tmpBox = new THREE.Box3();
    this.clock = new THREE.Clock();

    this.bindInputs();
    this.startLoop();
  }

  emit(type, detail = {}) {
    this.events.push({ type, detail, t: Date.now() });
    if (this.onHudUpdate) this.onHudUpdate();
  }

  registerScene(id, builderFn) {
    this.sceneRegistry.set(id, builderFn);
  }

  _boostSceneTextures(rootObj) {
    if (!rootObj || typeof rootObj.traverse !== 'function') return;
    const maxAniso = this.maxAnisotropy || 8;
    rootObj.traverse(obj => {
      if (!obj.isMesh || !obj.material) return;
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      for (const mat of mats) {
        if (!mat) continue;
        for (const slot of ['map', 'emissiveMap']) {
          const tex = mat[slot];
          if (tex && (tex.isCanvasTexture || tex instanceof THREE.CanvasTexture)) {
            tex.anisotropy = maxAniso;
          }
        }
      }
    });
  }

  _disposeSceneResources(rootObj) {
    if (!rootObj) return;
    const disposedTextures = new Set();
    const disposedGeometries = new Set();
    const walk = (obj, insideGltf = false) => {
      if (!obj) return;
      const isGltfNode = insideGltf || Boolean(obj.userData?.gltfRoleModel);
      if (obj.isMesh) {
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        let hasBlenderMat = false;
        for (const mat of mats) {
          if (!mat) continue;
          if (mat.userData?.blenderModel) hasBlenderMat = true;
          for (const slot of ['map', 'emissiveMap']) {
            const tex = mat[slot];
            if (tex && (tex.isCanvasTexture || tex instanceof THREE.CanvasTexture) && !disposedTextures.has(tex)) {
              // Keep globally cached book-style-kit procedural grain textures & singleton radial contact-shadow texture intact across scene/cutscene swaps
              const isSharedTexture =
                Boolean(obj.userData?.contactShadow) ||
                (tex.wrapS === THREE.RepeatWrapping &&
                  tex.wrapT === THREE.RepeatWrapping &&
                  Boolean(mat.userData?.role));
              if (!isSharedTexture) {
                disposedTextures.add(tex);
                if (typeof tex.dispose === 'function') tex.dispose();
              }
            }
          }
        }
        if (
          !isGltfNode &&
          !hasBlenderMat &&
          obj.geometry &&
          !disposedGeometries.has(obj.geometry) &&
          typeof obj.geometry.dispose === 'function'
        ) {
          disposedGeometries.add(obj.geometry);
          obj.geometry.dispose();
        }
      }
      if (Array.isArray(obj.children)) {
        for (const child of obj.children) {
          walk(child, isGltfNode);
        }
      }
    };
    walk(rootObj, false);
  }

  playCutscene3D(type, { onComplete } = {}) {
    if (this.captureMode || this.reducedMotion) {
      onComplete?.();
      return;
    }
    if (this.activeCutscene) {
      this.activeCutscene.finish();
    }
    if (this._previewCutscene) {
      this.clearPreviewCutscene3D();
    }

    const cs = buildTravelCutscene3D(this.THREE, type);
    const meta = TRAVEL_CUTSCENE_META[type] || TRAVEL_CUTSCENE_META.time_lapse;
    const prevScene = this.activeScene;

    if (this.activeScene?.root) this.activeScene.root.visible = false;
    if (this.hands?.root) this.hands.root.visible = false;
    this.renderInspectorTip(null);

    const prevBg = this.scene.background;
    const prevFov = this.camera.fov;
    const prevCamPos = this.camera.position.clone();
    const prevCamQuat = this.camera.quaternion.clone();

    this.scene.background = cs.bg;
    this.scene.add(cs.root);
    this._boostSceneTextures(cs.root);

    if (meta.audioCue) {
      this.audio.playCue(meta.audioCue);
    }

    let midAudioTimer = null;
    if (type === 'train') {
      midAudioTimer = setTimeout(() => this.audio.playCue('train_rail'), 1100);
    } else if (type === 'flight_walk') {
      midAudioTimer = setTimeout(() => this.audio.playCue('footsteps'), 1100);
    }

    cs.update(this.camera, 0, 0, 0);

    let done = false;
    let unmountHud = () => {};
    const finish = () => {
      if (done) return;
      done = true;
      if (midAudioTimer) {
        clearTimeout(midAudioTimer);
        midAudioTimer = null;
      }
      unmountHud();
      this.scene.remove(cs.root);
      this._disposeSceneResources(cs.root);
      this.scene.background = prevBg;
      this.camera.fov = prevFov;
      this.camera.updateProjectionMatrix();
      this.camera.position.copy(prevCamPos);
      this.camera.quaternion.copy(prevCamQuat);
      if (this.hands?.root) this.hands.root.visible = true;
      this.activeCutscene = null;
      onComplete?.();
      if (this.activeScene === prevScene && this.activeScene?.root) {
        this.activeScene.root.visible = true;
      }
    };

    unmountHud = mountCutsceneHud({
      type,
      eyebrow: meta.eyebrow,
      caption: meta.caption,
      onSkip: () => finish()
    });

    this.activeCutscene = {
      type,
      cs,
      elapsed: 0,
      duration: meta.durationSec || 2.4,
      finish
    };
  }

  previewCutscene3D(type, t = 0.45) {
    this.clearPreviewCutscene3D();
    if (this.activeCutscene) this.activeCutscene.finish();

    const cs = buildTravelCutscene3D(this.THREE, type);
    const meta = TRAVEL_CUTSCENE_META[type] || TRAVEL_CUTSCENE_META.time_lapse;

    if (this.activeScene?.root) this.activeScene.root.visible = false;
    if (this.hands?.root) this.hands.root.visible = false;
    this.renderInspectorTip(null);

    const prevBg = this.scene.background;
    const prevFov = this.camera.fov;
    const prevCamPos = this.camera.position.clone();
    const prevCamQuat = this.camera.quaternion.clone();

    this.scene.background = cs.bg;
    this.scene.add(cs.root);
    this._boostSceneTextures(cs.root);

    const clampedT = Math.max(0, Math.min(1, Number(t) || 0));
    cs.update(this.camera, clampedT, clampedT * (meta.durationSec || 2.5), 0.016);
    const unmountHud = mountCutsceneHud({
      type,
      eyebrow: meta.eyebrow,
      caption: meta.caption,
      onSkip: () => this.clearPreviewCutscene3D()
    });

    this.renderer.render(this.scene, this.camera);
    this._previewCutscene = {
      type,
      cs,
      prevBg,
      prevFov,
      prevCamPos,
      prevCamQuat,
      unmountHud
    };
    return () => this.clearPreviewCutscene3D();
  }

  clearPreviewCutscene3D() {
    const p = this._previewCutscene;
    if (!p) return;
    this._previewCutscene = null;
    p.unmountHud?.();
    this.scene.remove(p.cs.root);
    this._disposeSceneResources(p.cs.root);
    this.scene.background = p.prevBg;
    this.camera.fov = p.prevFov;
    this.camera.updateProjectionMatrix();
    this.camera.position.copy(p.prevCamPos);
    this.camera.quaternion.copy(p.prevCamQuat);
    if (this.activeScene?.root) this.activeScene.root.visible = true;
    if (this.hands?.root) this.hands.root.visible = true;
    this.renderer.render(this.scene, this.camera);
  }

  switchScene(id, { immediate = false, transition = null } = {}) {
    const builder = this.sceneRegistry.get(id);
    if (!builder) throw new Error(`Unknown scene: ${id}`);

    const doSwap = () => {
      if (this._previewCutscene) this.clearPreviewCutscene3D();
      if (this.activeScene?.dispose) this.activeScene.dispose();
      if (this.activeScene?.root) {
        this.scene.remove(this.activeScene.root);
        this._disposeSceneResources(this.activeScene.root);
      }
      this.interactables = [];
      this.focusIndex = -1;
      this._pointerDirty = false;
      this._pendingPointer = null;
      if (this.hovered) this.applyHoverHighlight(this.hovered.object, false);
      this.hovered = null;
      this.renderInspectorTip(null);
      if (this.canvas) this.canvas.style.cursor = 'default';
      this.setPrimaryCue(null);
      this.hands?.setSurfaceMode('desk');
      this.hands?.resetForScene();
      this.activeScene = builder(this);
      this.scene.add(this.activeScene.root);
      this._boostSceneTextures(this.activeScene.root);
      this.activeScene.enter({ immediate: true });
      this.emit('scene.entered', { scene: id });
      if (this.onHudUpdate) this.onHudUpdate();
    };

    if (immediate || this.reducedMotion || this.captureMode || !this.activeScene) {
      if (this.activeCutscene) this.activeCutscene.finish();
      doSwap();
      return;
    }

    const inferredTransitions = {
      'whistler->followup': 'time_lapse',
      'followup->redmond': 'train',
      'redmond->montreal': 'remote_link',
      'montreal->android': 'handoff'
    };
    const resolvedType = transition || inferredTransitions[`${this.activeScene?.id}->${id}`] || null;
    if (resolvedType) {
      this.playCutscene3D(resolvedType, { onComplete: doSwap });
      return;
    }

    this.audio.playCue('slide_click');
    const curtain = document.getElementById('slide-curtain');
    if (curtain) {
      curtain.classList.add('active');
      setTimeout(() => {
        doSwap();
        setTimeout(() => curtain.classList.remove('active'), 140);
      }, 160);
    } else {
      doSwap();
    }
  }

  playSubCutscene(type, onMidpoint) {
    const runMidpoint = () => {
      onMidpoint?.();
      if (this.onHudUpdate) this.onHudUpdate();
    };
    if (this.captureMode || this.reducedMotion) {
      runMidpoint();
      return;
    }
    this.playCutscene3D(type, {
      onComplete: () => {
        if (this.activeScene?.root) this.activeScene.root.visible = true;
        runMidpoint();
      }
    });
  }

  setProtagonist(profileId) {
    this.hands?.setProtagonist(profileId);
  }

  setSurfaceMode(mode) {
    this.hands?.setSurfaceMode(mode);
  }

  registerInteractable(meshOrGroup, { id, name = null, label, gesture = 'auto', handSide = 'auto', handTarget = null, onActivate }) {
    const resolvedGesture = gesture === 'auto' ? inferGestureFromId(id) : gesture;
    meshOrGroup.userData.interactableId = id;
    meshOrGroup.userData.interactableName = name;
    meshOrGroup.userData.interactableLabel = label;
    meshOrGroup.userData.interactableGesture = resolvedGesture;
    meshOrGroup.userData.onActivate = onActivate;
    this.interactables.push({ id, name, label, gesture: resolvedGesture, handSide, handTarget, object: meshOrGroup, onActivate });
  }

  triggerAction(id) {
    const item = this.interactables.find(x => x.id === id);
    if (!item) return false;
    if (item.object && !id.includes('train_backprop')) {
      this.hands?.triggerAction(item.handTarget || item.object, item.gesture || inferGestureFromId(id), { side: item.handSide || 'auto' });
    }
    item.onActivate();
    if (this.onHudUpdate) this.onHudUpdate();
    return true;
  }

  bindInputs() {
    window.addEventListener('resize', () => {
      this.camera.aspect = window.innerWidth / window.innerHeight;
      this.camera.updateProjectionMatrix();
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      this.renderer.setSize(window.innerWidth, window.innerHeight, false);
    });

    this.canvas.addEventListener('pointermove', e => {
      if (document.body.classList.contains('drawer-open')) return;
      this._pendingPointer = { clientX: e.clientX, clientY: e.clientY };
      this._pointerDirty = true;
    });

    this.canvas.addEventListener('pointerleave', () => {
      this._pointerDirty = false;
      this._pendingPointer = null;
      if (this.hovered) this.applyHoverHighlight(this.hovered.object, false);
      this.hovered = null;
      this.hands?.setHoverTarget(null);
      this.canvas.style.cursor = 'default';
      this.renderInspectorTip(null, 'pointer');
    });

    this.canvas.addEventListener('click', e => {
      if (this._suppressNextClick) {
        this._suppressNextClick = false;
        return;
      }
      if (document.body.classList.contains('drawer-open')) return;
      this._pointerDirty = false;
      this.focusIndex = -1;
      const rect = this.canvas.getBoundingClientRect();
      this.pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      this.pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      const hit = this.pickInteractable();
      if (hit) {
        this.hands?.triggerAction(hit.handTarget || hit.object, hit.gesture || inferGestureFromId(hit.id), { side: hit.handSide || 'auto' });
        hit.onActivate();
        if (this.onHudUpdate) this.onHudUpdate();
        const postHit = this.pickInteractable();
        if (postHit !== this.hovered) {
          if (this.hovered) this.applyHoverHighlight(this.hovered.object, false);
          this.hovered = postHit;
          if (this.hovered) this.applyHoverHighlight(this.hovered.object, true);
          this.hands?.setHoverTarget(this.hovered ? (this.hovered.handTarget || this.hovered.object) : null, this.hovered?.gesture || 'press', { side: this.hovered?.handSide || 'auto' });
        }
        this.canvas.style.cursor = postHit ? 'pointer' : 'default';
        this.renderInspectorTip(postHit, 'pointer');
      } else {
        if (this.hovered) this.applyHoverHighlight(this.hovered.object, false);
        this.hovered = null;
        this.hands?.setHoverTarget(null);
        this.canvas.style.cursor = 'default';
        this.renderInspectorTip(null, 'pointer');
      }
    });

    window.addEventListener('keydown', e => {
      if (document.body.classList.contains('drawer-open') || document.body.classList.contains('cutscene-active')) return;
      if (e.key === 'Escape') {
        if (this.focusIndex >= 0 || this.hovered) {
          this._clearFocusAndHover('keyboard');
        }
        return;
      }
      const visibleItems = this.getVisibleInteractables();
      if (!visibleItems.length) return;
      const activeEl = document.activeElement;
      const interactiveTags = new Set(['BUTTON', 'A', 'INPUT', 'SELECT', 'TEXTAREA']);
      const explicitTabAttr = activeEl && typeof activeEl.getAttribute === 'function'
        ? activeEl.getAttribute('tabindex')
        : null;
      const hasExplicitNonNegTabIndex =
        explicitTabAttr !== null &&
        explicitTabAttr !== '' &&
        Number.isFinite(Number(explicitTabAttr)) &&
        Number(explicitTabAttr) >= 0;
      const onInteractiveDom = Boolean(
        activeEl &&
        activeEl !== document.body &&
        activeEl !== document.documentElement &&
        activeEl !== this.canvas &&
        (interactiveTags.has(activeEl.tagName) ||
          (typeof activeEl.tabIndex === 'number' && activeEl.tabIndex >= 0) ||
          hasExplicitNonNegTabIndex)
      );
      if (e.key === 'Tab') {
        if (onInteractiveDom) return;
        // Cycle cleanly through 3D interactables, then release Tab at the ends so keyboard-only users can always reach top HUD buttons!
        if (e.shiftKey) {
          if (this.focusIndex === 0) {
            this._clearFocusAndHover('keyboard');
            return;
          }
          e.preventDefault();
          this.focusIndex = this.focusIndex < 0
            ? visibleItems.length - 1
            : Math.max(0, Math.min(this.focusIndex - 1, visibleItems.length - 1));
          this.announceFocus(visibleItems);
        } else {
          if (this.focusIndex >= visibleItems.length - 1) {
            this._clearFocusAndHover('keyboard');
            return;
          }
          e.preventDefault();
          this.focusIndex = this.focusIndex + 1;
          this.announceFocus(visibleItems);
        }
      } else if (e.key === 'ArrowRight') {
        if (onInteractiveDom) return;
        e.preventDefault();
        this.focusIndex = (this.focusIndex + 1) % visibleItems.length;
        this.announceFocus(visibleItems);
      } else if (e.key === 'ArrowLeft') {
        if (onInteractiveDom) return;
        e.preventDefault();
        this.focusIndex = this.focusIndex <= 0 ? visibleItems.length - 1 : Math.min(this.focusIndex - 1, visibleItems.length - 1);
        this.announceFocus(visibleItems);
      } else if (e.key === 'Enter' || e.key === ' ') {
        if (onInteractiveDom || this.focusIndex < 0 || this.focusIndex >= visibleItems.length) return;
        const item = visibleItems[this.focusIndex];
        if (!item || this.hovered !== item) return;
        e.preventDefault();
        this.hands?.triggerAction(item.handTarget || item.object, item.gesture || inferGestureFromId(item.id), { side: item.handSide || 'auto' });
        item.onActivate();
        if (this.onHudUpdate) this.onHudUpdate();
        const nextVisible = this.getVisibleInteractables();
        if (nextVisible.includes(item)) {
          this.focusIndex = nextVisible.indexOf(item);
          this.renderInspectorTip(item, 'keyboard');
        } else {
          this._clearFocusAndHover('keyboard');
        }
      }
    });
  }

  _clearFocusAndHover(mode = 'keyboard') {
    this.focusIndex = -1;
    if (this.hovered) this.applyHoverHighlight(this.hovered.object, false);
    this.hovered = null;
    this.hands?.setHoverTarget(null);
    if (this.renderer?.domElement) this.renderer.domElement.style.cursor = 'default';
    this.renderInspectorTip(null, mode);
  }

  _isObjectVisible(obj) {
    let cur = obj;
    let reachedScene = false;
    while (cur) {
      if (cur.visible === false) return false;
      if (cur.isScene) reachedScene = true;
      cur = cur.parent;
    }
    return reachedScene;
  }

  getVisibleInteractables() {
    return this.interactables.filter(i => this._isObjectVisible(i.object));
  }

  setPrimaryCue(obj) {
    if (this.primaryCueObj && this.primaryCueObj !== obj && this.hovered?.object !== this.primaryCueObj) {
      this.applyHoverHighlight(this.primaryCueObj, false);
    }
    this.primaryCueObj = obj || null;
  }

  applyCuePulse(dt) {
    if (!this.primaryCueObj || this.hovered?.object === this.primaryCueObj) return;
    if (!this._isObjectVisible(this.primaryCueObj)) return;
    this.cueTime += dt;
    const pulse = this.reducedMotion ? 0.14 : (0.08 + 0.10 * (0.5 + 0.5 * Math.sin(this.cueTime * 3.0)));
    applyMaterialHighlight(this.primaryCueObj, { colorHex: '#6E5B3B', intensity: pulse });
  }

  applyHoverHighlight(obj, active) {
    if (!obj) return;
    // Restrained archival hover highlight (warm micro-sheen, zero neon; cleanly restores original emissive!)
    if (active) {
      applyMaterialHighlight(obj, { colorHex: '#4A4236', intensity: 0.22 });
    } else {
      clearMaterialHighlight(obj);
    }
  }

  renderInspectorTip(item, mode = 'pointer') {
    const tip = document.getElementById('hover-tip');
    if (!tip) return;
    if (!item) {
      tip.style.display = 'none';
      return;
    }
    const titleEl = document.getElementById('hover-tip-title');
    const actionEl = document.getElementById('hover-tip-action');
    const prefix = mode === 'keyboard' ? '［按 Enter 互动］' : '［点击互动］';
    if (titleEl && actionEl) {
      titleEl.textContent = item.name || '场景物件';
      actionEl.textContent = `${prefix} ${item.label}`;
    } else {
      tip.textContent = `${item.name ? item.name + ' — ' : ''}${prefix} ${item.label}`;
    }
    tip.style.display = 'block';
  }

  announceFocus(precomputedVisible) {
    const visibleItems = precomputedVisible || this.getVisibleInteractables();
    if (!visibleItems.length) return;
    const item = visibleItems[this.focusIndex % visibleItems.length];
    if (item) {
      if (this.hovered && this.hovered !== item) this.applyHoverHighlight(this.hovered.object, false);
      this.hovered = item;
      this.applyHoverHighlight(item.object, true);
      this.hands?.setHoverTarget(item.handTarget || item.object, item.gesture || 'press', { side: item.handSide || 'auto' });
      this.renderInspectorTip(item, 'keyboard');
    }
  }

  _processPendingPointerHover() {
    if (!this._pointerDirty || !this._pendingPointer) return;
    this._pointerDirty = false;
    if (document.body.classList.contains('drawer-open')) return;
    const { clientX, clientY } = this._pendingPointer;
    this.focusIndex = -1;
    const rect = this.canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    this.pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    this.pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    this.director.setPointerNormalized(this.pointer.x, this.pointer.y);
    const hit = this.pickInteractable();
    if (hit !== this.hovered) {
      if (this.hovered) this.applyHoverHighlight(this.hovered.object, false);
      this.hovered = hit;
      if (this.hovered) this.applyHoverHighlight(this.hovered.object, true);
      this.hands?.setHoverTarget(
        this.hovered ? (this.hovered.handTarget || this.hovered.object) : null,
        this.hovered?.gesture || 'press',
        { side: this.hovered?.handSide || 'auto' }
      );
    }
    this.canvas.style.cursor = hit ? 'pointer' : 'default';
    this.renderInspectorTip(hit, 'pointer');
  }

  pickInteractable() {
    this.camera.updateMatrixWorld();
    this.raycaster.setFromCamera(this.pointer, this.camera);
    // Filter out hidden interactables and run broad-phase Box3 culling before triangle raycasts
    const broadHits = [];
    for (const item of this.interactables) {
      const obj = item.object;
      if (!this._isObjectVisible(obj)) continue;
      this._tmpBox.setFromObject(obj);
      if (this._tmpBox.isEmpty()) continue;
      this._tmpBox.expandByScalar(0.01);
      if (this.raycaster.ray.intersectsBox(this._tmpBox)) {
        broadHits.push(obj);
      }
    }
    if (!broadHits.length) return null;
    const hits = this.raycaster.intersectObjects(broadHits, true);
    if (!hits.length) return null;
    let obj = hits[0].object;
    while (obj) {
      if (obj.userData?.interactableId) {
        return this.interactables.find(i => i.id === obj.userData.interactableId) || null;
      }
      obj = obj.parent;
    }
    return null;
  }

  getSemanticObjects() {
    const list = [];
    this.scene.traverse(obj => {
      if (obj.userData?.semanticId) {
        list.push({ id: obj.userData.semanticId, visible: obj.visible });
      }
    });
    return list;
  }

  getRenderStats() {
    return {
      calls: this.renderer.info.render.calls,
      triangles: this.renderer.info.render.triangles
    };
  }

  startLoop() {
    const tick = () => {
      const dt = Math.min(this.clock.getDelta(), 0.05);
      if (this.activeCutscene) {
        this.activeCutscene.elapsed += dt;
        const t = Math.min(1, this.activeCutscene.elapsed / this.activeCutscene.duration);
        this.activeCutscene.cs.update(this.camera, t, this.activeCutscene.elapsed, dt);
        this.renderer.render(this.scene, this.camera);
        if (t >= 1) {
          this.activeCutscene.finish();
        }
        requestAnimationFrame(tick);
        return;
      }
      if (this._previewCutscene) {
        this.renderer.render(this.scene, this.camera);
        requestAnimationFrame(tick);
        return;
      }
      this._processPendingPointerHover();
      this.director.update(dt);
      this.applyCuePulse(dt);
      if (this.activeScene?.update) this.activeScene.update(dt);
      if (this.hands) {
        this.hands.setReducedMotion(this.reducedMotion);
        this.hands.update(dt);
      }
      this.renderer.render(this.scene, this.camera);
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }
}
