// app/src/chapter/main.mjs — Chapter 4 BREAKTHROUGH 3D Experience Entry Point
import { ExperienceEngine } from '../runtime/engine.mjs';
import { preloadChapterModels, getModelRegistryStatus } from '../runtime/gltf-role-loader.mjs';
import { buildWhistlerScene, buildFollowupScene } from './scenes/whistler-followup.mjs';
import { buildRedmondScene } from './scenes/redmond.mjs';
import { buildMontrealScene } from './scenes/montreal.mjs';
import { buildAndroidScene } from './scenes/android.mjs';
import { CHAPTER_EPIGRAPH, CHAPTER_TIMELINE, SCENE_CHRONICLES } from './chronicle.mjs';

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
const elChoices = document.getElementById('hud-choices');
const elActTag = document.getElementById('hud-act-tag');
const elShotTag = document.getElementById('hud-shot-tag');
const elDrawer = document.getElementById('info-drawer');
const elCompleteBanner = document.getElementById('chapter-complete-banner');
const elLivePanel = document.getElementById('live-acoustic-panel');
const elLiveReadout = document.getElementById('live-acoustic-readout');
const sliderNoise = document.getElementById('slider-acoustic-noise');
const valNoise = document.getElementById('val-acoustic-noise');
const sliderDrift = document.getElementById('slider-acoustic-drift');
const valDrift = document.getElementById('val-acoustic-drift');
const btnResample = document.getElementById('btn-acoustic-resample');
const btnRetrain = document.getElementById('btn-acoustic-retrain');
const elL1 = document.getElementById('drawer-l1');
const elL2 = document.getElementById('drawer-l2');
const btnInfo = document.getElementById('btn-info');
const tabL1L2 = document.getElementById('tab-l1l2');
const tabStory = document.getElementById('tab-story');
const panelL1L2 = document.getElementById('panel-l1l2');
const panelStory = document.getElementById('panel-story');

const elEpiZh = document.getElementById('story-epigraph-zh');
const elEpiEn = document.getElementById('story-epigraph-en');
const elEpiAttr = document.getElementById('story-epigraph-attr');
if (elEpiZh) elEpiZh.textContent = CHAPTER_EPIGRAPH.zh;
if (elEpiEn) elEpiEn.textContent = CHAPTER_EPIGRAPH.en;
if (elEpiAttr) elEpiAttr.textContent = CHAPTER_EPIGRAPH.attribution;

let activeTab = 'l1l2';
let lastChronicleKey = null;
let currentLiveAcoustic = null;

function updateLiveAcousticDisplay(la) {
  if (!elLivePanel) return;
  currentLiveAcoustic = la || null;
  if (!la) {
    elLivePanel.hidden = true;
    return;
  }
  elLivePanel.hidden = false;
  if (elLiveReadout) elLiveReadout.textContent = `命中 ${la.accPct}% · 批次 #${la.batchId}`;
  if (sliderNoise && document.activeElement !== sliderNoise) sliderNoise.value = String(la.noisePct);
  if (valNoise) valNoise.textContent = `${la.noisePct}%`;
  if (sliderDrift && document.activeElement !== sliderDrift) sliderDrift.value = String(la.driftPct);
  if (valDrift) valDrift.textContent = `${la.driftPct > 0 ? '+' : ''}${la.driftPct}%`;
  if (btnRetrain) {
    btnRetrain.textContent = la.trainWithNoise ? '还原安静训练' : '含噪重训对比';
    btnRetrain.classList.toggle('is-active', Boolean(la.trainWithNoise));
  }
}

function setDrawerTab(tabName) {
  activeTab = tabName;
  const isStory = tabName === 'story';
  tabStory?.classList.toggle('active', isStory);
  tabL1L2?.classList.toggle('active', !isStory);
  tabStory?.setAttribute('aria-selected', String(isStory));
  tabL1L2?.setAttribute('aria-selected', String(!isStory));
  panelStory?.classList.toggle('active', isStory);
  panelL1L2?.classList.toggle('active', !isStory);
}

function syncDrawerButtonState() {
  const isOpen = elDrawer.classList.contains('open');
  document.body.classList.toggle('drawer-open', isOpen);
  btnInfo?.setAttribute('aria-expanded', String(isOpen));
}

function openDrawer(tabName = 'l1l2') {
  setDrawerTab(tabName);
  elDrawer.classList.add('open');
  syncDrawerButtonState();
}

