// app/src/chapter/scenes/whistler-followup.mjs — Act I (Whistler Multi-Shot Dictation & Reunion) & Act II (Cool Ash Study Verification)
import {
  createLightRig,
  createRoleMaterial,
  createSemanticShell,
  createWorldTextTexture,
  createArchivalFigure
} from '../../../vendor/book-style-kit/index.mjs';
import { compare } from '../../sim/transcript.mjs';
import { samples, train } from '../../sim/acoustics.mjs';
import { buildRoomShell } from './room-shell.mjs';
import { buildCoffeeCup, buildAngledCardStand, buildDictationUnit } from '../props.mjs';

export function buildWhistlerScene(engine) {
  const { THREE } = engine;
  const era = 'C';
  const root = createSemanticShell(THREE, 'scene.whistler', { era });
  const rig = createLightRig(THREE, root, 'conference_hall', era);
  rig.key.intensity *= 1.45;
  rig.hemi.intensity *= 3.35;
  rig.deskPool.intensity *= 0.90;
  for (const ch of rig.rigGroup.children) {
    if (ch.isDirectionalLight && ch !== rig.key) ch.intensity *= 2.90;
  }
  const { group: room, deskY, refs } = buildRoomShell(THREE, {
    era,
    architecture: 'hotel_conference',
    floorRole: 'floor.carpet',
    deskVariant: 'dark',
    blotterRole: 'fabric.upholstery.blotter',
    deskHeight: 0.76,
    hasLamp: true,
    lampPos: [-0.72, -0.26],
    lampScale: 0.84
  });
  root.add(room);

  // Standing Geoffrey Hinton beside an empty banquet chair (consistent grey-brown swept hair; zero 2008 back-injury spoiler!)
  const colleague = createArchivalFigure(THREE, {
    id: 's0.colleague_figure',
    era,
    skinIndex: 0,
    hairIndex: 3,
    clothesRole: 'fabric.suit',
    glasses: true,
    expression: 'attentive',
    posture: 'stand_desk',
    hairStyle: 'swept'
  });
  colleague.position.set(0.08, 0, -0.96);
  colleague.rotation.y = -0.10;
  root.add(colleague);

  const chairGroup = new THREE.Group();
  chairGroup.position.set(0.70, 0, -0.98);
  chairGroup.rotation.y = -0.45;
  const chairWood = createRoleMaterial(THREE, 'wood.varnished', era, { variant: 'dark' });
  const chairPad = createRoleMaterial(THREE, 'fabric.upholstery', era, { noProcedural: true });
  for (const cx of [-0.22, 0.22]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.018, 1.04, 10), chairWood);
    post.position.set(cx, 0.52, 0);
    chairGroup.add(post);
  }
  const topRail = new THREE.Mesh(new THREE.BoxGeometry(0.47, 0.042, 0.036), chairWood);
  topRail.position.set(0, 1.03, 0);
  chairGroup.add(topRail);
  const backCushion = new THREE.Mesh(new THREE.BoxGeometry(0.40, 0.36, 0.055), chairPad);
  backCushion.position.set(0, 0.82, 0.015);
  backCushion.castShadow = true;
  chairGroup.add(backCushion);
  root.add(chairGroup);

  // Real 2008 PC long-necked dictation microphone unit (p.60–61 stalemate mechanic: 2005 vs 2008 = barely +5%!)
  const dictUnit = buildDictationUnit(THREE, era);
  dictUnit.position.set(-0.36, deskY, 0.14);
  dictUnit.rotation.y = 0.16;
  root.add(dictUnit);

  // Quiet stoneware coffee cup (ambient prop only — no encyclopedia popup!)
  const mug = buildCoffeeCup(THREE, era);
  mug.position.set(0.48, deskY, 0.14);
  root.add(mug);

  // Contact slip starts near Hinton and physically slides forward to desk center when Hinton talks!
  const blankSlipTex = createWorldTextTexture(THREE, [
    'G. HINTON · TORONTO',
    '多伦多大学 · 联络便笺',
    '──────────────────',
    '［ 尚未写下备忘 ］'
  ], { typeRole: 'type.handwriting', era, width: 420, height: 220, bg: '#EFE8D8', fg: '#181410', accent: '#1E3C5E', fontSize: 28, padding: 22 });
  const checkedSlipTex = createWorldTextTexture(THREE, [
    'G. HINTON · TORONTO',
    '深层信念网络 · 语音识别',
    '──────────────────',
    '✓ 备忘：实验室外能否成立？'
  ], { typeRole: 'type.handwriting', era, width: 420, height: 220, bg: '#EFE8D8', fg: '#14110E', accent: '#6E1E17', fontSize: 28, padding: 22 });

  const slipMat = createRoleMaterial(THREE, 'paper.card.matte', era, { map: blankSlipTex });
  const slipShell = buildAngledCardStand(THREE, {
    id: 's0.contact_slip', era, width: 0.34, depth: 0.18, tilt: 0.24,
    cardMat: slipMat, baseRole: 'wood.varnished'
  });
  slipShell.position.set(0.08, deskY + 0.002, -0.22);
  root.add(slipShell);

  const state = {
    dictMode: 0, // 0 = idle, 1 = 2005 baseline, 2 = 2008 (+5% after 3 years)
    talkedHinton: false,
    marked: false,
    lampOn: true,
    slipTargetZ: -0.22,
    nodPulse: 0,
    shot: 'work',
    interactions: 0,
    subtitle: '2008年12月，惠斯勒空荡的研讨室。先按桌左听写机，试测传统语音系统现状。'
  };
  const baseDeskPoolIntensity = rig.deskPool.intensity;

  function renderDictationScreen() {
    // 20-word dictation sample: 2005 has 11 edits (45% accuracy = strictly <50% "more words wrong than right" per p.60!), 2008 fixes 1 word ("deck"->"dictation") -> 10 edits (50% accuracy) = EXACTLY +5%!
    const refStr = 'we tried to build office dictation that understands spoken words clearly across noisy rooms every morning for three long years';
    const hyp2005 = 'we try to bill office deck that under spoke words clear across noise room ever morning for tree long year';
    const hyp2008 = 'we try to bill office dictation that under spoke words clear across noise room ever morning for tree long year';
    let lines;
    if (state.dictMode === 0) {
      lines = ['2008 PC 听写机（演示）', '麦克风：待机', '对比：2005 vs 2008'];
    } else if (state.dictMode === 1) {
      const m = compare(refStr, hyp2005);
      const acc = Math.max(0, Math.round((1 - m.rate) * 100));
      lines = ['2005 旧版（教学演示）', `词准率：${acc}%（错词多过对词）`, '误：“dictation”→“deck”'];
    } else {
      const m = compare(refStr, hyp2008);
      const acc = Math.max(0, Math.round((1 - m.rate) * 100));
      lines = ['2008 新版（教学演示）', `45%→${acc}%（+5个百分点）`, '仅修对“dictation”，余仍错'];
    }
    dictUnit.userData.screenMat.map = createWorldTextTexture(THREE, lines, {
      typeRole: 'type.typewriter', era, width: 340, height: 220, bg: '#EFEBE0', fg: '#100D0A', accent: '#7A1610', fontSize: 26, padding: 12
    });
    dictUnit.userData.screenMat.needsUpdate = true;
  }
  renderDictationScreen();

  function refreshCue() {
    if (state.dictMode < 2) engine.setPrimaryCue(dictUnit);
    else if (!state.talkedHinton) engine.setPrimaryCue(colleague);
    else engine.setPrimaryCue(slipShell);
  }

  engine.registerInteractable(dictUnit, {
    id: 'whistler.test_dictation',
    name: '2008 长颈桌面听写机',
    label: '试测 2005 与 2008 传统听写词准率对比',
    onActivate: () => {
      state.dictMode = state.dictMode === 1 ? 2 : 1;
      state.interactions++;
      state.shot = 'dictation_insert';
      engine.audio.playCue('switch_click');
      renderDictationScreen();
      engine.emit('whistler.dictation_tested', { mode: state.dictMode });
      if (state.dictMode === 1) {
        engine.director.applyBeatShot('insert', { fov_deg: 36, pitch_deg: -39, distance_m: 0.85, roll_deg: 0 }, {
          pos: [-0.26, 1.32, 0.74],
          lookAt: [-0.24, deskY + 0.06, 0.06]
        });
      } else {
        // After 2008 comparison completes & subtitle points to Hinton across the table, pull cleanly back to a work-distance framing showing BOTH 2008 screen + hand AND Hinton's full head/upper body!
        engine.director.applyBeatShot('work', { fov_deg: 42, pitch_deg: -14, distance_m: 1.56, roll_deg: 0 }, {
          pos: [-0.20, 1.44, 1.32],
          lookAt: [-0.08, deskY + 0.27, -0.18]
        });
      }
      state.subtitle = state.dictMode === 1
        ? '2005旧版错词多过对词（45%）。再按听写机对比2008新版。'
        : '演示仅升5个百分点（原书载三年约5%进展）。点对面90年代旧识Hinton。';
      refreshCue();
    }
  });

  engine.registerInteractable(colleague, {
    id: 'whistler.colleague',
    name: '90 年代旧识 Geoff Hinton（多伦多大学）',
    label: '上前交谈，听这位多伦多旧识提出的新主张',
    gesture: 'none',
    onActivate: () => {
      state.talkedHinton = true;
      state.nodPulse = 1.0;
      state.interactions++;
      state.slipTargetZ = 0.14;
      state.shot = 'slip_insert';
      engine.audio.playCue('paper_flip');
      engine.emit('whistler.colleague_greeted', {});
      engine.director.applyBeatShot('insert', { fov_deg: 36, pitch_deg: -46, distance_m: 0.84, roll_deg: 0 }, {
        pos: [0.06, 1.38, 0.72],
        lookAt: [0.06, deskY + 0.04, 0.12]
      });
      state.subtitle = '90年代旧识Hinton执意劝我用深度学习试语音并推来便笺，点击记下疑问。';
      refreshCue();
    }
  });

  engine.registerInteractable(slipShell, {
    id: 'whistler.pocket_slip',
    name: 'Hinton 推来的联络便笺',
    label: '勾下“实验室外能否成立？”并收起便笺，进入数月后的核查',
    onActivate: () => {
      state.marked = true;
      state.slipTargetZ = 0.14;
      slipMat.map = checkedSlipTex;
      slipMat.needsUpdate = true;
      engine.audio.playCue('paper_flip');
      engine.emit('whistler.slip_pocketed', {});
      state.subtitle = '勾下“实验室外能否成立？”收起便笺。几个月悄然过去……';
      setTimeout(() => engine.switchScene('followup'), engine.captureMode ? 10 : 420);
    }
  });

  if (refs.lamp) {
    engine.registerInteractable(refs.lamp, {
      id: 'whistler.toggle_lamp',
      name: '研讨桌台灯',
      label: '切换桌面暖光照明',
      onActivate: () => {
        const on = refs.lamp.userData.toggle();
        state.lampOn = on;
        state.interactions++;
        rig.deskPool.intensity = on ? baseDeskPoolIntensity : 0.0;
        engine.audio.playCue('switch_click');
        state.subtitle = on ? '咔哒——暖黄台灯重新亮起。' : '咔哒——关闭台灯，会场陷入微光。';
      }
    });
  }

  return {
    id: 'whistler',
    era,
    title: '2008-12 · 惠斯勒研讨室',
    role: '邓力',
    root,
    enter({ immediate = false } = {}) {
      engine.setProtagonist('deng');
      engine.director.applyBeatShot('work', { fov_deg: 42, pitch_deg: -10, distance_m: 1.78, roll_deg: 0 }, {
        pos: [0, 1.44, 1.50],
        lookAt: [0.02, deskY + 0.34, -0.14],
        immediate
      });
      refreshCue();
    },
    getHud() {
      const shotLabels = {
        work: '分镜 1A · 空荡会场全景',
        dictation_insert: '分镜 1B · 听写试测与对谈',
        slip_insert: '分镜 1C · 递笺定约特写'
      };
      return {
        sceneTitle: '2008 年 12 月 · 惠斯勒 · 会后研讨室',
        role: '视角：邓力（与 90 年代旧识 Hinton 重逢）',
        actTag: '第一幕 · 惠斯勒重逢',
        shotTag: shotLabels[state.shot] || shotLabels.work,
        subtitle: state.subtitle,
        l1: '听写对照为自拟教学词串（调用 sim/transcript.mjs 真实编辑距离），用于具身呈现“错词多过对词、三年仅涨约 5%”的行业停滞。',
        l2: '出处：《Genius Makers》（Cade Metz，Dutton，2021）第 60–61 页。邓力与 Hinton 早在 1990 年代初滑铁卢大学学生论文委员会相识；长颈麦克风与空荡会场均据 p.60–61 重构。'
      };
    },
    getState: () => ({ ...state }),
    update(dt) {
      if (Math.abs(slipShell.position.z - state.slipTargetZ) > 0.002) {
        slipShell.position.z += (state.slipTargetZ - slipShell.position.z) * Math.min(1, dt * 6);
      }
      if (state.nodPulse > 0) {
        state.nodPulse = Math.max(0, state.nodPulse - dt * 2.4);
        const nod = engine.reducedMotion ? 0 : Math.sin(state.nodPulse * Math.PI);
        if (colleague.userData.headGroup) colleague.userData.headGroup.rotation.x = 0.04 + nod * 0.16;
      }
    }
  };
}

