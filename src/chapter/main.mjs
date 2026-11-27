// app/src/chapter/main.mjs — Chapter 4 BREAKTHROUGH 3D Experience Entry Point
import { ExperienceEngine } from '../runtime/engine.mjs';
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
const elActTag = document.getElementById('hud-act-tag');
const elDrawer = document.getElementById('info-drawer');
const elL1 = document.getElementById('drawer-l1');
const elL2 = document.getElementById('drawer-l2');
const btnStory = document.getElementById('btn-story');
const btnInfo = document.getElementById('btn-info');
const btnSubtitleStory = document.getElementById('btn-subtitle-story');
const tabStory = document.getElementById('tab-story');
const tabL1L2 = document.getElementById('tab-l1l2');
const panelStory = document.getElementById('panel-story');
const panelL1L2 = document.getElementById('panel-l1l2');

// Populate static chapter epigraph once
const elEpiZh = document.getElementById('story-epigraph-zh');
const elEpiEn = document.getElementById('story-epigraph-en');
const elEpiAttr = document.getElementById('story-epigraph-attr');
if (elEpiZh) elEpiZh.textContent = CHAPTER_EPIGRAPH.zh;
if (elEpiEn) elEpiEn.textContent = CHAPTER_EPIGRAPH.en;
if (elEpiAttr) elEpiAttr.textContent = CHAPTER_EPIGRAPH.attribution;

let activeTab = 'story';
let lastChronicleKey = null;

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

function openDrawer(tabName) {
  setDrawerTab(tabName);
  elDrawer.classList.add('open');
  syncDrawerButtonState();
}

function toggleDrawer(tabName) {
  if (elDrawer.classList.contains('open') && activeTab === tabName) {
    elDrawer.classList.remove('open');
  } else {
    openDrawer(tabName);
  }
  syncDrawerButtonState();
}

function syncDrawerButtonState() {
  const isOpen = elDrawer.classList.contains('open');
  document.body.classList.toggle('drawer-open', isOpen);
  btnStory?.setAttribute('aria-expanded', String(isOpen && activeTab === 'story'));
  btnInfo?.setAttribute('aria-expanded', String(isOpen && activeTab === 'l1l2'));
  if (btnSubtitleStory) {
    btnSubtitleStory.textContent = isOpen && activeTab === 'story' ? '收起本幕原书故事 ▾' : '展开本幕原书故事 ▸';
  }
}

function resolveChronicleKey() {
  const sceneId = engine.activeScene?.id || 'whistler';
  if (sceneId === 'redmond') {
    const sub = engine.activeScene?.getState?.()?.subphase;
    return sub === '2010_gpu' ? 'redmond_2010' : 'redmond_2009';
  }
  return sceneId;
}

function renderChronicle(key) {
  const data = SCENE_CHRONICLES[key];
  if (!data) return;
  if (elActTag) elActTag.textContent = data.actTag;
  if (lastChronicleKey === key) return;
  lastChronicleKey = key;

  const actTagEl = document.getElementById('story-act-tag');
  const headEl = document.getElementById('story-headline');
  const linksEl = document.getElementById('story-arc-links');
  const parasEl = document.getElementById('story-paragraphs');
  const quotesSec = document.getElementById('story-quotes-sec');
  const quotesEl = document.getElementById('story-quotes');
  const peopleEl = document.getElementById('story-people');
  const cluesEl = document.getElementById('story-desk-clues');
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

  if (cluesEl) cluesEl.textContent = data.deskClues;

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
  elL1.textContent = h.l1;
  elL2.textContent = h.l2;

  const curSceneId = engine.activeScene.id;
  document.querySelectorAll('[data-jump-scene]').forEach(btn => {
    btn.classList.toggle('is-active', btn.dataset.jumpScene === curSceneId);
  });
  renderChronicle(resolveChronicleKey());
}
engine.onHudUpdate = syncHud;

btnStory?.addEventListener('click', () => toggleDrawer('story'));
btnSubtitleStory?.addEventListener('click', () => toggleDrawer('story'));
btnInfo?.addEventListener('click', () => toggleDrawer('l1l2'));
tabStory?.addEventListener('click', () => { setDrawerTab('story'); syncDrawerButtonState(); });
tabL1L2?.addEventListener('click', () => { setDrawerTab('l1l2'); syncDrawerButtonState(); });
document.getElementById('btn-close-drawer')?.addEventListener('click', () => {
  elDrawer.classList.remove('open');
  syncDrawerButtonState();
});

window.addEventListener('keydown', e => {
  if (e.target && ['INPUT', 'TEXTAREA'].includes(e.target.tagName)) return;
  if (e.key === 's' || e.key === 'S') {
    toggleDrawer('story');
  } else if (e.key === 'Escape' && elDrawer.classList.contains('open')) {
    elDrawer.classList.remove('open');
    syncDrawerButtonState();
  }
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
    openStory: () => openDrawer('story'),
    closeDrawer: () => { elDrawer.classList.remove('open'); syncDrawerButtonState(); },
    state: () => ({
      scene: engine.activeScene?.id,
      chronicleKey: resolveChronicleKey(),
      data: engine.activeScene?.getState?.(),
      render: engine.getRenderStats(),
      interactables: engine.interactables.map(x => ({ id: x.id, name: x.name, label: x.label }))
    }),
    objects: () => engine.getSemanticObjects(),
    events: () => [...engine.events]
  };
}