function resolveChronicleKey() {
  const sceneId = engine.activeScene?.id || 'whistler';
  if (sceneId === 'redmond') {
    const sub = engine.activeScene?.getState?.()?.subphase;
    if (sub === '2009_standing') return 'redmond_2009';
    if (sub === '2011_printer') return 'montreal';
    return 'redmond_2010';
  }
  return sceneId;
}

function renderChronicle(key) {
  const data = SCENE_CHRONICLES[key];
  if (!data) return;
  if (lastChronicleKey === key) return;
  lastChronicleKey = key;

  const actTagEl = document.getElementById('story-act-tag');
  const headEl = document.getElementById('story-headline');
  const linksEl = document.getElementById('story-arc-links');
  const parasEl = document.getElementById('story-paragraphs');
  const quotesSec = document.getElementById('story-quotes-sec');
  const quotesEl = document.getElementById('story-quotes');
  const peopleEl = document.getElementById('story-people');
  const timelineEl = document.getElementById('story-timeline');

  if (actTagEl) actTagEl.textContent = data.actTag;
  if (headEl) headEl.textContent = data.headline;

  if (linksEl) {
    linksEl.replaceChildren();
    for (const line of [data.prevLink, data.nextLink]) {
      const div = document.createElement('div');
      div.textContent = line;
      linksEl.appendChild(div);
    }
  }

  if (parasEl) {
    parasEl.replaceChildren();
    for (const p of data.paragraphs) {
      const pEl = document.createElement('p');
      pEl.textContent = p.text;
      const pill = document.createElement('span');
      pill.className = 'page-pill';
      pill.textContent = p.pages;
      pEl.appendChild(pill);
      parasEl.appendChild(pEl);
    }
  }

  if (quotesSec && quotesEl) {
    quotesEl.replaceChildren();
    if (data.quotes && data.quotes.length > 0) {
      quotesSec.style.display = 'block';
      for (const q of data.quotes) {
        const card = document.createElement('div');
        card.className = 'story-quote-card';
        const qEn = document.createElement('div');
        qEn.className = 'story-quote-en';
        qEn.textContent = `${q.en} (${q.page})`;
        const qZh = document.createElement('div');
        qZh.className = 'story-quote-zh';
        qZh.textContent = q.zh;
        card.appendChild(qEn);
        card.appendChild(qZh);
        quotesEl.appendChild(card);
      }
    } else {
      quotesSec.style.display = 'none';
    }
  }

  if (peopleEl) {
    peopleEl.replaceChildren();
    for (const person of data.people) {
      const li = document.createElement('li');
      const strong = document.createElement('strong');
      strong.textContent = `${person.name}：`;
      li.appendChild(strong);
      li.appendChild(document.createTextNode(person.note));
      peopleEl.appendChild(li);
    }
  }

  if (timelineEl) {
    timelineEl.replaceChildren();
    const curSceneId = engine.activeScene?.id;
    for (const item of CHAPTER_TIMELINE) {
      const li = document.createElement('li');
      if (item.key === curSceneId) li.className = 'current';
      li.textContent = `${item.label} — ${item.brief}`;
      timelineEl.appendChild(li);
    }
  }
}

function syncHud() {
  if (!engine.activeScene?.getHud) return;
  const h = engine.activeScene.getHud();
  elTitle.textContent = h.sceneTitle;
  elRole.textContent = h.role;
  elSubtitle.textContent = h.subtitle;
  if (elActTag) elActTag.textContent = h.actTag || h.sceneTitle;
  if (elShotTag) elShotTag.textContent = h.shotTag || '';
  if (elCompleteBanner) elCompleteBanner.hidden = !Boolean(h.chapterComplete);
  if (elChoices) {
    elChoices.replaceChildren();
    if (Array.isArray(h.choices) && h.choices.length > 0) {
      for (const ch of h.choices) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'hud-choice-btn';
        btn.textContent = ch.label;
        btn.addEventListener('click', () => {
          ch.onSelect?.();
          syncHud();
        });
        elChoices.appendChild(btn);
      }
      elChoices.hidden = false;
    } else {
      elChoices.hidden = true;
    }
  }
  elL1.textContent = h.l1;
  elL2.textContent = h.l2;
  updateLiveAcousticDisplay(h.liveAcoustic);

  const curSceneId = engine.activeScene.id;
  document.querySelectorAll('[data-jump-scene]').forEach(btn => {
    btn.classList.toggle('is-active', btn.dataset.jumpScene === curSceneId);
  });
  renderChronicle(resolveChronicleKey());
}
engine.onHudUpdate = syncHud;

