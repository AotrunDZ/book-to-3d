// app/src/runtime/engine.mjs — Shared 3D runtime (Three.js + archival book-style-kit + raycast/keyboard + __gm hook)
import * as THREE from '../../vendor/three/three.module.min.js';
import {
  configureRenderer,
  CameraDirector,
  registerDerivedRole
} from '../../vendor/book-style-kit/index.mjs';
import { ArchivalAudio } from './audio.mjs';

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
    this.focusIndex = 0;
    this.hovered = null;
    this.activeScene = null;
    this.sceneRegistry = new Map();
    this.onHudUpdate = null;

    registerChapter4DerivedRoles();

    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: captureMode || testMode });
    configureRenderer(THREE, this.renderer);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(window.innerWidth, window.innerHeight, false);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#2A2825');
    this.camera = new THREE.PerspectiveCamera(41, window.innerWidth / window.innerHeight, 0.05, 40);
    this.director = new CameraDirector(THREE, this.camera, { captureMode, reducedMotion });

    this.raycaster = new THREE.Raycaster();
    this.pointer = new THREE.Vector2();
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

  switchScene(id, { immediate = false } = {}) {
    const builder = this.sceneRegistry.get(id);
    if (!builder) throw new Error(`Unknown scene: ${id}`);

    const doSwap = () => {
      if (this.activeScene?.root) this.scene.remove(this.activeScene.root);
      this.interactables = [];
      this.focusIndex = 0;
      this.hovered = null;
      this.activeScene = builder(this);
      this.scene.add(this.activeScene.root);
      this.activeScene.enter({ immediate: true });
      this.emit('scene.entered', { scene: id });
      if (this.onHudUpdate) this.onHudUpdate();
    };

    if (immediate || this.reducedMotion || this.captureMode || !this.activeScene) {
      doSwap();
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

  registerInteractable(meshOrGroup, { id, label, onActivate }) {
    meshOrGroup.userData.interactableId = id;
    meshOrGroup.userData.interactableLabel = label;
    meshOrGroup.userData.onActivate = onActivate;
    this.interactables.push({ id, label, object: meshOrGroup, onActivate });
  }

  triggerAction(id) {
    const item = this.interactables.find(x => x.id === id);
    if (!item) return false;
    item.onActivate();
    if (this.onHudUpdate) this.onHudUpdate();
    return true;
  }

  bindInputs() {
    window.addEventListener('resize', () => {
      this.camera.aspect = window.innerWidth / window.innerHeight;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(window.innerWidth, window.innerHeight, false);
    });

    this.canvas.addEventListener('pointermove', e => {
      const rect = this.canvas.getBoundingClientRect();
      this.pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      this.pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      this.director.setPointerNormalized(this.pointer.x, this.pointer.y);
      const hit = this.pickInteractable();
      if (hit !== this.hovered) {
        if (this.hovered) this.applyHoverHighlight(this.hovered.object, false);
        this.hovered = hit;
        if (this.hovered) this.applyHoverHighlight(this.hovered.object, true);
      }
      this.canvas.style.cursor = hit ? 'pointer' : 'default';
      const tip = document.getElementById('hover-tip');
      if (tip) {
        if (hit) {
          tip.textContent = `点击互动 · ${hit.label}`;
          tip.style.display = 'block';
        } else {
          tip.style.display = 'none';
        }
      }
    });

    this.canvas.addEventListener('click', e => {
      const rect = this.canvas.getBoundingClientRect();
      this.pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      this.pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      const hit = this.pickInteractable();
      if (hit) {
        hit.onActivate();
        if (this.onHudUpdate) this.onHudUpdate();
      }
    });

    window.addEventListener('keydown', e => {
      if (!this.interactables.length) return;
      if (e.key === 'Tab' || e.key === 'ArrowRight') {
        e.preventDefault();
        this.focusIndex = (this.focusIndex + 1) % this.interactables.length;
        this.announceFocus();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        this.focusIndex = (this.focusIndex - 1 + this.interactables.length) % this.interactables.length;
        this.announceFocus();
      } else if (e.key === 'Enter' || e.key === ' ') {
        if (document.activeElement?.tagName === 'BUTTON') return;
        e.preventDefault();
        const item = this.interactables[this.focusIndex];
        if (item) {
          item.onActivate();
          if (this.onHudUpdate) this.onHudUpdate();
        }
      }
    });
  }

  applyHoverHighlight(obj, active) {
    if (!obj) return;
    // Restrained archival hover highlight (warm micro-sheen, zero neon; cleanly restores original emissive!)
    obj.traverse(child => {
      if (!child.isMesh || !child.material || Array.isArray(child.material)) return;
      const mat = child.material;
      if (!('emissive' in mat)) return;
      if (active) {
        if (child.userData.__origEmissive === undefined) {
          child.userData.__origEmissive = mat.emissive.getHex();
          child.userData.__origEmissiveIntensity = mat.emissiveIntensity;
        }
        if (child.userData.__origEmissiveIntensity <= 0.1) {
          mat.emissive.set('#4A4236');
          mat.emissiveIntensity = 0.22;
        }
      } else if (child.userData.__origEmissive !== undefined) {
        mat.emissive.setHex(child.userData.__origEmissive);
        mat.emissiveIntensity = child.userData.__origEmissiveIntensity;
        delete child.userData.__origEmissive;
        delete child.userData.__origEmissiveIntensity;
      }
    });
  }

  announceFocus() {
    const item = this.interactables[this.focusIndex];
    const tip = document.getElementById('hover-tip');
    if (tip && item) {
      tip.textContent = `键盘焦点 · ${item.label}（按 Enter 触发）`;
      tip.style.display = 'block';
    }
  }

  pickInteractable() {
    this.raycaster.setFromCamera(this.pointer, this.camera);
    // Filter out hidden interactables (e.g. phase2009 vs phase2010 or unlocked cards!)
    const isEffectivelyVisible = o => {
      let cur = o;
      while (cur) {
        if (cur.visible === false) return false;
        cur = cur.parent;
      }
      return true;
    };
    const targets = this.interactables.filter(i => isEffectivelyVisible(i.object)).map(i => i.object);
    const hits = this.raycaster.intersectObjects(targets, true);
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
      this.director.update(dt);
      if (this.activeScene?.update) this.activeScene.update(dt);
      this.renderer.render(this.scene, this.camera);
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }
}
