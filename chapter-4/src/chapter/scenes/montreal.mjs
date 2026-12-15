// app/src/chapter/scenes/montreal.mjs — Act IV: Late-Night Montreal Desk + p.69 Email Consultation + Progressive Non-Spoiler Reveals + Tile Insert Push-In!
import {
  createLightRig,
  createRoleMaterial,
  createSemanticShell,
  createWorldTextTexture
} from '../../../vendor/book-style-kit/index.mjs';
import { compare, manualAlignCount } from '../../sim/transcript.mjs';
import { buildRoomShell } from './room-shell.mjs';
import {
  buildLcdMonitor,
  buildRecessedTray,
  buildArchivalFolder,
  buildMechanicalKeyboard,
  buildDesktopMouse,
  buildToggleSwitch,
  buildModelTransferDrive,
  createSshTerminalTexture
} from '../props.mjs';

const SAMPLES = [
  { id: 'del', label: '样本 A · 漏词对齐', ref: 'the voice model heard noise', hyp: 'the model heard noise', mode: 'deletion', optimalGap: 1 },
  { id: 'ins', label: '样本 B · 插入词对齐', ref: 'call the lab now', hyp: 'call the big lab now', mode: 'insertion', optimalGap: 2 }
];

const REMOTE_STAGES = [
  {
    lines: ['● SSH: CA-PRINTER-GPU', '目标：建更大网络扩大自主学习', '会上问能否训2000h；Hinton回信鼓励', 'STATUS: READY · WAITING FOR JOB'],
    note: '我想建更大网络扩大自主学习，面对2000小时追问写信获Hinton鼓励。点终端开工。'
  },
  {
    lines: ['● TRAINING · WEEK 1', '既有 Android 线上基线：23%', '新网络首周测试：21%', 'STATUS: WEEK 1 PASS · QUEUE WEEK 2–3'],
    note: '不到一周新网测得21%，打破既有Android 23%线上基线！再敲键盘继续迭代。'
  },
  {
    lines: ['● ANDROID · WEEK 3', 'Android 语音：23%→21%→18%', '震撼山景城 Vanhoucke 团队', 'STATUS: 18% CHECKPOINT SAVED'],
    note: '再过两周压至18%震撼山景城！点木盘词块练习词错率对齐，再归档双盒。'
  }
];

