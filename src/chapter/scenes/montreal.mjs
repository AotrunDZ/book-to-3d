// app/src/chapter/scenes/montreal.mjs — Scene 3: Montreal Jaitly 3D Alignment Desk (Matching ref-montreal-work.png!)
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
  buildAngledCardStand
} from '../props.mjs';

const SAMPLES = [
  {
    id: 'del',
    label: '样本 A · 漏词对齐',
    ref: 'the voice model heard noise',
    hyp: 'the model heard noise',
    mode: 'deletion',
    optimalGap: 1
  },
  {
    id: 'ins',
    label: '样本 B · 插入词对齐',
    ref: 'call the lab now',
    hyp: 'call the big lab now',
    mode: 'insertion',
    optimalGap: 2
  }
];

export function buildMontrealScene(engine) {
  const { THREE } = engine;
  const era = 'D';
  const root = createSemanticShell(THREE, 'scene.montreal', { era });
  const rig = createLightRig(THREE, root, 'office_study', era);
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
    lampScale: 1.12,
    lampRotY: 0.16 // Tall articulated lamp arches cleanly ABOVE-LEFT of monitor bezel under 3/4 POV!
  });
  root.add(room);

  // Full-proportion foreground keyboard & mouse with sleek desk-hugging left side USB cord!
  const fgKb = buildMechanicalKeyboard(THREE, era, { withMouse: true, sideCord: true });
  fgKb.position.set(-0.04, deskY, 0.37);
  fgKb.scale.set(0.92, 0.92, 0.92);
  root.add(fgKb);

  const state = {
    sampleIndex: 0,
    gapIndex: null,
    alignedOnce: false,
    selectedFolder: null,
    pairedVoice: false,
    pairedVideo: false,
    lastMismatch: null,
    showFormula: false,
    showOrgCard: false,
    lampOn: true,
    monitorPings: 0,
    monPulse: 0,
    kbPulse: 0,
    interactions: 0,
    subtitle: '2011 年夏 · 蒙特利尔（Navdeep Jaitly）：受限于美国工签与新生儿，Jaitly 在蒙特利尔远程接入加州打印机后的 GPU——Dahl 临别叮嘱他“在 Google 做你想做的事”。操作木盘对齐词块、配对双档案盒，点按显示器/挂历/机构卡查看原书故事。'
  };
  const baseDeskPoolIntensity = rig.deskPool.intensity;

  // 1. Left: Dark charcoal LCD screen positioned cleanly right of the tall desk lamp (clean gap from shade!)
  const screenTex = createWorldTextTexture(THREE, [
    '● REMOTE: CONNECTED',
    '远端主机：加州 (打印机后 GPU)',
    '本地工位：蒙特利尔',
    '任务：词级转写校勘'
  ], { typeRole: 'type.typewriter', era, width: 460, height: 310, bg: '#1D2225', fg: '#DCEAE0', accent: '#6BE08A', fontSize: 21, padding: 34 });
  const monShell = buildLcdMonitor(THREE, era, screenTex);
  monShell.position.set(-0.42, deskY, -0.20);
  monShell.rotation.y = 0.20;
  root.add(monShell);

  // 2. Center: Sleek recessed oak alignment tray (cavity X: [-0.313, +0.393], Z: [-0.183, +0.183])
  const trayShell = buildRecessedTray(THREE, era, { width: 0.72, depth: 0.38 });
  trayShell.position.set(0.04, deskY, 0.00);
  root.add(trayShell);

  const tileGroup = new THREE.Group();
  root.add(tileGroup);

  // Receipt slip 100% RECESSED INSIDE wooden tray right bay (X: [+0.135, +0.375], Z: [-0.130, +0.130] => ZERO rim overflow or box collision!)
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

  // Pure diegetic lab index & formula strips shifted slightly further back from tray rim (NO UI verbs on paper!)
  const sampleBtnTex = createWorldTextTexture(THREE, ['对照样本索引卡', '样本 A (漏词) / 样本 B (插入)'], {
    typeRole: 'type.typewriter', era, width: 380, height: 115, bg: '#EAE3D0', fg: '#100D0A', fontSize: 25, padding: 14
  });
  const sampleBtnShell = buildAngledCardStand(THREE, {
    id: 's3.sample_switch', era, width: 0.26, depth: 0.095, tilt: 0.36,
    cardMat: createRoleMaterial(THREE, 'paper.card.matte', era, { map: sampleBtnTex }),
    baseRole: 'wood.varnished'
  });
  sampleBtnShell.position.set(-0.14, deskY, -0.32);
  root.add(sampleBtnShell);

  const formulaTex = createWorldTextTexture(THREE, ['词错率定义式 (WER)', '(替换+删除+插入)/参考词数'], {
    typeRole: 'type.typewriter', era, width: 400, height: 115, bg: '#EAE3D0', fg: '#100D0A', fontSize: 25, padding: 14
  });
  const formulaShell = buildAngledCardStand(THREE, {
    id: 's3.formula_sheet', era, width: 0.29, depth: 0.095, tilt: 0.36,
    cardMat: createRoleMaterial(THREE, 'paper.card.matte', era, { map: formulaTex }),
    baseRole: 'wood.varnished'
  });
  formulaShell.position.set(0.18, deskY, -0.32);
  root.add(formulaShell);

  // 3. Right: Cleanly STACKED archival storage boxes (left edge +0.47 vs tray outer right edge +0.407 => 6.3cm clean wood gap!)
  const folderVideoShell = buildArchivalFolder(THREE, {
    id: 's3.folder_video', era, role: 'paper.card.folder_video', tex: null,
    spineText: 'VIDEO: 53%→48%', notch: 'bevel'
  });
  folderVideoShell.position.set(0.62, deskY, -0.09);
  root.add(folderVideoShell);

  const folderVoiceShell = buildArchivalFolder(THREE, {
    id: 's3.folder_voice', era, role: 'paper.card.folder_voice', tex: null,
    spineText: 'VOICE: 23%→21%→18%', notch: 'rect'
  });
  folderVoiceShell.position.set(0.61, deskY + 0.056, -0.10);
  folderVoiceShell.rotation.y = -0.04;
  root.add(folderVoiceShell);

  // Pure diegetic lab note (book page citation lives in HUD inspector & L2 drawer, NOT printed on 2011 lab paper!)
  const orgTex = createWorldTextTexture(THREE, [
    '数据规模与机构动向',
    '语料规模：3h → 12h → 2000h',
    'IBM / RIM 婉拒 / Google 购机'
  ], { typeRole: 'type.body_print', era, width: 460, height: 190, bg: '#EFEBE0', fg: '#100D0A', fontSize: 27, padding: 18 });
  const orgShell = buildAngledCardStand(THREE, {
    id: 's3.org_scale_card', era, width: 0.26, depth: 0.130, tilt: 0.38,
    cardMat: createRoleMaterial(THREE, 'paper.card.matte', era, { map: orgTex }),
    baseRole: 'wood.varnished'
  });
  orgShell.position.set(0.59, deskY, 0.23);
  root.add(orgShell);

  // Pure diegetic model transfer shipping manifest (NO "→" UI button arrow printed on paper!)
  const bagTex = createWorldTextTexture(THREE, [
    'MODEL TRANSFER · 18% WER',
    '寄往：山景城 Android 团队'
  ], { typeRole: 'type.body_print', era, width: 420, height: 135, bg: '#E6DAC0', fg: '#0E0B09', accent: '#5A1610', fontSize: 26, padding: 16 });
  const nextBagShell = buildAngledCardStand(THREE, {
    id: 's3.next_bag_android', era, width: 0.265, depth: 0.115, tilt: 0.38,
    cardMat: createRoleMaterial(THREE, 'paper.card.envelope', era, { map: bagTex }),
    baseRole: 'wood.varnished'
  });
  nextBagShell.position.set(-0.53, deskY, 0.25);
  nextBagShell.visible = false;
  root.add(nextBagShell);

  function getMetrics() {
    const sample = SAMPLES[state.sampleIndex];
    const machine = compare(sample.ref, sample.hyp);
    const manual = sample.mode === 'deletion'
      ? manualAlignCount(sample.ref, sample.hyp, { hypGaps: state.gapIndex === null ? [] : [state.gapIndex] })
      : manualAlignCount(sample.ref, sample.hyp, { refGaps: state.gapIndex === null ? [] : [state.gapIndex] });
    return { sample, machine, manual };
  }

  function rebuildTilesAndTape() {
    while (tileGroup.children.length > 0) tileGroup.remove(tileGroup.children[0]);
    engine.interactables = engine.interactables.filter(x => !x.id.startsWith('tile.'));

    const { sample, machine, manual } = getMetrics();
    const cols = manual.aligned.length;
    const tileW = cols > 5 ? 0.058 : 0.068;
    const pitch = cols > 5 ? 0.062 : 0.072;
    const startX = -0.265;

    const edgeMat = createRoleMaterial(THREE, 'paper.card.envelope', era, { noProcedural: true });
    for (let i = 0; i < cols; i++) {
      const col = manual.aligned[i];
      const x = startX + i * pitch;
      // 2-mesh tile (solid matte base + high-contrast top label plane => ZERO wrapped edge text & low draw calls!)
      const rTex = createWorldTextTexture(THREE, [col.ref || '［空］'], {
        typeRole: 'type.typewriter', era, width: 160, height: 96,
        bg: col.ref ? '#F3EEE1' : '#D5CEBC', fg: '#0B0907', fontSize: 40, padding: 8, align: 'center', border: false
      });
      const rTile = new THREE.Group();
      rTile.position.set(x, deskY + 0.015, -0.068);
      rTile.rotation.x = 0.12;
      rTile.add(new THREE.Mesh(new THREE.BoxGeometry(tileW, 0.005, 0.062), edgeMat));
      const rFace = new THREE.Mesh(new THREE.PlaneGeometry(tileW - 0.002, 0.060), createRoleMaterial(THREE, 'paper.card.matte', era, { map: rTex }));
      rFace.rotation.x = -Math.PI / 2;
      rFace.position.y = 0.0028;
      rTile.add(rFace);
      tileGroup.add(rTile);

      const hTex = createWorldTextTexture(THREE, [col.hyp || '［空位］'], {
        typeRole: 'type.typewriter', era, width: 160, height: 96,
        bg: col.match ? '#C6DEC4' : '#ECC8BC', fg: '#0B0907', fontSize: 38, padding: 8, align: 'center', border: false
      });
      const hTile = new THREE.Group();
      hTile.position.set(x, deskY + 0.016, 0.044);
      hTile.rotation.x = 0.12;
      const hBase = new THREE.Mesh(new THREE.BoxGeometry(tileW, 0.0055, 0.062), edgeMat);
      hBase.castShadow = true;
      hTile.add(hBase);
      const hFace = new THREE.Mesh(new THREE.PlaneGeometry(tileW - 0.002, 0.060), createRoleMaterial(THREE, 'paper.card.matte', era, { map: hTex }));
      hFace.rotation.x = -Math.PI / 2;
      hFace.position.y = 0.0031;
      hTile.add(hFace);
      tileGroup.add(hTile);

      const targetIdx = i;
      engine.registerInteractable(hTile, {
        id: `tile.${targetIdx}`,
        name: `转写校勘词块 #${targetIdx + 1}（${col.hyp || '空位'}）`,
        label: state.gapIndex === targetIdx ? `收回第 ${targetIdx + 1} 格空位` : `在第 ${targetIdx + 1} 格留出空位，对照人工与机器最小编辑数`,
        onActivate: () => {
          state.gapIndex = state.gapIndex === targetIdx ? null : targetIdx;
          const m = getMetrics();
          engine.audio.playCue('tile_snap');
          if (m.manual.edits === m.machine.edits) {
            state.alignedOnce = true;
            engine.emit('montreal.aligned_optimal', { sample: m.sample.id, manual: m.manual.edits, machine: m.machine.edits });
            state.subtitle = `对齐成功！人工计数降至 ${m.manual.edits}/${m.manual.words}，与恒定的机器最少编辑数 ${m.machine.edits}/${m.machine.words} 一致。请配对右侧历史记录夹。`;
          } else {
            engine.emit('montreal.gap_moved', { gapIndex: state.gapIndex, manual: m.manual.edits, machine: m.machine.edits });
            state.subtitle = `空位放在第 ${targetIdx + 1} 格：人工计数变为 ${m.manual.edits}/${m.manual.words}，机器计数仍为 ${m.machine.edits}/${m.machine.words}（未改写原词串）。`;
          }
          rebuildTilesAndTape();
          updateUnlock();
        }
      });
    }

    // Pure diegetic lab alignment tally slip (tutorial disclaimer stays in HUD inspector & L1/L2 drawer!)
    const tapeTex = createWorldTextTexture(THREE, [
      '词级转写校勘回执',
      sample.label,
      `人工对齐：${manual.edits}/${manual.words} (${Math.round(manual.rate * 100)}%)`,
      `机器最优：${machine.edits}/${machine.words} (${Math.round(machine.rate * 100)}%)`,
      manual.edits === machine.edits ? '✓ 已追平最优对齐' : '○ 存在错位待留空',
      state.pairedVoice ? '✓ 语音档案已归档' : '○ 语音档案待核对',
      state.pairedVideo ? '✓ 视频档案已归档' : '○ 视频档案待核对'
    ], { typeRole: 'type.typewriter', era, width: 420, height: 390, bg: '#EFEBE0', fg: '#090705', accent: '#122E4D', fontSize: 33, padding: 20 });
    tapeMat.map = tapeTex;
    tapeMat.needsUpdate = true;
  }

  function updateUnlock() {
    nextBagShell.visible = state.alignedOnce && (state.pairedVoice || state.pairedVideo);
  }

  engine.registerInteractable(sampleBtnShell, {
    id: 'montreal.switch_sample',
    name: '对照样本索引卡（自拟教学词串）',
    label: '在漏词（样本 A）与插入词（样本 B）间切换，观察机器最少编辑数重算',
    onActivate: () => {
      state.sampleIndex = (state.sampleIndex + 1) % SAMPLES.length;
      state.gapIndex = null;
      engine.audio.playCue('paper_flip');
      const m = getMetrics();
      state.subtitle = `已切换至 ${m.sample.label}（自拟教学词串，不冒充历史录音）：机器最少编辑数重算为 ${m.machine.edits}/${m.machine.words}（历史记录夹数值保持不变）。`;
      rebuildTilesAndTape();
    }
  });

  engine.registerInteractable(formulaShell, {
    id: 'montreal.formula',
    name: '词错率定义式卡（WER · L1）',
    label: '查看编辑距离算式与“移动人工空位不改原词串”原理',
    onActivate: () => {
      state.showFormula = !state.showFormula;
      engine.audio.playCue('paper_flip');
      state.subtitle = '算式（L1）：WER = 最少(替换 + 删除 + 插入) / 参考词数。移动人工空位不改原词串，因此机器栏恒定。';
    }
  });

  engine.registerInteractable(folderVoiceShell, {
    id: 'montreal.pair_voice',
    name: 'VOICE 语音档案盒（23%→21%→18%）',
    label: '核对并归档 Android 语音服务词错率历史记录（原书 p.69）',
    onActivate: () => {
      if (state.selectedFolder === 'video') {
        state.lastMismatch = 'cross_task';
        state.selectedFolder = null;
        engine.audio.playCue('mismatch_bump');
        engine.emit('montreal.folder_mismatch', { reason: 'different_denominator' });
        state.subtitle = '槽口不匹配！语音服务（23%→18%）与视频检索（53%→48%）是不同任务与分母，不可直接相减比较。';
        return;
      }
      state.pairedVoice = true;
      folderVoiceShell.position.y = deskY + 0.062;
      engine.audio.playCue('tile_snap');
      engine.emit('montreal.folder_paired', { task: 'voice' });
      state.subtitle = '矩形槽卡合确认（p.69）：Jaitly 远程训练不到一周就把词错率压至 21%（击败 Android 线上 23%），两周后再降至 18%；Vanhoucke 坦言“我们原以为双方根本不在一个量级，结果并不是”。';
      rebuildTilesAndTape();
      updateUnlock();
    }
  });

  engine.registerInteractable(folderVideoShell, {
    id: 'montreal.pair_video',
    name: 'VIDEO 视频检索档案盒（53%→48%）',
    label: '核对并归档 YouTube 视频检索独立任务历史记录（原书 p.69）',
    onActivate: () => {
      state.pairedVideo = true;
      folderVideoShell.position.y = deskY + 0.008;
      engine.audio.playCue('tile_snap');
      engine.emit('montreal.folder_paired', { task: 'video' });
      state.subtitle = '斜切槽卡合确认（p.69）：Jaitly 趁势训出第二套网络检索 YouTube 视频里的特定口语词（如精确定位说出 “surprise” 的时刻），暑期结束前将错率从 53% 降至 48%（独立分母）。';
      rebuildTilesAndTape();
      updateUnlock();
    }
  });

  engine.registerInteractable(orgShell, {
    id: 'montreal.org_card',
    name: '数据规模与机构动向记录（原书 p.67–69）',
    label: '查看 3h→12h→2000h 讨论与 IBM / RIM / Google 三方流向',
    onActivate: () => {
      state.showOrgCard = !state.showOrgCard;
      engine.audio.playCue('paper_flip');
      engine.emit('montreal.org_checked', {});
      state.subtitle = '机构分化与 2000 小时豪赌（p.67–69）：Mohamed 赴 IBM 沃森；黑莓 RIM 错失触屏后又婉拒语音识别；Google 会上被问能否训 2000 小时（多伦多 3h、微软 12h），Jaitly 写信问 Hinton，对方回“没人试过，但我看不出为什么行不通”。';
    }
  });

  engine.registerInteractable(nextBagShell, {
    id: 'montreal.next_android',
    name: '18% 低错模型转交封袋（寄往山景城）',
    label: '携带 18% 低错模型前往下一幕：Android 上线核验台',
    onActivate: () => {
      if (!nextBagShell.visible) return;
      engine.switchScene('android');
    }
  });

  // Rich tactile prop interactions on Montreal workbench!
  if (refs.lamp) {
    engine.registerInteractable(refs.lamp, {
      id: 'montreal.toggle_lamp',
      name: '左侧建筑师台灯',
      label: '按动台灯黄铜开关，切换桌面暖光照明',
      onActivate: () => {
        const on = refs.lamp.userData.toggle();
        state.lampOn = on;
        state.interactions++;
        rig.deskPool.intensity = on ? baseDeskPoolIntensity : 0.0;
        engine.audio.playCue('switch_click');
        engine.emit('montreal.lamp_toggled', { on });
        state.subtitle = on
          ? '咔哒——建筑师台灯重新亮起，暖光洒在橡木校勘盘上。'
          : '咔哒——关闭台灯，仅留蒙特利尔窗外的阴天冷光与显示器微光。';
      }
    });
  }

  engine.registerInteractable(monShell, {
    id: 'montreal.monitor',
    name: '远端加州 GPU 终端显示器',
    label: '发送心跳检测（PING），查看蒙特利尔远程连接加州机器背景',
    onActivate: () => {
      state.monitorPings++;
      state.monPulse = 1.0;
      state.interactions++;
      engine.audio.playCue('key_clack');
      engine.emit('montreal.monitor_pinged', { pings: state.monitorPings });
      state.subtitle = `远端 SSH 心跳 #${state.monitorPings}（p.68）：Will Neveitt 购机后离职，法裔继任者 Vanhoucke 怕 GPU 风扇狂响惹同事拔电源，特意把机器藏在打印机后让大家怪打印机吵——Google 全球数十万台数据中心服务器里偏偏没有一块 GPU。`;
    }
  });

  engine.registerInteractable(fgKb, {
    id: 'montreal.keyboard',
    name: '工位机械键盘与鼠标',
    label: '试敲键盘，向远端加州显卡发送语音训练脚本指令',
    onActivate: () => {
      state.kbPulse = 1.0;
      state.interactions++;
      engine.audio.playCue('key_clack');
      state.subtitle = '咔哒咔哒（p.68–70）：从计算生物学转行的 Jaitly 在蒙特利尔独自敲代码到每晚十一二点，回家再彻夜照顾肠绞痛的新生儿，却说“这让人上瘾，因为结果一直在变好”。';
    }
  });

  engine.registerInteractable(tapeShell, {
    id: 'montreal.receipt_tape',
    name: '木盘右格校勘回执单（自拟教学词串）',
    label: '读取当前人工对齐与机器最少编辑数摘要（非历史录音）',
    onActivate: () => {
      state.interactions++;
      engine.audio.playCue('paper_flip');
      const m = getMetrics();
      state.subtitle = `校勘回执单（自拟教学词串，不冒充历史录音）：当前 ${m.sample.label}，人工对齐 ${m.manual.edits}/${m.manual.words}，恒定机器最少编辑 ${m.machine.edits}/${m.machine.words}。`;
    }
  });

  if (refs.calendar) {
    engine.registerInteractable(refs.calendar, {
      id: 'montreal.calendar',
      name: '2011 年 7 月暑期墙面挂历',
      label: '查看 2011 年夏蒙特利尔不到一周降至 21%、再过两周降至 18%（合计不到三周）的时间锚点（p.68–69）',
      onActivate: () => {
        state.interactions++;
        engine.audio.playCue('paper_flip');
        state.subtitle = '2011 年暑期蒙特利尔日程（p.67–69）：因正在办美国绿卡拿不到美国工签、妻子又刚分娩，Jaitly 短访加州装好机器后回到蒙特利尔远程奋战——不到一周词错率降至 21%（击败 Android 线上 23%），再过两周压至 18%（合计不到三周），暑期结束前还完成了 YouTube 视频检索。';
      }
    });
  }

  if (refs.bookshelf) {
    engine.registerInteractable(refs.bookshelf, {
      id: 'montreal.bookshelf',
      name: '右侧蒙特利尔实验室文献架',
      label: '查看深度学习语音识别走向多机构竞争的行业背景',
      onActivate: () => {
        state.interactions++;
        engine.audio.playCue('book_thump');
        state.subtitle = '多伦多杂物间实验室的连锁反应（p.67）：与 Dahl 挤在杂物间改造办公室里的 Jaitly、赴 IBM 的 Mohamed 与在微软破局的 Dahl，在两年内接连撼动三大巨头，唯独黑莓 RIM 错失浪潮。';
      }
    });
  }

  rebuildTilesAndTape();

  return {
    id: 'montreal',
    era,
    title: '2011 · 蒙特利尔 · Jaitly 远端校勘工位',
    role: 'Jaitly',
    root,
    enter({ immediate = false } = {}) {
      // Intimate three-quarter archival workbench POV (~10 deg yaw, matching ref-montreal-work.png!)
      engine.director.applyBeatShot('work', { fov_deg: 42, pitch_deg: -18, distance_m: 1.66, roll_deg: 0 }, {
        pos: [-0.21, 1.35, 1.38],
        lookAt: [0.05, deskY + 0.11, -0.05],
        immediate
      });
    },
    getHud() {
      const m = getMetrics();
      return {
        sceneTitle: '2011 · 蒙特利尔 · Jaitly 远端校勘工位',
        role: '视角：Jaitly（远程连接加州打印机后的 GPU）',
        subtitle: state.subtitle,
        l1: `当前教学样本：${m.sample.label} | 左栏人工：${m.manual.edits}/${m.manual.words} | 右栏机器最少：${m.machine.edits}/${m.machine.words}（WER = 最少(替+删+插)/参考词数）`,
        l2: '出处：《Genius Makers》（Cade Metz，Dutton，2021）第 67–69 页。教学词串为自拟，不冒充历史录音；语音服务（23%→21%→18%）与视频检索（53%→48%）各自对照基线；2000 小时为讨论中的规模提问。'
      };
    },
    getState: () => ({ ...state, metrics: getMetrics() }),
    update(dt) {
      if (state.monPulse > 0) {
        state.monPulse = Math.max(0, state.monPulse - dt * 2.5);
        const blink = engine.reducedMotion ? 0 : Math.sin(state.monPulse * Math.PI * 3);
        if (monShell.userData.led) monShell.userData.led.material.emissiveIntensity = 0.95 + Math.max(0, blink) * 1.4;
      }
      if (state.kbPulse > 0) {
        state.kbPulse = Math.max(0, state.kbPulse - dt * 4.5);
        const dip = engine.reducedMotion ? 0 : Math.sin(state.kbPulse * Math.PI * 2) * 0.002;
        if (fgKb.userData.keysInst) fgKb.userData.keysInst.position.y = dip;
      }
    }
  };
}
