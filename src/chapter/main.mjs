// app/src/chapter/main.mjs — Chapter 4 BREAKTHROUGH 3D Experience Entry Point
import { ExperienceEngine } from '../runtime/engine.mjs';
import { buildWhistlerScene, buildFollowupScene } from './scenes/whistler-followup.mjs';
import { buildRedmondScene } from './scenes/redmond.mjs';
import { buildMontrealScene } from './scenes/montreal.mjs';
import { buildAndroidScene } from './scenes/android.mjs';

const params = new URLSearchParams(window.location.search);
const captureMode = params.get('capture') === '1';
const testMode = params.get('test') === '1';
const playtestMode = params.get('playtest') === '1';
const initialScene = params.get('scene') || 'whistler';

const canvas = document.getElementById('stage-canvas');
const reducedMotionPref = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches || false;
const engine = new ExperienceEngine(canvas, { captureMode, testMode, reducedMotion: reducedMotionPref });

engine.registerScene('whistler', buildWhistlerScene);
engine.registerScene('followup', buildFollowupScene);
engine.registerScene('redmond', buildRedmondScene);
engine.registerScene('montreal', buildMontrealScene);
engine.registerScene('android', buildAndroidScene);

const elTitle = document.getElementById('hud-scene-title');
const elRole = document.getElementById('hud-role');
const elSubtitle = document.getElementById('hud-subtitle');
const elDrawer = document.getElementById('info-drawer');
const elL1 = document.getElementById('drawer-l1');
const elL2 = document.getElementById('drawer-l2');

function syncHud() {
  if (!engine.activeScene?.getHud) return;
  const h = engine.activeScene.getHud();
  elTitle.textContent = h.sceneTitle;
  elRole.textContent = h.role;
  elSubtitle.textContent = h.subtitle;
  elL1.textContent = h.l1;
  elL2.textContent = h.l2;
}
engine.onHudUpdate = syncHud;

document.getElementById('btn-info')?.addEventListener('click', () => {
  elDrawer.classList.toggle('open');
});
document.getElementById('btn-close-drawer')?.addEventListener('click', () => {
  elDrawer.classList.remove('open');
});
document.getElementById('btn-motion')?.addEventListener('click', e => {
  engine.reducedMotion = !engine.reducedMotion;
  engine.director.reducedMotion = engine.reducedMotion;
  e.target.textContent = engine.reducedMotion ? '减少动态：开' : '减少动态：关';
});
document.getElementById('btn-mute')?.addEventListener('click', e => {
  engine.audio.muted = !engine.audio.muted;
  e.target.textContent = engine.audio.muted ? '声音：关' : '声音：开';
});
document.querySelectorAll('[data-jump-scene]').forEach(btn => {
  btn.addEventListener('click', () => engine.switchScene(btn.dataset.jumpScene));
});

engine.switchScene(initialScene, { immediate: true });

// LOOP.md 10.4: window.__gm exists ONLY in ?test=1 or ?capture=1, NEVER in ?playtest=1 or normal mode
if ((testMode || captureMode) && !playtestMode) {
  window.__gm = {
    goto: (sceneId) => engine.switchScene(sceneId, { immediate: true }),
    do: (actionId) => engine.triggerAction(actionId),
    state: () => ({
      scene: engine.activeScene?.id,
      data: engine.activeScene?.getState?.(),
      render: engine.getRenderStats(),
      interactables: engine.interactables.map(x => ({ id: x.id, label: x.label }))
    }),
    objects: () => engine.getSemanticObjects(),
    events: () => [...engine.events]
  };
}
