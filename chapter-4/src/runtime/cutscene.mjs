// app/src/runtime/cutscene.mjs — Diegetic archival SVG travel cutscenes (~1.45s, skippable on click or Escape)
const CUTSCENE_CONFIGS = {
  time_lapse: {
    eyebrow: 'SCENE TRANSITION · TIME LAPSE',
    caption: '2008-12 惠斯勒 → 数月后 · 雷德蒙德书桌',
    audioCue: 'paper_flip',
    svg: `
      <svg viewBox="0 0 420 120" class="cutscene-svg" aria-hidden="true">
        <line x1="36" y1="62" x2="384" y2="62" stroke="#D7B472" stroke-opacity="0.35" stroke-width="2" />
        <line x1="36" y1="62" x2="384" y2="62" stroke="#F0E5CE" stroke-width="2.5" stroke-dasharray="348" class="cs-sweep" />
        <g class="cs-ticks" stroke="#D7B472" stroke-width="1.8">
          <line x1="60" y1="52" x2="60" y2="72" />
          <line x1="140" y1="54" x2="140" y2="70" />
          <line x1="220" y1="54" x2="220" y2="70" />
          <line x1="300" y1="54" x2="300" y2="70" />
          <line x1="360" y1="50" x2="360" y2="74" />
        </g>
        <rect x="44" y="20" width="32" height="24" rx="2" fill="none" stroke="#F0E5CE" stroke-width="1.6" />
        <line x1="44" y1="28" x2="76" y2="28" stroke="#D7B472" stroke-width="1.6" />
        <rect x="344" y="20" width="32" height="24" rx="2" fill="none" stroke="#D7B472" stroke-width="1.6" />
        <line x1="344" y1="28" x2="376" y2="28" stroke="#D7B472" stroke-width="1.6" />
        <circle cx="60" cy="62" r="4.5" fill="#D7B472" class="cs-travel-dot" />
      </svg>`
  },
  train: {
    eyebrow: 'CROSS-CONTINENT RAIL · ~3 DAYS',
    caption: '多伦多经水牛城 ── 近三天火车赴西雅图 / 99 号楼',
    audioCue: 'train_rail',
    svg: `
      <svg viewBox="0 0 420 120" class="cutscene-svg" aria-hidden="true">
        <line x1="24" y1="88" x2="396" y2="88" stroke="#D7B472" stroke-width="2" />
        <line x1="24" y1="96" x2="396" y2="96" stroke="#F0E5CE" stroke-opacity="0.45" stroke-width="1.5" />
        <g class="cs-rail-ties" stroke="#D7B472" stroke-opacity="0.65" stroke-width="2.5">
          <line x1="36" y1="85" x2="36" y2="99" /><line x1="76" y1="85" x2="76" y2="99" />
          <line x1="116" y1="85" x2="116" y2="99" /><line x1="156" y1="85" x2="156" y2="99" />
          <line x1="196" y1="85" x2="196" y2="99" /><line x1="236" y1="85" x2="236" y2="99" />
          <line x1="276" y1="85" x2="276" y2="99" /><line x1="316" y1="85" x2="316" y2="99" />
          <line x1="356" y1="85" x2="356" y2="99" /><line x1="396" y1="85" x2="396" y2="99" />
        </g>
        <g class="cs-train-windows">
          <rect x="64" y="34" width="292" height="44" rx="5" fill="#181614" stroke="#F0E5CE" stroke-width="1.8" />
          <rect x="82" y="44" width="44" height="22" rx="2" fill="#2A2622" stroke="#D7B472" stroke-width="1.2" />
          <rect x="140" y="44" width="44" height="22" rx="2" fill="#2A2622" stroke="#D7B472" stroke-width="1.2" />
          <rect x="198" y="44" width="44" height="22" rx="2" fill="#2A2622" stroke="#D7B472" stroke-width="1.2" />
          <rect x="256" y="44" width="44" height="22" rx="2" fill="#2A2622" stroke="#D7B472" stroke-width="1.2" />
          <rect x="314" y="44" width="26" height="22" rx="2" fill="#2A2622" stroke="#D7B472" stroke-width="1.2" />
        </g>
      </svg>`
  },
  flight_walk: {
    eyebrow: 'TORONTO YYZ → CALIFORNIA SFO',
    caption: 'YYZ → SFO 飞赴加州 · 步行穿行 Google 走廊',
    audioCue: 'footsteps',
    svg: `
      <svg viewBox="0 0 420 120" class="cutscene-svg" aria-hidden="true">
        <path d="M 42 84 Q 150 14 256 76" fill="none" stroke="#D7B472" stroke-width="2" stroke-dasharray="6 5" class="cs-arc" />
        <line x1="256" y1="76" x2="378" y2="76" stroke="#F0E5CE" stroke-opacity="0.5" stroke-width="2" stroke-dasharray="4 6" />
        <circle cx="42" cy="84" r="4" fill="#F0E5CE" />
        <circle cx="256" cy="76" r="4" fill="#D7B472" />
        <circle cx="378" cy="76" r="4" fill="#F0E5CE" />
        <g class="cs-step-dots" fill="#D7B472">
          <circle cx="286" cy="76" r="3" />
          <circle cx="316" cy="76" r="3" />
          <circle cx="346" cy="76" r="3" />
        </g>
        <path d="M 142 36 L 158 41 L 144 48 L 146 42 Z" fill="#F0E5CE" class="cs-plane" />
      </svg>`
  },
  remote_link: {
    eyebrow: 'CROSS-BORDER SSH TUNNEL · 2011',
    caption: '签证受限赴蒙特利尔 ⇄ 深夜远程连线加州 GPU',
    audioCue: 'rack_hum',
    svg: `
      <svg viewBox="0 0 420 120" class="cutscene-svg" aria-hidden="true">
        <rect x="40" y="38" width="64" height="44" rx="4" fill="#181614" stroke="#F0E5CE" stroke-width="1.8" />
        <line x1="52" y1="54" x2="92" y2="54" stroke="#D7B472" stroke-width="1.6" />
        <line x1="52" y1="64" x2="82" y2="64" stroke="#F0E5CE" stroke-opacity="0.6" stroke-width="1.6" />
        <rect x="316" y="38" width="64" height="44" rx="4" fill="#181614" stroke="#D7B472" stroke-width="1.8" />
        <circle cx="332" cy="54" r="3" fill="#7CE6A2" />
        <circle cx="346" cy="54" r="3" fill="#D7B472" />
        <line x1="328" y1="68" x2="368" y2="68" stroke="#F0E5CE" stroke-opacity="0.6" stroke-width="1.6" />
        <line x1="112" y1="60" x2="308" y2="60" stroke="#D7B472" stroke-width="2.2" stroke-dasharray="8 6" class="cs-link-pulse" />
        <line x1="210" y1="22" x2="210" y2="98" stroke="#F0E5CE" stroke-opacity="0.25" stroke-width="1.2" stroke-dasharray="3 4" />
      </svg>`
  },
  handoff: {
    eyebrow: 'REMOTE CHECKPOINT · 18% WER',
    caption: '蒙特利尔远程封版 · 18% 模型交接山景城团队',
    audioCue: 'tile_snap',
    svg: `
      <svg viewBox="0 0 420 120" class="cutscene-svg" aria-hidden="true">
        <line x1="56" y1="62" x2="364" y2="62" stroke="#D7B472" stroke-opacity="0.35" stroke-width="2" />
        <rect x="44" y="42" width="48" height="40" rx="4" fill="#181614" stroke="#F0E5CE" stroke-width="1.8" />
        <text x="68" y="67" text-anchor="middle" fill="#D7B472" font-size="13" font-family="monospace">18%</text>
        <rect x="328" y="42" width="48" height="40" rx="4" fill="#181614" stroke="#D7B472" stroke-width="1.8" />
        <text x="352" y="67" text-anchor="middle" fill="#F0E5CE" font-size="11" font-family="monospace">MV</text>
        <rect x="104" y="54" width="22" height="16" rx="2" fill="#D7B472" class="cs-packet" />
      </svg>`
  }
};