btnInfo?.addEventListener('click', () => {
  if (elDrawer.classList.contains('open')) elDrawer.classList.remove('open');
  else openDrawer('l1l2');
  syncDrawerButtonState();
});
tabL1L2?.addEventListener('click', () => { setDrawerTab('l1l2'); syncDrawerButtonState(); });
tabStory?.addEventListener('click', () => { setDrawerTab('story'); syncDrawerButtonState(); });
document.getElementById('btn-close-drawer')?.addEventListener('click', () => {
  elDrawer.classList.remove('open');
  syncDrawerButtonState();
});

window.addEventListener('keydown', e => {
  if (e.target && ['INPUT', 'TEXTAREA'].includes(e.target.tagName)) return;
  if (e.key === 'Escape' && elDrawer.classList.contains('open')) {
    elDrawer.classList.remove('open');
    syncDrawerButtonState();
  }
});

document.getElementById('btn-motion')?.addEventListener('click', e => {
  engine.reducedMotion = !engine.reducedMotion;
  engine.director.reducedMotion = engine.reducedMotion;
  if (engine.hands) engine.hands.reducedMotion = engine.reducedMotion;
  e.target.textContent = engine.reducedMotion ? '动态：简' : '动态：开';
});
document.getElementById('btn-mute')?.addEventListener('click', e => {
  engine.audio.muted = !engine.audio.muted;
  e.target.textContent = engine.audio.muted ? '声音：关' : '声音：开';
});
document.querySelectorAll('[data-jump-scene]').forEach(btn => {
  btn.addEventListener('click', () => engine.switchScene(btn.dataset.jumpScene));
});
document.getElementById('btn-complete-story')?.addEventListener('click', () => openDrawer('story'));
document.getElementById('btn-complete-replay')?.addEventListener('click', () => engine.switchScene('whistler'));

sliderNoise?.addEventListener('input', e => {
  if (!currentLiveAcoustic) return;
  currentLiveAcoustic.onNoiseChange?.(Number(e.target.value));
  const h = engine.activeScene?.getHud?.();
  if (h?.subtitle && elSubtitle) elSubtitle.textContent = h.subtitle;
  updateLiveAcousticDisplay(h?.liveAcoustic);
});
sliderDrift?.addEventListener('input', e => {
  if (!currentLiveAcoustic) return;
  currentLiveAcoustic.onDriftChange?.(Number(e.target.value));
  const h = engine.activeScene?.getHud?.();
  if (h?.subtitle && elSubtitle) elSubtitle.textContent = h.subtitle;
  updateLiveAcousticDisplay(h?.liveAcoustic);
});
btnResample?.addEventListener('click', () => {
  if (!currentLiveAcoustic) return;
  currentLiveAcoustic.onResample?.();
  syncHud();
});
btnRetrain?.addEventListener('click', () => {
  if (!currentLiveAcoustic) return;
  currentLiveAcoustic.onToggleRetrain?.();
  syncHud();
});

await preloadChapterModels();
engine.switchScene(initialScene, { immediate: true });

// LOOP.md 10.4: window.__gm exists ONLY in ?test=1 or ?capture=1, NEVER in ?playtest=1 or normal mode
if ((testMode || captureMode) && !playtestMode) {
  window.__gm = {
    goto: (sceneId) => engine.switchScene(sceneId, { immediate: true }),
    do: (actionId) => engine.triggerAction(actionId),
    openStory: () => openDrawer('story'),
    openL1L2: () => openDrawer('l1l2'),
    closeDrawer: () => { elDrawer.classList.remove('open'); syncDrawerButtonState(); },
    state: () => ({
      scene: engine.activeScene?.id,
      chronicleKey: resolveChronicleKey(),
      data: engine.activeScene?.getState?.(),
      hands: engine.hands?.getState?.(),
      render: engine.getRenderStats(),
      models: getModelRegistryStatus(),
      interactables: engine.interactables.map(x => ({ id: x.id, name: x.name, label: x.label, gesture: x.gesture }))
    }),
    objects: () => engine.getSemanticObjects(),
    events: () => [...engine.events],
    previewCutscene: (type, t) => engine.previewCutscene3D(type, t),
    clearPreviewCutscene: () => engine.clearPreviewCutscene3D()
  };
}
