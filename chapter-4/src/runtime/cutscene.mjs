// app/src/runtime/cutscene.mjs — Minimal transparent caption + skip HUD controller for 3D WebGL travel cutscenes
import { TRAVEL_CUTSCENE_META } from '../chapter/scenes/travel-cutscenes.mjs';

let activeCleanup = null;

export function mountCutsceneHud({ type, eyebrow, caption, onSkip } = {}) {
  const meta = TRAVEL_CUTSCENE_META[type] || TRAVEL_CUTSCENE_META.time_lapse;
  const resolvedEyebrow = eyebrow || meta.eyebrow;
  const resolvedCaption = caption || meta.caption;

  if (activeCleanup) {
    activeCleanup(false);
  }

  const overlay = typeof document !== 'undefined' ? document.getElementById('travel-cutscene') : null;
  if (!overlay) {
    return () => {};
  }

  let finished = false;

  const bar = document.createElement('div');
  bar.className = 'cutscene-hud-bar';
  if (type) bar.dataset.cutsceneType = type;

  const eyebrowEl = document.createElement('div');
  eyebrowEl.className = 'cutscene-eyebrow';
  eyebrowEl.textContent = resolvedEyebrow;

  const captionEl = document.createElement('div');
  captionEl.className = 'cutscene-caption';
  captionEl.textContent = resolvedCaption;

  const skipEl = document.createElement('div');
  skipEl.className = 'cutscene-skip';
  skipEl.textContent = '点击或按 Esc 跳过';

  bar.appendChild(eyebrowEl);
  bar.appendChild(captionEl);
  bar.appendChild(skipEl);

  overlay.replaceChildren(bar);
  overlay.classList.remove('is-leaving');
  overlay.hidden = false;
  document.body?.classList?.add('cutscene-active');

  const finish = (triggerSkip = false) => {
    if (finished) return;
    finished = true;
    overlay.removeEventListener('click', handleClick);
    window.removeEventListener('keydown', handleKey, true);
    document.body?.classList?.remove('cutscene-active');
    overlay.hidden = true;
    overlay.classList.remove('is-leaving');
    overlay.replaceChildren();
    if (activeCleanup === finish) activeCleanup = null;
    if (triggerSkip) onSkip?.();
  };

  const handleClick = e => {
    e?.stopPropagation?.();
    finish(true);
  };

  const handleKey = e => {
    if (finished) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      finish(true);
    } else if (['Enter', ' ', 'Tab', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) {
      e.preventDefault();
      e.stopPropagation();
    }
  };

  activeCleanup = finish;
  overlay.addEventListener('click', handleClick);
  window.addEventListener('keydown', handleKey, true);

  return () => finish(false);
}