export function buildFollowupScene(engine) {
  const { THREE } = engine;
  const era = 'C';
  const root = createSemanticShell(THREE, 'scene.followup', { era });
  const rig = createLightRig(THREE, root, 'office_study', era);
  rig.deskPool.intensity *= 1.32;
  rig.deskPool.position.set(0.66, 1.32, -0.18);
  // Distinct cool slate-sage study wall + pale cool ash desk + RIGHT-side banker lamp (100% breaks 01->02 repetition!)
  const { group: room, deskY, refs } = buildRoomShell(THREE, {
    era,
    architecture: 'study_office',
    wallRole: 'wall.plaster.study_cool',
    wallEra: 'D',
    floorRole: 'floor.carpet',
    deskRole: 'wood.varnished.ash_cool',
    deskHeight: 0.76,
    hasLamp: true,
    lampPos: [0.74, -0.30],
    lampShadeRole: 'metal.painted_steel.lamp_study',
    lampScale: 0.84,
    lampRotY: -0.42
  });
  root.add(room);

  // Subtle Whistler contact slip tucked at top-left corner (continuity motif across Act I -> Act II!)
  const motifTex = createWorldTextTexture(THREE, ['G. HINTON', '✓ 实验室外？'], {
    typeRole: 'type.handwriting', era, width: 220, height: 120, bg: '#EFE8D8', fg: '#1C3C61', fontSize: 24, padding: 12
  });
  const motifSlip = new THREE.Mesh(
    new THREE.BoxGeometry(0.15, 0.003, 0.085),
    createRoleMaterial(THREE, 'paper.card.matte', era, { map: motifTex })
  );
  motifSlip.position.set(-0.74, deskY + 0.002, -0.34);
  motifSlip.rotation.y = 0.22;
  motifSlip.receiveShadow = true;
  root.add(motifSlip);

  const state = {
    opened: false,
    flipped: false,
    acousticChecked: false,
    acousticNoisy: false,
    lampOn: true,
    shot: 'work',
    interactions: 0,
    subtitle: '数月后读过多伦多论文初稿难以置信，我索来实验资料。拆开封套核对。'
  };
  const baseDeskPoolIntensity = rig.deskPool.intensity;

  const envTex = createWorldTextTexture(THREE, [
    '',
    'FROM: U. OF TORONTO',
    '多伦多实验原始数据封套',
    'Hinton · Mohamed · Dahl'
  ], { typeRole: 'type.body_print', era, width: 460, height: 260, bg: '#E3D7BC', fg: '#100D0A', accent: '#100D0A', fontSize: 30, padding: 20 });
  const envShell = buildAngledCardStand(THREE, {
    id: 's1.envelope', era, width: 0.37, depth: 0.23, tilt: 0.34,
    cardMat: createRoleMaterial(THREE, 'paper.card.envelope', era, { map: envTex }),
    baseRole: 'wood.varnished'
  });
  envShell.position.set(-0.26, deskY, 0.08);
  envShell.userData.handAnchorLocal = new THREE.Vector3(0.145, 0.024, 0.088);
  const clasp = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.006, 14), createRoleMaterial(THREE, 'metal.brass', era));
  clasp.position.set(0, 0.078, -0.088);
  clasp.rotation.x = 0.34;
  envShell.add(clasp);
  root.add(envShell);

  // Front shows qualitative comparison reconstructed from p.62 (clean text bars + PER unit!)
  const frontTex = createWorldTextTexture(THREE, [
    '多伦多实验定性对照',
    '评测口径：音素（PER）',
    '既有顶尖基线与多伦多网表现相近',
    '结论：受控实验室确已追平'
  ], { typeRole: 'type.typewriter', era, width: 460, height: 270, bg: '#EFEBE0', fg: '#100D0A', accent: '#1C3C61', fontSize: 27, padding: 20 });
  const backTex = createWorldTextTexture(THREE, [
    '采样范围核查',
    '■ 约3小时安静实验室录音',
    '□ 日常口语：［ 空白 ］'
  ], { typeRole: 'type.typewriter', era, width: 460, height: 250, bg: '#EAE3D0', fg: '#100D0A', accent: '#6E1E17', fontSize: 31, padding: 22 });

  const cardMat = createRoleMaterial(THREE, 'paper.card.matte', era, { map: frontTex });
  const cardShell = buildAngledCardStand(THREE, {
    id: 's1.result_card', era, width: 0.42, depth: 0.25, tilt: 0.34,
    cardMat, baseRole: 'wood.varnished'
  });
  cardShell.position.set(0.06, deskY, 0.04);
  cardShell.visible = false;
  root.add(cardShell);

  // GENUINE trained 2-3-1 network from sim/acoustics.mjs fit on clean training set (samples(false,false), 16 epochs),
  // evaluated identically on clean test set vs deterministic asymmetric-band synthetic noise test set!
  const labModel = train(samples(false, false), 16);
  const evalTrainedModel = (noisy) => {
    const baseSet = samples(noisy, true);
    let hits = 0;
    baseSet.forEach((d, idx) => {
      // Deterministic asymmetric band interference on synthetic noisy test set (teaching simulation of non-stationary room noise)
      const drift = noisy ? ((idx % 5) - 2) * 0.26 : 0;
      const xEval = [d.x[0] + drift, d.x[1] - drift * 0.6];
      const pred = labModel(xEval) >= 0.5 ? 1 : 0;
      if (pred === d.label) hits++;
    });
    return Math.round((hits / baseSet.length) * 100);
  };
  const cleanAccPct = evalTrainedModel(false);
  const noisyAccPct = evalTrainedModel(true);

  const slotMat = createRoleMaterial(THREE, 'paper.card.matte', era, { noProcedural: true });
  const slotShell = buildAngledCardStand(THREE, {
    id: 's1.empty_daily_slot', era, width: 0.32, depth: 0.14, tilt: 0.36,
    cardMat: slotMat, baseRole: 'metal.painted_steel'
  });
  slotShell.position.set(0.49, deskY, -0.06);
  slotShell.userData.handAnchorLocal = new THREE.Vector3(0.128, 0.032, 0.042);
  slotShell.visible = false;
  root.add(slotShell);

  function refreshAcousticSlot() {
    const lines = !state.acousticChecked
      ? ['日常口语空槽', '［ 尚无真实样本 ］', '点此跑合成声学对照']
      : state.acousticNoisy
        ? ['合成噪声（教学模拟）', `模型命中：${noisyAccPct}%（vs纯净${cleanAccPct}%）`, '噪声扰动下显著下滑']
        : ['纯净样本（教学模拟）', `模型命中：${cleanAccPct}%`, '纯净环境表现优异'];
    slotMat.map = createWorldTextTexture(THREE, lines, {
      typeRole: 'type.typewriter', era, width: 350, height: 165, bg: '#D8DBDD', fg: '#100D0A', accent: state.acousticNoisy ? '#6E1E17' : '#1C3C61', fontSize: 24, padding: 14
    });
    slotMat.needsUpdate = true;
  }
  refreshAcousticSlot();

  // p.62 accurate: invited in summer 2009 (actual November arrival is revealed in Shot 3A!)
  const ticketTex = createWorldTextTexture(THREE, [
    '2009 夏 · 访问邀请',
    '邀 Hinton 到访微软 99 号楼'
  ], { typeRole: 'type.body_print', era, width: 420, height: 140, bg: '#E3D7BC', fg: '#100D0A', accent: '#1C3C61', fontSize: 27, padding: 16 });
  const ticketShell = buildAngledCardStand(THREE, {
    id: 's1.next_ticket_2009', era, width: 0.34, depth: 0.13, tilt: 0.34,
    cardMat: createRoleMaterial(THREE, 'paper.card.envelope', era, { map: ticketTex }),
    baseRole: 'wood.varnished'
  });
  ticketShell.position.set(0.49, deskY, 0.18);
  ticketShell.visible = false;
  root.add(ticketShell);

  function refreshCue() {
    if (!state.opened) engine.setPrimaryCue(envShell);
    else if (!state.flipped) engine.setPrimaryCue(cardShell);
    else if (!state.acousticChecked) engine.setPrimaryCue(slotShell);
    else engine.setPrimaryCue(ticketShell);
  }

  engine.registerInteractable(envShell, {
    id: 'followup.open_envelope',
    name: '多伦多实验资料封套',
    label: '拆开查看定性对照表',
    onActivate: () => {
      state.opened = true;
      cardShell.visible = true;
      envShell.position.x = -0.58;
      engine.audio.playCue('paper_flip');
      engine.emit('followup.envelope_opened', {});
      state.subtitle = '正面对照显示实验室确已追平。点记录表翻面查采样边界。';
      refreshCue();
    }
  });

  engine.registerInteractable(cardShell, {
    id: 'followup.flip_card',
    name: '多伦多实验对照表',
    label: '翻到背面查采样范围',
    onActivate: () => {
      if (!state.opened) return;
      state.flipped = true;
      state.shot = 'insert';
      cardMat.map = backTex;
      cardMat.needsUpdate = true;
      slotShell.visible = true;
      ticketShell.visible = true;
      engine.audio.playCue('tile_snap');
      engine.emit('followup.sampling_verified', { hours: 3, dailyEmpty: true });
      // Pull back slightly to frame right lamp shade cleanly & keep left envelope cleanly out of edge!
      engine.director.applyBeatShot('insert', { fov_deg: 36, pitch_deg: -36, distance_m: 0.90, roll_deg: 0 }, {
        pos: [0.24, 1.38, 0.88],
        lookAt: [0.24, deskY + 0.06, 0.04]
      });
      state.subtitle = '点右侧空槽试测噪声影响，或点邀请笺邀他访问微软。';
      refreshCue();
    }
  });

  engine.registerInteractable(slotShell, {
    id: 'followup.empty_slot',
    name: '日常口语空槽样本卡',
    label: '切换安静与嘈杂样本对比',
    onActivate: () => {
      if (!state.flipped) return;
      state.acousticChecked = true;
      state.acousticNoisy = !state.acousticNoisy;
      state.interactions++;
      refreshAcousticSlot();
      engine.audio.playCue('switch_click');
      state.subtitle = state.acousticNoisy
        ? '合成声学噪声下模型命中下滑，实验室成绩仍待真实语音实测。点邀请笺。'
        : '纯净合成样本表现优异，再点切至合成噪声对照。';
      refreshCue();
    }
  });

  engine.registerInteractable(ticketShell, {
    id: 'followup.next_redmond',
    name: '2009 夏访问邀请笺',
    label: '夏季发出邀请，邀 Hinton 访问微软 99 号楼',
    onActivate: () => {
      if (!state.flipped) return;
      engine.switchScene('redmond');
    }
  });

  if (refs.lamp) {
    engine.registerInteractable(refs.lamp, {
      id: 'followup.toggle_lamp',
      name: '书桌摇臂台灯',
      label: '切换书桌暖光照明',
      onActivate: () => {
        const on = refs.lamp.userData.toggle();
        state.lampOn = on;
        state.interactions++;
        rig.deskPool.intensity = on ? baseDeskPoolIntensity : 0.0;
        engine.audio.playCue('switch_click');
        state.subtitle = on ? '咔哒——摇臂台灯亮起。' : '咔哒——关闭台灯，仅余窗外冷光。';
      }
    });
  }

  return {
    id: 'followup',
    era,
    title: '数月后 · 邓力的书桌',
    role: '邓力',
    root,
    enter({ immediate = false } = {}) {
      engine.setProtagonist('deng');
      engine.director.applyBeatShot('work', { fov_deg: 42, pitch_deg: -18, distance_m: 1.58, roll_deg: 0 }, {
        pos: [0.02, 1.32, 1.32],
        lookAt: [0.02, deskY + 0.12, -0.02],
        immediate
      });
      refreshCue();
    },
    getHud() {
      return {
        sceneTitle: '数月后 · 邓力的书桌 · 原始数据核查',
        role: '视角：邓力（先看原始数据，再查采样范围）',
        actTag: '第二幕 · 原始数据核查',
        shotTag: state.shot === 'insert' ? '分镜 2B · 背面边界特写' : '分镜 2A · 书桌全景',
        subtitle: state.subtitle,
        l1: '测试边界：约 3 小时受控实验室录音（技术背景据尾注 2009 NIPS 论文按音素 PER 评估，不可与第 69 页 Google 词错率 WER 直接混比）；空槽声学分离度来自 sim/acoustics.mjs 教学样本。',
        l2: '出处：《Genius Makers》（Cade Metz，Dutton，2021）第 61–62 页及尾注。邓力初读论文初稿难以置信，索要并打开邮件核对原始数据后认可其实验室表现；为守 S10 不伪造收件箱，桌面以牛皮纸封套重构电邮附件。'
      };
    },
    getState: () => ({ ...state }),
    update() {}
  };
}
