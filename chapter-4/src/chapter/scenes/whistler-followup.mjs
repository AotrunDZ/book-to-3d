// app/src/chapter/scenes/whistler-followup.mjs — Act I (Whistler Multi-Shot Dictation & Reunion) & Act II (Cool Ash Study Verification)
import {
  createLightRig,
  createRoleMaterial,
  createSemanticShell,
  createWorldTextTexture
} from '../../../vendor/book-style-kit/index.mjs';
import { compare } from '../../sim/transcript.mjs';
import { samples, train } from '../../sim/acoustics.mjs';
import { buildRoomShell } from './room-shell.mjs';
import {
  buildCoffeeCup,
  buildAngledCardStand,
  buildDictationUnit,
  buildHintonFigure,
  buildAcousticTesterUnit,
  buildOfficeTelephone,
  createDictationScreenTexture,
  createContactCardTexture
} from '../props.mjs';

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

  // Standing Geoffrey Hinton cleanly behind the conference table (desk rear edge z=-0.67 -> z=-0.88 gives >=9cm clearance!)
  const colleague = buildHintonFigure(THREE, era, { outfit: 'suit' });
  colleague.position.set(0.08, 0, -0.88);
  colleague.rotation.y = 0;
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
  const blankSlipTex = createContactCardTexture(THREE, [
    'G. HINTON · TORONTO',
    '多伦多大学 · 联络便笺',
    '──────────────────',
    '［ 尚未写下备忘 ］'
  ], { accent: '#1E3C5E' });
  const checkedSlipTex = createContactCardTexture(THREE, [
    'G. HINTON · TORONTO',
    '深层信念网络 · 语音识别',
    '──────────────────',
    '✓ 备忘：实验室外能否成立？'
  ], { accent: '#6E1E17' });

  const slipMat = createRoleMaterial(THREE, 'paper.card.matte', era, { map: blankSlipTex });
  const slipShell = buildAngledCardStand(THREE, {
    id: 's0.contact_slip', era, width: 0.34, depth: 0.18, tilt: 0.24,
    cardMat: slipMat, baseRole: 'wood.varnished'
  });
  slipShell.position.set(0.08, deskY + 0.002, -0.22);
  root.add(slipShell);

  const state = {
    dictMode: 0, // 0 = idle, 1 = 2005 close-up, 2 = 2008 close-up, 3 = table overview (2008 + Hinton)
    streamProgress: 1,
    streamStep: 6,
    talkedHinton: false,
    dialogueChoice: null,
    marked: false,
    lampOn: true,
    slipTargetZ: -0.22,
    nodPulse: 0,
    screenFlipPulse: 0,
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
      lines = ['2008 新版（教学演示）', `45% → ${acc}%（+5个百分点）`, '仅修对“dictation”，余仍错'];
    }
    const pageLabel = state.dictMode === 0
      ? 'STANDBY · 0/2'
      : state.dictMode === 1
        ? 'PAGE 1/2 · 2005'
        : 'PAGE 2/2 · 2008';
    const totalTokens = state.dictMode === 1 ? 14 : 7;
    const revealCount = state.dictMode > 0 && state.streamProgress < 1
      ? Math.max(1, Math.round(state.streamProgress * totalTokens))
      : undefined;
    const tex = createDictationScreenTexture(THREE, lines, {
      mode: state.dictMode >= 2 ? 2 : state.dictMode,
      pageLabel,
      revealCount
    });
    const prevTex = dictUnit.userData.screenMat.map;
    dictUnit.userData.screenMat.map = tex;
    dictUnit.userData.screenMat.emissiveMap = tex;
    dictUnit.userData.screenMat.needsUpdate = true;
    if (prevTex && prevTex !== tex && typeof prevTex.dispose === 'function') prevTex.dispose();
  }
  renderDictationScreen();

  function refreshCue() {
    if (state.dictMode < 3) engine.setPrimaryCue(dictUnit);
    else if (!state.talkedHinton) engine.setPrimaryCue(colleague);
    else engine.setPrimaryCue(slipShell);
  }

  engine.registerInteractable(dictUnit, {
    id: 'whistler.test_dictation',
    name: '2008 长颈桌面听写机',
    label: '试测 2005 与 2008 传统听写词准率对比',
    onActivate: () => {
      const settleImmediate = Boolean(engine.captureMode || engine.reducedMotion);
      if (state.dictMode === 0 || state.dictMode === 3) {
        state.dictMode = 1;
        state.streamProgress = settleImmediate ? 1 : 0.16;
        state.streamStep = settleImmediate ? 6 : 0;
        state.screenFlipPulse = 1.0;
        state.shot = 'dictation_insert';
        engine.audio.playCue('switch_click');
        renderDictationScreen();
        engine.director.applyBeatShot('insert', { fov_deg: 36, pitch_deg: -39, distance_m: 0.85, roll_deg: 0 }, {
          pos: [-0.26, 1.30, 0.72],
          lookAt: [-0.28, deskY + 0.05, 0.10]
        });
        state.subtitle = '2005旧版错词多过对词（45%）。再按听写机在特写下对比2008新版。';
      } else if (state.dictMode === 1) {
        state.dictMode = 2;
        state.streamProgress = settleImmediate ? 1 : 0.16;
        state.streamStep = settleImmediate ? 6 : 0;
        state.screenFlipPulse = 1.0;
        state.shot = 'dictation_insert';
        engine.audio.playCue('paper_flip');
        renderDictationScreen();
        state.subtitle = '2008仅修对一词（原书载三年约5%进展）。再点听写机回到桌面看向Hinton。';
      } else {
        state.dictMode = 3;
        state.streamProgress = 1;
        state.streamStep = 6;
        state.screenFlipPulse = 0;
        state.shot = 'work';
        engine.audio.playCue('slide_click');
        renderDictationScreen();
        engine.director.applyBeatShot('work', { fov_deg: 42, pitch_deg: -14, distance_m: 1.56, roll_deg: 0 }, {
          pos: [-0.20, 1.44, 1.32],
          lookAt: [-0.08, deskY + 0.27, -0.18]
        });
        state.subtitle = '三年停滞难破。点对面90年代旧识Hinton，听他的新主张。';
      }
      state.interactions++;
      engine.emit('whistler.dictation_tested', { mode: state.dictMode });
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
      if (state.dialogueChoice === null) {
        state.subtitle = 'Hinton劝我用深度学习试语音。选一句你的质疑回应，或直接点联络卡定约。';
      } else {
        state.subtitle = '90年代旧识Hinton执意劝我用深度学习试语音并推来便笺，点击记下疑问。';
      }
      refreshCue();
    }
  });

  engine.registerInteractable(slipShell, {
    id: 'whistler.pocket_slip',
    name: 'Hinton 推来的联络便笺',
    label: '勾下“实验室外能否成立？”并收起便笺，进入数月后的核查',
    onActivate: () => {
      if (state.marked) return;
      state.marked = true;
      state.slipTargetZ = 0.14;
      slipMat.map = checkedSlipTex;
      slipMat.needsUpdate = true;
      engine.audio.playCue('paper_flip');
      engine.emit('whistler.slip_pocketed', {});
      state.subtitle = '勾下“实验室外能否成立？”收起便笺。几个月悄然过去……';
      setTimeout(() => {
        if (engine.activeScene?.root === root && engine.activeScene?.id === 'whistler') {
          engine.switchScene('followup', { transition: 'time_lapse' });
        }
      }, engine.captureMode ? 10 : 420);
    }
  });

  if (refs.lamp) {
    engine.registerInteractable(refs.lamp, {
      id: 'whistler.toggle_lamp',
      name: '研讨桌台灯',
      label: '切换桌面暖光照明',
      gesture: 'press',
      handSide: 'left',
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

  if (typeof window !== 'undefined') {
    window.addEventListener('keydown', e => {
      if (e.key !== 'Escape') return;
      if (typeof document !== 'undefined' && (document.body?.classList?.contains('drawer-open') || document.body?.classList?.contains('cutscene-active'))) return;
      if (engine.activeScene?.root !== root || engine.activeScene?.id !== 'whistler') return;
      if (state.dictMode !== 1 && state.dictMode !== 2) return;
      state.dictMode = state.dictMode === 2 ? 3 : 0;
      state.streamProgress = 1;
      state.streamStep = 6;
      state.shot = 'work';
      renderDictationScreen();
      engine.director.applyBeatShot('work', { fov_deg: 42, pitch_deg: -14, distance_m: 1.56, roll_deg: 0 }, {
        pos: [-0.20, 1.44, 1.32],
        lookAt: [-0.08, deskY + 0.27, -0.18]
      });
      state.subtitle = state.dictMode === 3
        ? '三年停滞难破。点对面90年代旧识Hinton，听他的新主张。'
        : '已退回桌面全景。先按听写机对比2005与2008表现。';
      refreshCue();
      engine.onHudUpdate?.();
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
      const choices = (state.talkedHinton && !state.dialogueChoice && !state.marked)
        ? [
            {
              id: 'stagnant',
              label: '回应：传统系统三年才涨5%，神经网络真能破局？',
              onSelect: () => {
                state.dialogueChoice = 'stagnant';
                state.nodPulse = 1.0;
                engine.audio.playCue('paper_flip');
                engine.emit('whistler.dialogue_replied', { choice: 'stagnant' });
                state.subtitle = 'Hinton摇头坚持：老路线到头了，别按旧经验判死刑。点桌上联络卡记下疑问。';
              }
            },
            {
              id: 'non_speech',
              label: '回应：神经网络九十年代受挫，且你们并非语音出身？',
              onSelect: () => {
                state.dialogueChoice = 'non_speech';
                state.nodPulse = 1.0;
                engine.audio.playCue('paper_flip');
                engine.emit('whistler.dialogue_replied', { choice: 'non_speech' });
                state.subtitle = 'Hinton坚持深层信念网能从更大数据学习，邀我交换联络方式。点桌上联络卡。';
              }
            }
          ]
        : [];
      return {
        sceneTitle: '2008 年 12 月 · 惠斯勒 · 会后研讨室',
        role: '视角：邓力（与 90 年代旧识 Hinton 重逢）',
        actTag: '第一幕 · 惠斯勒重逢',
        shotTag: shotLabels[state.shot] || shotLabels.work,
        subtitle: state.subtitle,
        choices,
        l1: '听写对照为自拟教学词串（调用 sim/transcript.mjs 真实编辑距离），用于具身呈现“错词多过对词、三年仅涨约 5%”的行业停滞。',
        l2: '出处：《Genius Makers》（Cade Metz，Dutton，2021）第 60–61 页。邓力与 Hinton 早在 1990 年代初滑铁卢大学学生论文委员会相识；长颈麦克风、空荡会场与两项质疑回应均据 p.60–61 史实立场作舞台化重构。'
      };
    },
    getState: () => ({ ...state }),
    update(dt) {
      if (state.dictMode > 0 && state.streamProgress < 1) {
        if (engine.captureMode || engine.reducedMotion) {
          state.streamProgress = 1;
          state.streamStep = 6;
          renderDictationScreen();
        } else {
          state.streamProgress = Math.min(1, state.streamProgress + dt / 0.55);
          const nextStep = Math.min(6, Math.floor(state.streamProgress * 6));
          if (nextStep !== state.streamStep || state.streamProgress >= 1) {
            state.streamStep = nextStep;
            renderDictationScreen();
          }
        }
      }
      if (Math.abs(slipShell.position.z - state.slipTargetZ) > 0.002) {
        slipShell.position.z += (state.slipTargetZ - slipShell.position.z) * Math.min(1, dt * 6);
      }
      if (state.nodPulse > 0) {
        state.nodPulse = Math.max(0, state.nodPulse - dt * 2.4);
        const nod = engine.reducedMotion ? 0 : Math.sin(state.nodPulse * Math.PI);
        if (colleague.userData.headGroup) colleague.userData.headGroup.rotation.x = 0.04 + nod * 0.16;
      }
      const mesh = dictUnit.userData.screenMesh;
      const base = dictUnit.userData.screenBasePos;
      if (mesh && base) mesh.position.copy(base);
      const baseEmissive = dictUnit.userData.screenBaseEmissive ?? 0.24;
      if (state.screenFlipPulse > 0) {
        state.screenFlipPulse = Math.max(0, state.screenFlipPulse - dt * 4.2);
        const p = state.screenFlipPulse;
        if (dictUnit.userData.screenMat) {
          dictUnit.userData.screenMat.emissiveIntensity = (engine.reducedMotion || p <= 0)
            ? baseEmissive
            : baseEmissive - Math.sin(p * Math.PI) * 0.12;
        }
      } else if (dictUnit.userData.screenMat && dictUnit.userData.screenMat.emissiveIntensity !== baseEmissive) {
        dictUnit.userData.screenMat.emissiveIntensity = baseEmissive;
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
    noiseStageIndex: -1,
    liveAccPct: null,
    invitePhoneInspected: false,
    phonePickingUp: false,
    phonePickupProgress: 0,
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
  // evaluated live across 4 progressive real-world noise-drift stages!
  const NOISE_STAGES = [
    { level: 0.0, label: '0% · 安静实验室（3h 基准）', driftAmp: 0.0, pitchSkew: 0.0 },
    { level: 0.35, label: '35% · 办公室内空调混响', driftAmp: 0.12, pitchSkew: 0.08 },
    { level: 0.70, label: '70% · 嘈杂办公室/会议室', driftAmp: 0.22, pitchSkew: 0.16 },
    { level: 1.0, label: '100% · 街头手机实景强噪', driftAmp: 0.32, pitchSkew: 0.24 }
  ];
  const labModel = train(samples(false, false), 16);
  const evalLiveAcoustic = (stageCfg) => {
    const baseSet = samples(stageCfg.level > 0, true);
    let hits = 0;
    const points = baseSet.map((d, idx) => {
      const wave = ((idx % 5) - 2) * stageCfg.driftAmp;
      const xEval = [d.x[0] + wave - stageCfg.pitchSkew, d.x[1] - wave * 0.6 + stageCfg.pitchSkew * 0.5];
      const pred = labModel(xEval) >= 0.5 ? 1 : 0;
      const hit = pred === d.label;
      if (hit) hits++;
      return { x: xEval, hit };
    });
    return { accPct: Math.round((hits / baseSet.length) * 100), points };
  };
  const cleanRes = evalLiveAcoustic(NOISE_STAGES[0]);
  const noisyRes = evalLiveAcoustic(NOISE_STAGES[3]);
  const cleanAccPct = cleanRes.accPct;
  const noisyAccPct = noisyRes.accPct;
  state.liveAccPct = cleanAccPct;

  const slotShell = buildAcousticTesterUnit(THREE, era);
  slotShell.scale.setScalar(1.12);
  slotShell.position.set(0.46, deskY, -0.05);
  slotShell.rotation.y = -0.18;
  slotShell.visible = false;
  root.add(slotShell);

  function refreshAcousticSlot() {
    if (state.noiseStageIndex < 0) {
      slotShell.userData.setAcousticMode('idle', cleanAccPct, noisyAccPct);
      return null;
    }
    const cfg = NOISE_STAGES[state.noiseStageIndex];
    const res = evalLiveAcoustic(cfg);
    state.liveAccPct = res.accPct;
    slotShell.userData.setAcousticLive({
      noiseLevel: cfg.level,
      accPct: res.accPct,
      cleanPct: cleanAccPct,
      label: cfg.label,
      points: res.points
    });
    return { cfg, res };
  }
  refreshAcousticSlot();

  const invitePhone = buildOfficeTelephone(THREE, era);
  invitePhone.position.set(0.56, deskY, 0.30);
  invitePhone.rotation.y = -0.35;
  invitePhone.scale.setScalar(0.86);
  root.add(invitePhone);

  function setInvitePhoneLcd(line1, line2) {
    if (!invitePhone.userData.lcdMat) return;
    const prevTex = invitePhone.userData.lcdMat.map;
    const lcdTex = createWorldTextTexture(
      THREE,
      [line1, line2],
      { typeRole: 'type.typewriter', era, width: 240, height: 96, bg: '#95ABA0', fg: '#161C19', fontSize: 19, padding: 14, border: false }
    );
    invitePhone.userData.lcdMat.map = lcdTex;
    invitePhone.userData.lcdMat.emissiveMap = lcdTex;
    invitePhone.userData.lcdMat.needsUpdate = true;
    if (prevTex && prevTex !== lcdTex && typeof prevTex.dispose === 'function') prevTex.dispose();
  }

  function refreshInvitePhone() {
    const ready = state.opened && state.flipped && state.acousticChecked;
    if (state.invitePhoneInspected) {
      setInvitePhoneLcd('TORONTO · HINTON', 'DIALING · 2009');
    } else {
      setInvitePhoneLcd(ready ? 'TORONTO · HINTON' : 'STUDY LINE', ready ? '2009 INVITE' : 'STANDBY');
    }
    invitePhone.userData.setRinging?.(ready && !state.invitePhoneInspected, 1.4);
  }
  refreshInvitePhone();

  function refreshCue() {
    if (!state.opened) engine.setPrimaryCue(envShell);
    else if (!state.flipped) engine.setPrimaryCue(cardShell);
    else if (!state.acousticChecked) engine.setPrimaryCue(slotShell);
    else engine.setPrimaryCue(invitePhone);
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
      refreshInvitePhone();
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
      engine.audio.playCue('tile_snap');
      engine.emit('followup.sampling_verified', { hours: 3, dailyEmpty: true });
      // Pull back slightly to frame right lamp shade cleanly & keep left envelope cleanly out of edge!
      engine.director.applyBeatShot('insert', { fov_deg: 36, pitch_deg: -36, distance_m: 0.90, roll_deg: 0 }, {
        pos: [0.24, 1.38, 0.88],
        lookAt: [0.24, deskY + 0.06, 0.04]
      });
      state.subtitle = '点右侧声学仪对比噪声影响，测完后点右侧桌面电话致电邀请 Hinton。';
      refreshInvitePhone();
      refreshCue();
    }
  });

  engine.registerInteractable(slotShell, {
    id: 'followup.empty_slot',
    name: '日常口语声学对照仪',
    label: '旋钮切换 35% / 70% / 100% / 0% 声学漂移实测',
    gesture: 'press',
    handSide: 'right',
    onActivate: () => {
      if (!state.flipped) return;
      state.noiseStageIndex = state.noiseStageIndex <= 0 ? 1 : (state.noiseStageIndex + 1) % NOISE_STAGES.length;
      const cfg = NOISE_STAGES[state.noiseStageIndex];
      state.acousticChecked = true;
      state.acousticNoisy = cfg.level > 0;
      state.interactions++;
      const out = refreshAcousticSlot();
      const accPct = out?.res?.accPct ?? cleanAccPct;
      refreshInvitePhone();
      engine.audio.playCue(state.acousticNoisy ? 'rack_hum' : 'switch_click');
      engine.emit('followup.acoustic_live_tested', { noiseLevel: cfg.level, accPct });
      if (cfg.level <= 0) {
        state.subtitle = `教学模拟回归0%基准：命中率恢复${accPct}%。再转旋钮加噪，或点电话致电。`;
      } else {
        const drop = Math.max(0, cleanAccPct - accPct);
        state.subtitle = `教学模拟：${Math.round(cfg.level * 100)}%噪声下命中跌至${accPct}%（-${drop}%）。可旋钮或致电。`;
      }
      refreshCue();
    }
  });

  engine.registerInteractable(invitePhone, {
    id: 'followup.next_redmond',
    name: '书桌电话（致电邀 Hinton 赴 99 号楼）',
    label: '拿起听筒致电多伦多，邀请 Hinton 赴微软 99 号楼',
    gesture: 'pickup',
    onActivate: () => {
      if (!state.opened || !state.flipped || !state.acousticChecked) {
        engine.hands?.resetForScene();
        state.subtitle = '先拆开多伦多封套、翻看对照表并测完声学仪，再致电邀请 Hinton。';
        return;
      }
      if (!state.invitePhoneInspected) {
        state.invitePhoneInspected = true;
        state.shot = 'phone_insert';
        setInvitePhoneLcd('TORONTO · HINTON', 'DIALING · 2009');
        invitePhone.userData.setRinging?.(false);
        engine.audio.playCue('phone_pickup');
        if (engine.captureMode || engine.reducedMotion) {
          state.phonePickupProgress = 1;
          state.phonePickingUp = false;
          invitePhone.userData.setOffHook?.(true);
        } else {
          state.phonePickingUp = true;
          state.phonePickupProgress = 0.01;
        }
        engine.director.applyBeatShot('insert', { fov_deg: 36, pitch_deg: -36, distance_m: 0.76, roll_deg: 0 }, {
          pos: [0.46, 1.18, 0.74],
          lookAt: [0.54, deskY + 0.06, 0.28]
        });
        state.subtitle = '拿起听筒致电多伦多，邀请Hinton赴微软99号楼实测。再点电话启程雷德蒙德。';
        return;
      }
      engine.audio.playCue('switch_click');
      engine.switchScene('redmond', { transition: 'train' });
    }
  });

  if (refs.lamp) {
    engine.registerInteractable(refs.lamp, {
      id: 'followup.toggle_lamp',
      name: '书桌摇臂台灯',
      label: '切换书桌暖光照明',
      gesture: 'press',
      handSide: 'right',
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
        shotTag: state.shot === 'phone_insert'
          ? '分镜 2C · 致电邀请特写'
          : state.shot === 'insert'
            ? '分镜 2B · 背面边界特写'
            : '分镜 2A · 书桌全景',
        subtitle: state.subtitle,
        l1: '测试边界：约 3 小时受控实验室录音（技术背景据尾注 2009 NIPS 论文按音素 PER 评估，不可与第 69 页 Google 词错率 WER 直接混比）；空槽声学分离度来自 sim/acoustics.mjs 教学样本。',
        l2: '出处：《Genius Makers》（Cade Metz，Dutton，2021）第 61–62 页及尾注。邓力初读论文初稿难以置信，索要并打开邮件核对原始数据后认可其实验室表现；为守 S10 不伪造收件箱，桌面以牛皮纸封套重构电邮附件；书桌电话致电邀请亦为叙事舞台化重构。'
      };
    },
    getState: () => ({ ...state }),
    update(dt) {
      if (state.phonePickingUp) {
        state.phonePickupProgress = Math.min(1, state.phonePickupProgress + dt / 0.78);
        invitePhone.userData.setHandsetPickupProgress?.(state.phonePickupProgress);
        if (state.phonePickupProgress >= 1) {
          state.phonePickingUp = false;
        }
      }
    }
  };
}