let activeCleanup = null;

export function playTravelCutscene(type, { audio, onMidpoint, onDone } = {}) {
  const cfg = CUTSCENE_CONFIGS[type] || CUTSCENE_CONFIGS.time_lapse;
  if (activeCleanup) {
    activeCleanup(true);
  }

  const overlay = typeof document !== 'undefined' ? document.getElementById('travel-cutscene') : null;
  if (!overlay) {
    onMidpoint?.();
    onDone?.();
    return () => {};
  }

  let finished = false;
  let midpointRan = false;
  const timers = [];

  const runMidpoint = () => {
    if (midpointRan) return;
    midpointRan = true;
    onMidpoint?.();
  };

  overlay.innerHTML = `
    <div class="cutscene-card" data-cutscene-type="${type}">
      <div class="cutscene-eyebrow">${cfg.eyebrow}</div>
      <div class="cutscene-visual">${cfg.svg}</div>
      <div class="cutscene-caption">${cfg.caption}</div>
      <div class="cutscene-skip">点击或按 Esc 跳过</div>
    </div>
  `;
  overlay.classList.remove('is-leaving');
  overlay.hidden = false;
  document.body?.classList?.add('cutscene-active');

  if (cfg.audioCue) {
    audio?.playCue?.(cfg.audioCue);
  }

  const cleanup = (silent = false) => {
    if (finished) return;
    finished = true;
    for (const id of timers) clearTimeout(id);
    overlay.removeEventListener('click', handleSkip);
    window.removeEventListener('keydown', handleKey, true);
    document.body?.classList?.remove('cutscene-active');
    runMidpoint();
    overlay.hidden = true;
    overlay.classList.remove('is-leaving');
    overlay.innerHTML = '';
    if (activeCleanup === cleanup) activeCleanup = null;
    if (!silent) onDone?.();
  };

  const handleSkip = e => {
    e?.stopPropagation?.();
    cleanup(false);
  };

  const handleKey = e => {
    if (finished) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      cleanup(false);
    }
  };

  activeCleanup = cleanup;
  overlay.addEventListener('click', handleSkip);
  window.addEventListener('keydown', handleKey, true);

  // Swap 3D scene seamlessly at ~48% while overlay is opaque (~700ms of 1450ms)
  timers.push(setTimeout(() => runMidpoint(), 700));
  timers.push(setTimeout(() => overlay.classList.add('is-leaving'), 1220));
  timers.push(setTimeout(() => cleanup(false), 1450));

  return () => cleanup(false);
}
