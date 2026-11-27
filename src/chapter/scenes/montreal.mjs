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
    subtitle: '2011 · 蒙特利尔（Jaitly）：远端已连接加州打印机后的 GPU。点击木盘词块对齐并配对档案盒，也可点按台灯、显示器、键盘、挂历与书架探索。'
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

  const sampleBtnTex = createWorldTextTexture(THREE, ['切换教学样本', '(漏词 / 插入词)'], {
    typeRole: 'type.typewriter', era, width: 340, height: 115, bg: '#EAE3D0', fg: '#100D0A', fontSize: 28, padding: 14
  });
  const sampleBtnShell = buildAngledCardStand(THREE, {
    id: 's3.sample_switch', era, width: 0.26, depth: 0.095, tilt: 0.36,
    cardMat: createRoleMaterial(THREE, 'paper.card.matte', era, { map: sampleBtnTex }),
    baseRole: 'wood.varnished'
  });
  sampleBtnShell.position.set(-0.14, deskY, -0.29);
  root.add(sampleBtnShell);

  const formulaTex = createWorldTextTexture(THREE, ['翻看编辑距离算式', 'WER = (替+删+插)/词数'], {
    typeRole: 'type.typewriter', era, width: 380, height: 115, bg: '#EAE3D0', fg: '#100D0A', fontSize: 26, padding: 14
  });
  const formulaShell = buildAngledCardStand(THREE, {
    id: 's3.formula_sheet', era, width: 0.29, depth: 0.095, tilt: 0.36,
    cardMat: createRoleMaterial(THREE, 'paper.card.matte', era, { map: formulaTex }),
    baseRole: 'wood.varnished'
  });
  formulaShell.position.set(0.18, deskY, -0.29);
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

  const orgTex = createWorldTextTexture(THREE, [
    '规模与机构流向 (p.67–69)',
    '3h → 12h → 2000h 提问',
    'IBM / RIM 婉拒 / Google 购机'
  ], { typeRole: 'type.body_print', era, width: 460, height: 190, bg: '#EFEBE0', fg: '#100D0A', fontSize: 27, padding: 18 });
  const orgShell = buildAngledCardStand(THREE, {
    id: 's3.org_scale_card', era, width: 0.26, depth: 0.130, tilt: 0.38,
    cardMat: createRoleMaterial(THREE, 'paper.card.matte', era, { map: orgTex }),
    baseRole: 'wood.varnished'
  });
  orgShell.position.set(0.59, deskY, 0.23);
  root.add(orgShell);

  // Left cue card on matte angled stand with deep charcoal-oxblood ink & generous left oak margin!
  const bagTex = createWorldTextTexture(THREE, [
    '送往 Android 上线核验 →',
    '携带 18% 低错模型'
  ], { typeRole: 'type.body_print', era, width: 400, height: 135, bg: '#E6DAC0', fg: '#0E0B09', accent: '#5A1610', fontSize: 28, padding: 16 });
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
        label: state.gapIndex === targetIdx ? `收回第 ${targetIdx + 1} 格空位` : `在第 ${targetIdx + 1} 格留出空位对齐`,
        onActivate: () => {
          state.gapIndex = state.gapIndex === targetIdx ? null : targetIdx;
          const m = getMetrics();
          engine.audio.playCue('tile_snap');
          if (m.manual.edits === m.machine.edits) {
            state.alignedOnce = true;
            engine.emit('montreal.aligned_optimal', { sample: m.sample.id, manual: m.manual.edits, machine: m.machine.edits });
            state.subtitle = `对齐成功！左栏人工计数降至 ${m.manual.edits}/${m.manual.words}，与右栏恒定的机器最少编辑数 ${m.machine.edits}/${m.machine.words} 一致。请配对右侧历史记录夹。`;
          } else {
            engine.emit('montreal.gap_moved', { gapIndex: state.gapIndex, manual: m.manual.edits, machine: m.machine.edits });
            state.subtitle = `空位放在第 ${targetIdx + 1} 格：左栏人工计数变为 ${m.manual.edits}/${m.manual.words}，右栏机器计数仍为 ${m.machine.edits}/${m.machine.words}（未改写词串）。`;
          }
          rebuildTilesAndTape();
          updateUnlock();
        }
      });
    }

    const tapeTex = createWorldTextTexture(THREE, [
      `自拟教学词串 (非历史)`,
      sample.label,
      `左栏·人工：${manual.edits}/${manual.words} (${Math.round(manual.rate * 100)}%)`,
      `右栏·机器：${machine.edits}/${machine.words} (${Math.round(machine.rate * 100)}%)`,
      manual.edits === machine.edits ? '✓ 已追平最优对齐' : '○ 存在错位待留空',
      state.pairedVoice ? '✓ 语音夹已配对' : '○ 待配对语音夹',
      state.pairedVideo ? '✓ 视频夹已配对' : '○ 待配对视频夹'
    ], { typeRole: 'type.typewriter', era, width: 420, height: 390, bg: '#EFEBE0', fg: '#090705', accent: '#122E4D', fontSize: 33, padding: 20 });
    tapeMat.map = tapeTex;
    tapeMat.needsUpdate = true;
  }

  function updateUnlock() {
    nextBagShell.visible = state.alignedOnce && (state.pairedVoice || state.pairedVideo);
  }

  engine.registerInteractable(sampleBtnShell, {
    id: 'montreal.switch_sample',
    label: '切换教学样本（漏词 / 插入词）',
    onActivate: () => {
      state.sampleIndex = (state.sampleIndex + 1) % SAMPLES.length;
      state.gapIndex = null;
      engine.audio.playCue('paper_flip');
      const m = getMetrics();
      state.subtitle = `已切换至 ${m.sample.label}：机器最少编辑数重算为 ${m.machine.edits}/${m.machine.words}（历史记录夹数值保持不变）。`;
      rebuildTilesAndTape();
    }
  });

  engine.registerInteractable(formulaShell, {
    id: 'montreal.formula',
    label: '翻看编辑距离算式（L1）',
    onActivate: () => {
      state.showFormula = !state.showFormula;
      engine.audio.playCue('paper_flip');
      state.subtitle = '算式（L1）：WER = 最少(替换 + 删除 + 插入) / 参考词数。移动人工空位不改原词串，因此机器栏恒定。';
    }
  });

  engine.registerInteractable(folderVoiceShell, {
    id: 'montreal.pair_voice',
    label: '配对 Android 语音服务历史记录夹（矩形槽：23%→21%→18%）',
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
      state.subtitle = '矩形槽卡合确认：Android 语音服务旧基线约 23% → 新模型 21% → 两周后 18%（p.69）。';
      rebuildTilesAndTape();
      updateUnlock();
    }
  });

  engine.registerInteractable(folderVideoShell, {
    id: 'montreal.pair_video',
    label: '配对 YouTube 视频检索历史记录夹（斜切槽：53%→48%）',
    onActivate: () => {
      state.pairedVideo = true;
      folderVideoShell.position.y = deskY + 0.008;
      engine.audio.playCue('tile_snap');
      engine.emit('montreal.folder_paired', { task: 'video' });
      state.subtitle = '斜切槽卡合确认：YouTube 视频词检索旧基线约 53% → 48%（独立任务分母，p.69）。';
      rebuildTilesAndTape();
      updateUnlock();
    }
  });

  engine.registerInteractable(orgShell, {
    id: 'montreal.org_card',
    label: '核对数据规模（3h/12h/2000h）与机构流向（IBM/RIM/Google）',
    onActivate: () => {
      state.showOrgCard = !state.showOrgCard;
      engine.audio.playCue('paper_flip');
      engine.emit('montreal.org_checked', {});
      state.subtitle = '规模与流向：多伦多 3h → 微软 12h → Google 讨论 2000h 提问；Mohamed 赴 IBM，黑莓 RIM 婉拒，Google 的 Will Neveitt 购置加州 GPU 供 Jaitly 蒙特利尔远程训练。';
    }
  });

  engine.registerInteractable(nextBagShell, {
    id: 'montreal.next_android',
    label: '携带 18% 低错模型进入工位四（Android 上线核验）',
    onActivate: () => {
      if (!nextBagShell.visible) return;
      engine.switchScene('android');
    }
  });

  // Rich tactile prop interactions on Montreal workbench!
  if (refs.lamp) {
    engine.registerInteractable(refs.lamp, {
      id: 'montreal.toggle_lamp',
      label: '按动左侧建筑师台灯开关',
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
    label: '查验远端加州 GPU 终端连接状态（PING）',
    onActivate: () => {
      state.monitorPings++;
      state.monPulse = 1.0;
      state.interactions++;
      engine.audio.playCue('key_clack');
      engine.emit('montreal.monitor_pinged', { pings: state.monitorPings });
      state.subtitle = `远端 SSH 终端心跳 #${state.monitorPings} 正常（p.68）：Jaitly 在蒙特利尔远程登录 Will Neveitt 藏在加州办公室打印机后的 GPU 机器运行训练。`;
    }
  });

  engine.registerInteractable(fgKb, {
    id: 'montreal.keyboard',
    label: '敲击工位机械键盘与鼠标',
    onActivate: () => {
      state.kbPulse = 1.0;
      state.interactions++;
      engine.audio.playCue('key_clack');
      state.subtitle = '咔哒咔哒——在蒙特利尔本地键盘输入命令，远程驱动三千公里外加州办公室里的 GPU 完成语音识别词级训练。';
    }
  });

  engine.registerInteractable(tapeShell, {
    id: 'montreal.receipt_tape',
    label: '查看木盘右格校勘回执单摘要',
    onActivate: () => {
      state.interactions++;
      engine.audio.playCue('paper_flip');
      const m = getMetrics();
      state.subtitle = `校勘回执单（自拟教学词串）：当前 ${m.sample.label}，左栏人工 ${m.manual.edits}/${m.manual.words}，右栏恒定机器最少编辑 ${m.machine.edits}/${m.machine.words}。`;
    }
  });

  if (refs.calendar) {
    engine.registerInteractable(refs.calendar, {
      id: 'montreal.calendar',
      label: '查看墙面 2011 年 10 月挂历时间锚点',
      onActivate: () => {
        state.interactions++;
        engine.audio.playCue('paper_flip');
        state.subtitle = '2011 年 10 月（p.68–69）：借助加州远端 GPU，语音服务词错率从约 23% 降至 21%，仅隔两周又降到 18%，成为工程界公认的分水岭。';
      }
    });
  }

  if (refs.bookshelf) {
    engine.registerInteractable(refs.bookshelf, {
      id: 'montreal.bookshelf',
      label: '查看右侧蒙特利尔实验室文献架',
      onActivate: () => {
        state.interactions++;
        engine.audio.playCue('book_thump');
        state.subtitle = '多伦多/蒙特利尔研究文献架（p.67–69）：Mohamed 前往 IBM、黑莓 RIM 婉拒，Google 率先购置 GPU 验证深度语音模型。';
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