export function buildMontrealScene(engine) {
  const { THREE } = engine;
  const era = 'D';
  const root = createSemanticShell(THREE, 'scene.montreal', { era });
  const rig = createLightRig(THREE, root, 'office_study', era);
  rig.deskPool.intensity *= 0.74;
  const { group: room, deskY, refs } = buildRoomShell(THREE, {
    era,
    architecture: 'montreal_lab',
    wallRole: 'wall.plaster',
    floorRole: 'floor.wood',
    deskVariant: 'light',
    deskHeight: 0.76,
    hasLamp: true,
    lampPos: [-0.82, -0.17],
    lampHeightOffset: 0.0,
    lampScale: 1.06,
    lampRotY: 0.16
  });
  root.add(room);

  const fgKb = buildMechanicalKeyboard(THREE, era, { withMouse: false, sideCord: true });
  fgKb.position.set(-0.04, deskY, 0.37);
  fgKb.scale.setScalar(0.90);
  root.add(fgKb);

  const fgMouse = buildDesktopMouse(THREE, era);
  fgMouse.position.set(fgKb.position.x + 0.32 * 0.90, deskY, fgKb.position.z + 0.01 * 0.90);
  fgMouse.scale.setScalar(0.90);
  root.add(fgMouse);

  const state = {
    remoteStage: 0, // 0 -> 1 (21%) -> 2 (18%)
    mailState: 'unread', // 'unread' (pre-training California aftermath email from Hinton) -> 'read'
    sampleIndex: 0,
    gapIndex: null,
    alignedOnce: false,
    alignedSamples: { A: false, B: false },
    selectedFolder: null, // 'voice' | 'video' | null
    pairedVoice: false,
    pairedVideo: false,
    driveInspected: false,
    lastMismatch: null,
    shot: 'work',
    lampOn: true,
    monPulse: 0,
    kbPulse: 0,
    mousePulse: 0,
    typeTime: 0,
    interactions: 0,
    subtitle: REMOTE_STAGES[0].note
  };
  const baseDeskPoolIntensity = rig.deskPool.intensity;

  const monShell = buildLcdMonitor(THREE, era, createSshTerminalTexture(THREE, { stage: 0, allDone: false, mailState: 'unread' }));
  monShell.position.set(-0.44, deskY, -0.20);
  monShell.rotation.y = 0.20;
  root.add(monShell);

  const trayShell = buildRecessedTray(THREE, era, { width: 0.72, depth: 0.38 });
  trayShell.position.set(0.04, deskY, 0.00);
  root.add(trayShell);

  // Clean two-row headers on the left inner rim of the alignment tray ("参考句" / "识别句")
  const headerSideMat = createRoleMaterial(THREE, 'wood.varnished', era, { variant: 'dark', noProcedural: true });
  for (const [hdrText, hdrZ, hdrBg] of [['参考句', -0.056, '#E6DEC9'], ['识别句', 0.044, '#EDE6D4']]) {
    const hTex = createWorldTextTexture(THREE, [hdrText], {
      typeRole: 'type.body_print', era, width: 136, height: 80, bg: hdrBg, fg: '#100D0A', fontSize: 34, padding: 4, align: 'center', border: false
    });
    const hTopMat = createRoleMaterial(THREE, 'paper.card.matte', era, { map: hTex });
    hTopMat.roughness = 0.96;
    const hdrBox = new THREE.Mesh(new THREE.BoxGeometry(0.046, 0.011, 0.036), headerSideMat);
    hdrBox.position.set(-0.290, deskY + 0.0155, hdrZ);
    hdrBox.castShadow = true;
    hdrBox.receiveShadow = true;
    const hdrLabel = new THREE.Mesh(new THREE.PlaneGeometry(0.044, 0.034), hTopMat);
    hdrLabel.position.set(-0.290, deskY + 0.0212, hdrZ);
    hdrLabel.rotation.x = -Math.PI / 2;
    root.add(hdrBox, hdrLabel);
  }

  const tileGroup = new THREE.Group();
  root.add(tileGroup);
  const tileSideMat = createRoleMaterial(THREE, 'paper.card.matte', era, { noProcedural: true });

  const tapeMat = createRoleMaterial(THREE, 'paper.card.matte', era, { noProcedural: true });
  const tapeShell = createSemanticShell(THREE, 's3.printer_tape', { era });
  const tapeCard = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.004, 0.26), tapeMat);
  tapeCard.position.set(0, 0.011, 0);
  tapeCard.rotation.x = 0.035;
  tapeCard.castShadow = true;
  tapeCard.receiveShadow = true;
  tapeShell.add(tapeCard);
  tapeShell.position.set(0.255, deskY + 0.005, 0.00);
  root.add(tapeShell);

  const sampleSwitch = buildToggleSwitch(THREE, {
    id: 's3.sample_switch',
    era,
    labelTop: '样本 A',
    labelBottom: '样本 B',
    housingRole: 'metal.brushed.machined'
  });
  sampleSwitch.position.set(-0.36, deskY, 0.26);
  sampleSwitch.scale.setScalar(0.78);
  root.add(sampleSwitch);

  // Non-spoiler initial spines: reveal exact scores progressively ONLY after respective task runs!
  const folderVoiceShell = buildArchivalFolder(THREE, {
    id: 's3.folder_voice', era, role: 'paper.card.folder_voice', spineText: 'VOICE · 待回传', notch: 'rect'
  });
  folderVoiceShell.position.set(0.62, deskY + 0.056, -0.22);
  folderVoiceShell.rotation.y = -0.10;
  folderVoiceShell.userData.handAnchorLocal = new THREE.Vector3(-0.04, 0.058, 0.045);
  root.add(folderVoiceShell);

  const folderVideoShell = buildArchivalFolder(THREE, {
    id: 's3.folder_video', era, role: 'paper.card.folder_video', spineText: 'VIDEO · 独立第二任务', notch: 'cut'
  });
  folderVideoShell.position.set(0.62, deskY + 0.002, -0.21);
  folderVideoShell.rotation.y = -0.06;
  folderVideoShell.userData.handAnchorLocal = new THREE.Vector3(0.125, 0.056, 0.025);
  root.add(folderVideoShell);

  const dockVoiceTex = createWorldTextTexture(THREE, ['▭ 矩形卡槽', '语音档案专用'], {
    typeRole: 'type.typewriter', era, width: 320, height: 192, bg: '#DFD2B6', fg: '#14110E', accent: '#1C3C61', fontSize: 34, padding: 18, align: 'center'
  });
  const dockVoiceSide = createRoleMaterial(THREE, 'paper.card.folder_voice', era, { noProcedural: true });
  const dockVoiceTop = createRoleMaterial(THREE, 'paper.card.folder_voice', era, { map: dockVoiceTex });
  const dockVoice = new THREE.Mesh(
    new THREE.BoxGeometry(0.28, 0.012, 0.17),
    [dockVoiceSide, dockVoiceSide, dockVoiceTop, dockVoiceSide, dockVoiceSide, dockVoiceSide]
  );
  dockVoice.position.set(0.56, deskY + 0.006, 0.00);
  root.add(dockVoice);

  const dockVideoTex = createWorldTextTexture(THREE, ['◿ 斜切卡槽', '视频检索专用'], {
    typeRole: 'type.typewriter', era, width: 320, height: 192, bg: '#C6CED4', fg: '#14110E', accent: '#6E1E17', fontSize: 34, padding: 18, align: 'center'
  });
  const dockVideoSide = createRoleMaterial(THREE, 'paper.card.folder_video', era, { noProcedural: true });
  const dockVideoTop = createRoleMaterial(THREE, 'paper.card.folder_video', era, { map: dockVideoTex });
  const dockVideo = new THREE.Mesh(
    new THREE.BoxGeometry(0.28, 0.012, 0.17),
    [dockVideoSide, dockVideoSide, dockVideoTop, dockVideoSide, dockVideoSide, dockVideoSide]
  );
  dockVideo.position.set(0.66, deskY + 0.006, 0.28);
  root.add(dockVideo);

  const nextTransferDrive = buildModelTransferDrive(THREE, {
    id: 's3.next_bag_android',
    era,
    title: 'REMOTE · 18%',
    subtitle: 'TO VANHOUCKE'
  });
  nextTransferDrive.position.set(-0.62, deskY, 0.16);
  nextTransferDrive.rotation.y = 0.24;
  nextTransferDrive.visible = false;
  root.add(nextTransferDrive);

  function setFolderSpine(shell, text) {
    if (!shell.userData.spineMat) return;
    const prevTex = shell.userData.spineMat.map;
    const nextTex = createWorldTextTexture(THREE, [text], {
      typeRole: 'type.modern_sans', era, width: 360, height: 84, bg: '#F2EEE4', fg: '#14110E', fontSize: 23, padding: 12, align: 'center', border: false
    });
    shell.userData.spineMat.map = nextTex;
    shell.userData.spineMat.needsUpdate = true;
    if (prevTex && prevTex !== nextTex && typeof prevTex.dispose === 'function') prevTex.dispose();
  }

  function applyWorkCamera(immediate = false) {
    state.shot = 'work';
    engine.director.applyBeatShot('work', { fov_deg: 42, pitch_deg: -18, distance_m: 1.66, roll_deg: 0 }, {
      pos: [-0.21, 1.35, 1.38], lookAt: [0.05, deskY + 0.11, -0.05], immediate
    });
  }

  function getMetrics() {
    const sample = SAMPLES[state.sampleIndex];
    const machine = compare(sample.ref, sample.hyp);
    const gapOpts = state.gapIndex === null
      ? {}
      : (sample.mode === 'insertion' ? { refGaps: [state.gapIndex] } : { hypGaps: [state.gapIndex] });
    const manual = manualAlignCount(sample.ref, sample.hyp, gapOpts);
    return { sample, machine, manual };
  }

  function renderMonitor() {
    const allDone = Boolean(state.remoteStage >= 2 && state.pairedVoice && state.pairedVideo && state.alignedOnce);
    const tex = createSshTerminalTexture(THREE, { stage: state.remoteStage, allDone, mailState: state.mailState });
    const prevTex = monShell.userData.screenMat.map;
    monShell.userData.screenMat.map = tex;
    monShell.userData.screenMat.emissiveMap = tex;
    monShell.userData.screenMat.needsUpdate = true;
    if (prevTex && prevTex !== tex && typeof prevTex.dispose === 'function') prevTex.dispose();
  }

  function refreshCue() {
    if (state.remoteStage < 2) engine.setPrimaryCue(monShell);
    else if (!state.alignedOnce) engine.setPrimaryCue(trayShell);
    else if (!state.pairedVoice) engine.setPrimaryCue(folderVoiceShell);
    else if (!state.pairedVideo) engine.setPrimaryCue(folderVideoShell);
    else engine.setPrimaryCue(nextTransferDrive);
  }

  function rebuildTilesAndTape() {
    for (const child of tileGroup.children) {
      if (child.isMesh) {
        if (child.geometry && typeof child.geometry.dispose === 'function') child.geometry.dispose();
        const mats = Array.isArray(child.material) ? child.material : [child.material];
        for (const mat of mats) {
          if (!mat || mat === tileSideMat) continue;
          if (mat.map && typeof mat.map.dispose === 'function') mat.map.dispose();
          if (typeof mat.dispose === 'function') mat.dispose();
        }
      }
    }
    while (tileGroup.children.length) tileGroup.remove(tileGroup.children[0]);
    engine.interactables = engine.interactables.filter(x => !x.id.startsWith('tile.'));

    const { sample, machine, manual } = getMetrics();
    const refWords = sample.ref.split(' ');
    const hypWords = sample.hyp.split(' ');
    const cols = Math.max(refWords.length, hypWords.length);

    let refRow = [...refWords];
    let hypRow = [...hypWords];
    if (state.gapIndex !== null) {
      if (refWords.length > hypWords.length) hypRow.splice(state.gapIndex, 0, '［空位］');
      else if (hypWords.length > refWords.length) refRow.splice(state.gapIndex, 0, '［空位］');
    }

    const tileW = 0.064;
    const stepX = 0.072;
    const startX = -0.230;
    const rowY = deskY + 0.017;

    for (let i = 0; i < cols; i++) {
      const rx = startX + i * stepX;
      const rw = refRow[i] || '';
      const hw = hypRow[i] || '';
      const isGap = rw === '［空位］' || hw === '［空位］';

      const rTex = createWorldTextTexture(THREE, [rw || '—'], {
        typeRole: 'type.typewriter', era, width: 240, height: 120,
        bg: rw === '［空位］' ? '#F0D58C' : '#EFEBE0',
        fg: rw === '［空位］' ? '#6B2408' : '#0A0806', accent: '#6E1E17', fontSize: 50, padding: 8, align: 'center'
      });
      const rTopMat = createRoleMaterial(THREE, 'paper.card.matte', era, { map: rTex });
      rTopMat.roughness = 0.96;
      const rMesh = new THREE.Mesh(new THREE.BoxGeometry(tileW, 0.011, 0.044), [tileSideMat, tileSideMat, rTopMat, tileSideMat, tileSideMat, tileSideMat]);
      rMesh.position.set(rx, rowY, -0.056);
      rMesh.castShadow = true;
      tileGroup.add(rMesh);

      const hBg = isGap ? '#F0D58C' : (rw === hw ? '#BFE0C6' : '#EFC4BC');
      const hFg = isGap ? '#6B2408' : (rw === hw ? '#0E3B20' : '#6E140E');
      const hTex = createWorldTextTexture(THREE, [hw || '—'], {
        typeRole: 'type.typewriter', era, width: 240, height: 120,
        bg: hBg, fg: hFg, fontSize: 50, padding: 8, align: 'center'
      });
      const hTopMat = createRoleMaterial(THREE, 'paper.card.matte', era, { map: hTex });
      hTopMat.roughness = 0.96;
      const hMesh = new THREE.Mesh(new THREE.BoxGeometry(tileW, 0.014, 0.044), [tileSideMat, tileSideMat, hTopMat, tileSideMat, tileSideMat, tileSideMat]);
      hMesh.position.set(rx, rowY + (isGap ? 0.003 : 0), 0.044);
      hMesh.castShadow = true;
      hMesh.userData.handAnchorLocal = new THREE.Vector3(0.014, 0.010, 0.024);
      tileGroup.add(hMesh);

      engine.registerInteractable(hMesh, {
        id: `tile.${i}`,
        name: `第 ${i + 1} 列词块（${hw || '空'}）`,
        label: state.gapIndex === i ? '撤回此列空位' : '在此列插入空位对齐',
        handSide: 'right',
        onActivate: () => {
          state.gapIndex = state.gapIndex === i ? null : i;
          const m = getMetrics();
          engine.audio.playCue('tile_snap');
          // Smooth insert push-in showing BOTH alignment tray AND right-side VOICE/VIDEO archival boxes + docks clearly!
          state.shot = 'tray_insert';
          engine.director.applyBeatShot('insert', { fov_deg: 36, pitch_deg: -42, distance_m: 0.90, roll_deg: 0 }, {
            pos: [0.23, 1.56, 0.94], lookAt: [0.23, deskY + 0.02, 0.05]
          });
          if (m.manual.edits === m.machine.edits) {
            state.alignedOnce = true;
            state.alignedSamples[state.sampleIndex === 0 ? 'A' : 'B'] = true;
            engine.emit('montreal.aligned_optimal', { sample: sample.id, edits: m.manual.edits });
            state.subtitle = `对齐追平最优编辑数（${m.manual.edits}/${m.manual.words}）！点击右侧语音盒与视频盒分别归档。`;
          } else {
            engine.emit('montreal.misaligned', { manual: m.manual.edits, machine: m.machine.edits });
            state.subtitle = `人工计数升至${m.manual.edits}/${m.manual.words}，机器最优仍恒定${m.machine.edits}/${m.machine.words}。`;
          }
          rebuildTilesAndTape();
          updateUnlock();
          refreshCue();
        }
      });
    }

    const alignedDone = (state.alignedSamples.A ? 1 : 0) + (state.alignedSamples.B ? 1 : 0);
    const tapeTex = createWorldTextTexture(THREE, [
      '词错率对齐练习（自拟词串）',
      sample.label,
      `人工对齐：${manual.edits}/${manual.words} (${Math.round(manual.rate * 100)}%)`,
      `机器最优：${machine.edits}/${machine.words} (${Math.round(machine.rate * 100)}%)`,
      manual.edits === machine.edits ? `✓ 已追平最优（已破 ${alignedDone}/2 句）` : `○ 错位待留空（已破 ${alignedDone}/2 句）`,
      state.pairedVoice ? '✓ 语音档案归档' : '○ 语音档案待核',
      state.pairedVideo ? '✓ 视频档案归档' : '○ 视频档案待核'
    ], { typeRole: 'type.typewriter', era, width: 420, height: 390, bg: '#EFEBE0', fg: '#090705', accent: '#122E4D', fontSize: 30, padding: 20 });
    const prevTapeTex = tapeMat.map;
    tapeMat.map = tapeTex;
    tapeMat.needsUpdate = true;
    if (prevTapeTex && prevTapeTex !== tapeTex && typeof prevTapeTex.dispose === 'function') prevTapeTex.dispose();
  }

  function updateUnlock() {
    // Strictly require remote training completion + alignment + both independent boxes archived!
    nextTransferDrive.visible = state.remoteStage >= 2 && state.alignedOnce && state.pairedVoice && state.pairedVideo;
    if (nextTransferDrive.visible) renderMonitor();
  }

  function stepRemoteTraining(source = 'keyboard') {
    const immediate = Boolean(engine.captureMode || engine.reducedMotion);
    state.monPulse = 1.0;
    if (source === 'keyboard') {
      state.kbPulse = 1.0;
      engine.audio.playCue('key_clack');
    } else if (source === 'monitor' || source === 'mouse') {
      state.mousePulse = 1.0;
      engine.audio.playCue('mouse_click');
    }
    state.interactions++;
    if (state.remoteStage === 0 && state.mailState === 'unread') {
      state.mailState = 'read';
      if (!engine.captureMode) {
        engine.audio.playCue('paper_flip');
        engine.emit('montreal.hinton_mail_read', { immediate: false });
        state.subtitle = 'Hinton回信称没在2000小时试过，但看不出为何行不通！再敲键盘启动首周训练。';
        renderMonitor();
        refreshCue();
        return;
      }
      engine.emit('montreal.hinton_mail_read', { immediate: true });
    }
    if (state.remoteStage === 0) {
      state.remoteStage = 1;
      setFolderSpine(folderVoiceShell, 'VOICE: 23%→21%');
      state.subtitle = REMOTE_STAGES[1].note;
      renderMonitor();
      engine.emit('montreal.remote_step', { stage: state.remoteStage });
      updateUnlock();
      refreshCue();
      return;
    }
    if (state.remoteStage < 2) state.remoteStage++;
    renderMonitor();
    if (state.remoteStage === 2) setFolderSpine(folderVoiceShell, 'VOICE: 23%→21%→18%');
    state.subtitle = REMOTE_STAGES[state.remoteStage].note;
    engine.emit('montreal.remote_step', { stage: state.remoteStage });
    updateUnlock();
    refreshCue();
  }

  engine.registerInteractable(monShell, {
    id: 'montreal.monitor',
    name: '远端加州 GPU 终端',
    label: '发送远程训练批次，推进 Android 词错率',
    gesture: 'mouse_click',
    handSide: 'right',
    handTarget: fgMouse,
    onActivate: () => stepRemoteTraining('monitor')
  });
  engine.registerInteractable(fgMouse, {
    id: 'montreal.mouse',
    name: '蒙特利尔工位鼠标',
    label: '点击提交远端 GPU 训练批次',
    gesture: 'mouse_click',
    handSide: 'right',
    onActivate: () => stepRemoteTraining('mouse')
  });
  engine.registerInteractable(fgKb, {
    id: 'montreal.keyboard',
    name: '深夜蒙特利尔工位键盘',
    label: '提交远程训练指令',
    gesture: 'type',
    onActivate: () => stepRemoteTraining('keyboard')
  });

  engine.registerInteractable(sampleSwitch, {
    id: 'montreal.switch_sample',
    name: '词串样本 A / B 拨动开关',
    label: '切换漏词（A）与插入词（B）对齐练习',
    onActivate: () => {
      state.sampleIndex = (state.sampleIndex + 1) % SAMPLES.length;
      state.gapIndex = null;
      sampleSwitch.userData.setAlt(state.sampleIndex === 1);
      engine.audio.playCue('lever_clack');
      const m = getMetrics();
      state.subtitle = `切至${m.sample.label}，机器最少编辑重算为${m.machine.edits}/${m.machine.words}。`;
      rebuildTilesAndTape();
    }
  });

  folderVoiceShell.userData.handAnchorLocal = new THREE.Vector3(-0.075, 0.062, -0.025);
  folderVideoShell.userData.handAnchorLocal = new THREE.Vector3(-0.075, 0.062, -0.025);

  engine.registerInteractable(folderVoiceShell, {
    id: 'montreal.pair_voice',
    name: 'VOICE 语音档案盒',
    label: '将 Android 语音档案归入矩形槽',
    gesture: 'pull',
    handSide: 'right',
    onActivate: () => {
      if (state.remoteStage < 2) {
        state.subtitle = '请先点击左侧终端完成首周训练与后续迭代，再归档语音档案盒。';
        return;
      }
      state.selectedFolder = 'voice';
      state.pairedVoice = true;
      setFolderSpine(folderVoiceShell, 'VOICE: 23%→21%→18%');
      folderVoiceShell.position.set(0.56, deskY + 0.016, 0.00);
      applyWorkCamera();
      engine.audio.playCue('tile_snap');
      engine.emit('montreal.folder_paired', { task: 'voice' });
      state.subtitle = '语音盒归入矩形槽：23%→21%→18%。现可启动独立第二任务：点右侧视频盒。';
      rebuildTilesAndTape();
      updateUnlock();
      refreshCue();
    }
  });
  engine.registerInteractable(folderVideoShell, {
    id: 'montreal.pair_video',
    name: 'VIDEO 视频检索档案盒（独立任务）',
    label: '运行 YouTube 独立视频检索实验并归入斜切槽',
    gesture: 'pull',
    handSide: 'right',
    onActivate: () => {
      if (state.remoteStage < 2 || !state.pairedVoice) {
        state.subtitle = '请先完成 Android 语音训练并归档语音盒，再启动独立的 YouTube 视频任务。';
        return;
      }
      state.selectedFolder = 'video';
      state.pairedVideo = true;
      setFolderSpine(folderVideoShell, 'VIDEO: 53%→48%');
      folderVideoShell.position.set(0.66, deskY + 0.016, 0.28);
      applyWorkCamera();
      engine.audio.playCue('tile_snap');
      engine.emit('montreal.folder_paired', { task: 'video' });
      state.subtitle = state.alignedOnce
        ? '暑期另训YouTube视频词检索：错率由53%降至48%（独立分母）。点左前18%转运硬盘发往山景城。'
        : '暑期另训YouTube视频词检索：错率由53%降至48%（独立分母）。请先完成木盘对齐。';
      rebuildTilesAndTape();
      updateUnlock();
      refreshCue();
    }
  });
  engine.registerInteractable(dockVoice, {
    id: 'montreal.dock_voice',
    name: '矩形卡槽（语音档案专用）',
    label: '核对卡槽形状：仅匹配语音档案盒',
    onActivate: () => {
      if (state.selectedFolder === 'video') {
        state.lastMismatch = 'cross_task';
        engine.audio.playCue('mismatch_bump');
        engine.emit('montreal.folder_mismatch', { reason: 'different_denominator' });
        state.subtitle = '槽口弹回！语音与视频检索分母各自独立，不可直接混比。';
      } else {
        engine.triggerAction('montreal.pair_voice');
      }
    }
  });
  engine.registerInteractable(dockVideo, {
    id: 'montreal.dock_video',
    name: '斜切卡槽（视频检索专用）',
    label: '核对卡槽形状：仅匹配视频检索档案盒',
    onActivate: () => {
      if (state.selectedFolder === 'voice') {
        state.lastMismatch = 'cross_task';
        engine.audio.playCue('mismatch_bump');
        engine.emit('montreal.folder_mismatch', { reason: 'different_denominator' });
        state.subtitle = '槽口弹回！语音与视频检索分母各自独立，不可直接混比。';
      } else {
        engine.triggerAction('montreal.pair_video');
      }
    }
  });

  engine.registerInteractable(nextTransferDrive, {
    id: 'montreal.next_android',
    name: '18% 模型转运硬盘盒（寄山景城）',
    label: '寄往山景城交给负责人 Vanhoucke 团队',
    gesture: 'pickup',
    onActivate: () => {
      if (!nextTransferDrive.visible) return;
      if (!state.driveInspected) {
        state.driveInspected = true;
        state.shot = 'drive_insert';
        engine.audio.playCue('slide_click');
        engine.director.applyBeatShot('insert', { fov_deg: 36, pitch_deg: -42, distance_m: 0.60, roll_deg: 0 }, {
          pos: [-0.56, 1.20, 0.56],
          lookAt: [-0.62, deskY + 0.03, 0.16]
        });
        engine.hands?.resetForScene();
        state.subtitle = '加州远端GPU已产出18%词错率模型，封版移交山景城Vanhoucke。再点硬盘盒前往山景城。';
        return;
      }
      engine.switchScene('android', { transition: 'handoff' });
    }
  });

  if (refs.lamp) {
    let lampWarmLight = null;
    refs.lamp.traverse(obj => {
      if (obj.isPointLight) lampWarmLight = obj;
    });
    const scaledLampIntensity = lampWarmLight ? lampWarmLight.intensity * 0.42 : 0;
    if (lampWarmLight) lampWarmLight.intensity = scaledLampIntensity;
    const origLampToggle = refs.lamp.userData.toggle;
    refs.lamp.userData.toggle = () => {
      const on = origLampToggle();
      if (lampWarmLight) lampWarmLight.intensity = on ? scaledLampIntensity : 0.0;
      return on;
    };
    engine.registerInteractable(refs.lamp, {
      id: 'montreal.toggle_lamp',
      name: '深夜建筑师台灯',
      label: '切换深夜桌面暖光',
      gesture: 'inspect',
      onActivate: () => {
        const on = refs.lamp.userData.toggle();
        state.lampOn = on;
        state.interactions++;
        rig.deskPool.intensity = on ? baseDeskPoolIntensity : 0.0;
        engine.audio.playCue('switch_click');
        state.subtitle = on ? '咔哒——深夜台灯重新照亮木盘。' : '咔哒——关灯，窗外是蒙特利尔夏夜。';
      }
    });
  }

  if (refs.calendar) {
    engine.registerInteractable(refs.calendar, {
      id: 'montreal.calendar',
      name: '2011 年 7 月暑期挂历',
      label: '查看 2011 暑期深夜独战时间锚点',
      gesture: 'none',
      onActivate: () => {
        state.interactions++;
        engine.audio.playCue('paper_flip');
        state.subtitle = '2011年夏，我每晚独自奋战至午夜，再回家照料新生儿。';
      }
    });
  }

  rebuildTilesAndTape();

  if (typeof window !== 'undefined') {
    let lastKeyTypeAt = 0;
    window.addEventListener('keydown', e => {
      if (typeof document !== 'undefined' && (document.body?.classList?.contains('drawer-open') || document.body?.classList?.contains('cutscene-active'))) return;
      if (engine.activeScene?.root !== root || engine.activeScene?.id !== 'montreal') return;
      if (state.remoteStage >= 2) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const tag = e.target?.tagName;
      if (tag && ['INPUT', 'TEXTAREA', 'SELECT', 'BUTTON', 'A'].includes(tag)) return;
      if ((e.key === 'Enter' || e.key === ' ') && engine.focusIndex >= 0) return;
      const isTypingKey = e.key === 'Enter' || e.key === ' ' || e.key.length === 1;
      if (!isTypingKey) return;
      if (e.key === ' ') e.preventDefault();
      const now = performance.now();
      if (now - lastKeyTypeAt < 250) return;
      lastKeyTypeAt = now;
      engine.triggerAction('montreal.keyboard');
    });
  }

  return {
    id: 'montreal',
    era,
    title: '2011 夏 · 蒙特利尔深夜工位',
    role: 'Navdeep Jaitly',
    root,
    enter({ immediate = false } = {}) {
      engine.setProtagonist('jaitly');
      applyWorkCamera(immediate);
      refreshCue();
    },
    getHud() {
      const m = getMetrics();
      const shotLabels = {
        work: (state.alignedOnce || state.pairedVoice || state.pairedVideo) ? '分镜 4B · 双任务归档全景' : '分镜 4A · 远端训练连线',
        tray_insert: '分镜 4B · 词级对齐特写',
        drive_insert: '分镜 4B · 18% 模型硬盘特写'
      };
      return {
        sceneTitle: '2011 年夏 · Google 蒙特利尔小办公室',
        role: '视角：实习生 Jaitly（深夜远程连线加州打印机后的 GPU）',
        actTag: '第四幕 · 蒙特利尔深夜突破',
        shotTag: shotLabels[state.shot] || shotLabels.work,
        subtitle: state.subtitle,
        l1: `词错率练习（自拟词串）：${m.sample.label} | 人工对齐 ${m.manual.edits}/${m.manual.words} | 机器最优 ${m.machine.edits}/${m.machine.words}（WER = 最少(替+删+插)/参考词数）。`,
        l2: '出处：《Genius Makers》（Cade Metz，Dutton，2021）第 67–70 页。教学词串为自拟，不冒充历史录音；2000 小时为加州会上讨论提问（多伦多 3h、微软 12h），会后电邮请教 Hinton 获鼓励；Android 语音（23%→21%→18%）与独立开展的 YouTube 视频词检索（53%→48%）分母独立。'
      };
    },
    getState: () => ({ ...state, metrics: getMetrics() }),
    update(dt) {
      state.typeTime += dt;
      if (state.monPulse > 0) {
        state.monPulse = Math.max(0, state.monPulse - dt * 2.5);
        const blink = engine.reducedMotion ? 0 : Math.sin(state.monPulse * Math.PI * 3);
        if (monShell.userData.led) monShell.userData.led.material.emissiveIntensity = 0.95 + Math.max(0, blink) * 1.4;
      }
      if (state.kbPulse > 0) {
        state.kbPulse = Math.max(0, state.kbPulse - dt * 1.15);
      }
      fgKb.userData.animateTyping?.(engine.hands?.time ?? state.typeTime, engine.reducedMotion ? 0 : state.kbPulse, 'all');
      if (state.mousePulse > 0) {
        state.mousePulse = Math.max(0, state.mousePulse - dt * 4.5);
        fgMouse.userData.animateClick?.(engine.reducedMotion ? 0 : state.mousePulse);
      }
    }
  };
}
