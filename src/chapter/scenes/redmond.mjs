// app/src/chapter/scenes/redmond.mjs — Scene 2: Microsoft Building 99 (Corporate Grey Desk + Blinds + GPU Rack)
import {
  createLightRig,
  createRoleMaterial,
  createSemanticShell,
  createWorldTextTexture,
  createArchivalFigure
} from '../../../vendor/book-style-kit/index.mjs';
import { schedule } from '../../sim/gates.mjs';
import { samples, train } from '../../sim/acoustics.mjs';
import { buildRoomShell } from './room-shell.mjs';
import {
  buildMechanicalKeyboard,
  buildGpuRack,
  buildSlottedLever,
  buildToggleSwitch,
  buildAngledCardStand,
  buildReceiptClipboard,
  createTimelineRulerTexture
} from '../props.mjs';

export function buildRedmondScene(engine) {
  const { THREE } = engine;
  const era = 'D';
  const root = createSemanticShell(THREE, 'scene.redmond', { era });
  createLightRig(THREE, root, 'lab_machine_room', era);
  // Corporate grey laminate desk + Microsoft office blinds & partition wall (breaks orange wood repetition!)
  const { group: room, deskY } = buildRoomShell(THREE, {
    era,
    architecture: 'microsoft_office',
    wallRole: 'wall.plaster',
    floorRole: 'floor.linoleum',
    deskRole: 'plastic.silver',
    deskHeight: 1.02,
    hasLamp: false
  });
  root.add(room);

  const state = {
    subphase: '2009_standing',
    matlabChecked: false,
    lanes: 1,
    leverTarget: -0.34,
    leftRun: null,
    rightRun: null,
    backpropNoisy: false,
    backpropEpochs: 0,
    backpropLoss: null,
    nodPulse: 0,
    kbPulse: 0,
    penPulse: 0,
    rackPulse: 0,
    leftClipPulse: 0,
    rightClipPulse: 0,
    interactions: 0,
    subtitle: '2009 年 11 月 · 雷德蒙德 99 号楼（邓力视角）：可点按站立桌旁的来访研究者、共用键盘与草稿本，或点击“MATLAB 原型”对照卡。'
  };

  // --- Subphase 1: 2009 Standing Desk & Shared Mechanical Keyboard ---
  const phase2009 = new THREE.Group();
  root.add(phase2009);

  // Standing visiting researcher elevated cleanly higher than seated figures with natural standing desk posture!
  const standFig = createArchivalFigure(THREE, {
    id: 's2.visiting_figure',
    era: 'C',
    skinIndex: 0,
    hairIndex: 3,
    clothesRole: 'fabric.casual',
    glasses: true,
    expression: 'slight_smile',
    posture: 'stand_desk',
    hairStyle: 'swept'
  });
  standFig.position.set(-0.34, 0.08, -0.78);
  standFig.rotation.y = 0.22;
  phase2009.add(standFig);

  const kbShell = buildMechanicalKeyboard(THREE, 'C', { withMouse: true });
  kbShell.position.set(-0.24, deskY, 0.14);
  phase2009.add(kbShell);

  // Subtle grounded research notepad & silver pen grouped for tactile interaction
  const leftPadGroup = new THREE.Group();
  const notePad = new THREE.Mesh(
    new THREE.BoxGeometry(0.16, 0.010, 0.21),
    createRoleMaterial(THREE, 'paper.notebook.linen', 'C')
  );
  notePad.position.set(-0.68, deskY + 0.005, 0.22);
  notePad.rotation.y = 0.12;
  notePad.castShadow = true;
  notePad.receiveShadow = true;
  leftPadGroup.add(notePad);
  const notePen = new THREE.Mesh(
    new THREE.CylinderGeometry(0.0042, 0.0038, 0.135, 10),
    createRoleMaterial(THREE, 'metal.painted_steel.rack_accent', 'C')
  );
  notePen.rotation.z = Math.PI / 2;
  notePen.rotation.y = -0.35;
  notePen.position.set(-0.67, deskY + 0.014, 0.24);
  notePen.castShadow = true;
  leftPadGroup.add(notePen);
  phase2009.add(leftPadGroup);

  // Steeper 29-deg angled high-contrast matte record card (zero perspective squash!)
  const matlabTex = createWorldTextTexture(THREE, [
    '2009 · 站立桌原型记录',
    '约 10 页 MATLAB 原型：能工作',
    '对比领先系统：尚未超越',
    '2010 年 Mohamed/Dahl 分阶段访问'
  ], { typeRole: 'type.typewriter', era: 'C', width: 520, height: 280, bg: '#EFEBE0', fg: '#0E0B09', fontSize: 30, padding: 20 });
  const matlabShell = buildAngledCardStand(THREE, {
    id: 's2.matlab_card', era: 'C', width: 0.45, depth: 0.25, tilt: 0.50,
    cardMat: createRoleMaterial(THREE, 'paper.card.matte', 'C', { map: matlabTex }),
    baseRole: 'metal.painted_steel'
  });
  matlabShell.position.set(0.32, deskY, -0.06);
  phase2009.add(matlabShell);

  const yearTex = createWorldTextTexture(THREE, [
    '2010 年夏 · 切换至 Dahl 机柜 →',
    '（点击切换至 Dahl 视角）'
  ], { typeRole: 'type.body_print', era: 'D', width: 420, height: 135, bg: '#E3D7BC', fg: '#0E0B09', accent: '#1C3C61', fontSize: 29, padding: 16 });
  const yearCardShell = buildAngledCardStand(THREE, {
    id: 's2.year_card_2010', era: 'D', width: 0.38, depth: 0.135, tilt: 0.42,
    cardMat: createRoleMaterial(THREE, 'paper.card.envelope', 'D', { map: yearTex }),
    baseRole: 'metal.painted_steel'
  });
  yearCardShell.position.set(0.36, deskY, 0.22);
  yearCardShell.visible = false;
  phase2009.add(yearCardShell);

  // --- Subphase 2: 2010 Dahl GPU Rack with Era-D Brushed-Steel Lever & Switch ---
  const phase2010 = new THREE.Group();
  phase2010.visible = false;
  root.add(phase2010);

  const rackShell = buildGpuRack(THREE, era);
  rackShell.position.set(-0.08, deskY, -0.24);
  phase2010.add(rackShell);

  const feedLeverShell = buildSlottedLever(THREE, { id: 's2.feed_lever', era, handleRole: 'metal.chrome', label: '送入批次' });
  feedLeverShell.position.set(-0.62, deskY, 0.14);
  phase2010.add(feedLeverShell);

  const switchShell = buildToggleSwitch(THREE, { id: 's2.channel_switch', era, labelTop: '1x 单路', labelBottom: '4x 并行', housingRole: 'metal.brushed.machined' });
  switchShell.position.set(-0.37, deskY, 0.14);
  phase2010.add(switchShell);

  // Real grounded brushed-steel clipboards with bulldog clips (matches '左夹 / 右夹' diegetically!)
  const leftMat = createRoleMaterial(THREE, 'paper.card.matte', era, { noProcedural: true });
  const leftClip = buildReceiptClipboard(THREE, { id: 's2.receipt_left', era, paperMat: leftMat, scale: 0.88 });
  leftClip.position.set(-0.14, deskY, 0.08);
  leftClip.rotation.y = 0.05;
  phase2010.add(leftClip);

  const rightMat = createRoleMaterial(THREE, 'paper.card.matte', era, { noProcedural: true });
  const rightClip = buildReceiptClipboard(THREE, { id: 's2.receipt_right', era, paperMat: rightMat, scale: 0.88 });
  rightClip.position.set(0.12, deskY, 0.08);
  rightClip.rotation.y = -0.05;
  phase2010.add(rightClip);

  // Etched brushed-aluminum ruler bar cleanly separated from right-hand card stack!
  const rulerShell = createSemanticShell(THREE, 's2.window_ruler', { era });
  const rulerTex = createTimelineRulerTexture(THREE, era);
  const rulerMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.005, 0.072),
    createRoleMaterial(THREE, 'paper.card.matte', era, { map: rulerTex })
  );
  rulerMesh.position.set(-0.01, deskY + 0.015, 0.305);
  rulerMesh.rotation.x = 0.28;
  rulerShell.add(rulerMesh);
  phase2010.add(rulerShell);

  // Steeper stepped right-hand reference cards shifted cleanly inward (x = 0.53) with wide right-viewport & inter-card margins!
  const bpMat = createRoleMaterial(THREE, 'paper.card.matte', era, { noProcedural: true });
  const bpShell = buildAngledCardStand(THREE, {
    id: 's2.backprop_bench', era, width: 0.31, depth: 0.145, tilt: 0.72,
    cardMat: bpMat, baseRole: 'metal.painted_steel'
  });
  bpShell.position.set(0.52, deskY + 0.086, -0.32);
  phase2010.add(bpShell);

  const procTex = createWorldTextTexture(THREE, [
    '采购分歧侧页 (p.65–66)',
    'Acero：反对一万美元GPU',
    'Hinton：普通卡扛不住多日',
    'Lee 回忆：早来一年难获批'
  ], { typeRole: 'type.body_print', era, width: 480, height: 220, bg: '#EFEBE0', fg: '#0E0B09', fontSize: 31, padding: 16 });
  const procShell = buildAngledCardStand(THREE, {
    id: 's2.procurement_card', era, width: 0.31, depth: 0.145, tilt: 0.60,
    cardMat: createRoleMaterial(THREE, 'paper.card.matte', era, { map: procTex }),
    baseRole: 'metal.painted_steel'
  });
  procShell.position.set(0.53, deskY + 0.022, 0.02);
  phase2010.add(procShell);

  const nfTex = createWorldTextTexture(THREE, [
    '2010 秋 · 加州来信档案袋',
    'Will Neveitt → Hinton (蒙特利尔)'
  ], { typeRole: 'type.body_print', era, width: 480, height: 150, bg: '#E3D7BC', fg: '#0E0B09', accent: '#6E1E17', fontSize: 30, padding: 16 });
  const nextFolderShell = buildAngledCardStand(THREE, {
    id: 's2.next_folder_ca', era, width: 0.31, depth: 0.125, tilt: 0.44,
    cardMat: createRoleMaterial(THREE, 'paper.card.envelope', era, { map: nfTex }),
    baseRole: 'metal.painted_steel'
  });
  nextFolderShell.position.set(0.53, deskY, 0.28);
  nextFolderShell.visible = false;
  phase2010.add(nextFolderShell);

  function countInWindow(run, windowT = 9) {
    return run.assignments.filter(a => a.end <= windowT).length;
  }

  function refreshReceipts() {
    const drawSlip = (run, title) => {
      const lines = run ? [
        title,
        `通道：${run.lanes === 1 ? '单路 (1x)' : '多路并行 (4x)'}`,
        `总耗时：${run.total} 单位`,
        `时间窗内：${countInWindow(run, 9)} / 8 条`,
        '识别正确率：不变'
      ] : [title, '等待拉动投料推杆', '8 条同批号任务就绪'];
      return createWorldTextTexture(THREE, lines, {
        typeRole: 'type.typewriter', era, width: 400, height: 340, bg: '#EFEBE0', fg: '#14110E', accent: '#1C3C61', fontSize: 30, padding: 20
      });
    };
    leftMat.map = drawSlip(state.leftRun, '左夹 · 首轮回条');
    leftMat.needsUpdate = true;
    rightMat.map = drawSlip(state.rightRun, '右夹 · 次轮回条');
    rightMat.needsUpdate = true;

    const bpTex = createWorldTextTexture(THREE, [
      '可选 · 2-3-1 训练示意台',
      `训练轮数：${state.backpropEpochs} 轮`,
      state.backpropLoss !== null ? `测试损失：${state.backpropLoss.toFixed(4)}` : '点击运行真实反向传播',
      '非“声学模型+HMM”完整系统'
    ], { typeRole: 'type.typewriter', era, width: 460, height: 220, bg: '#EFEBE0', fg: '#0E0B09', accent: '#1C3C61', fontSize: 30, padding: 16 });
    bpMat.map = bpTex;
    bpMat.needsUpdate = true;
  }

  engine.registerInteractable(matlabShell, {
    id: 'redmond.check_matlab',
    label: '翻看 2009 站立桌 MATLAB 原型对照卡',
    onActivate: () => {
      state.matlabChecked = true;
      yearCardShell.visible = true;
      engine.audio.playCue('paper_flip');
      engine.emit('redmond.matlab_checked', {});
      state.subtitle = '约 10 页 MATLAB 原型已能工作，但尚未超越领先系统。点击右侧亮起的“2010 年夏 · 年份卡”切至 Dahl 的 GPU 机柜。';
    }
  });

  engine.registerInteractable(yearCardShell, {
    id: 'redmond.enter_2010',
    label: '点击 2010 年夏年份卡，切至 Dahl GPU 机柜',
    onActivate: () => {
      if (!state.matlabChecked) return;
      state.subphase = '2010_gpu';
      phase2009.visible = false;
      phase2010.visible = true;
      engine.audio.playCue('slide_click');
      engine.emit('redmond.switched_to_dahl', {});
      state.subtitle = '2010 年夏 · 雷德蒙德机柜（Dahl 第一人称视角）：先拉动左侧金属投料推杆，用单路通道送入 8 条同批号任务条。';
      refreshReceipts();
    }
  });

  engine.registerInteractable(feedLeverShell, {
    id: 'redmond.pull_feed',
    label: '拉动实体投料推杆（将 8 条同批号任务送入当前通道）',
    onActivate: () => {
      if (state.subphase !== '2010_gpu') return;
      state.leverTarget = state.leverTarget < 0 ? 0.36 : -0.34;
      const res = { lanes: state.lanes, ...schedule(state.lanes) };
      engine.audio.playCue('lever_clack');
      if (!state.leftRun) {
        state.leftRun = res;
        engine.emit('redmond.single_run_done', { lanes: res.lanes, total: res.total, inWindow: countInWindow(res, 9) });
        state.subtitle = `首轮完成（${res.lanes} 通道）：时间窗内完成 ${countInWindow(res, 9)}/8 条，总用时 ${res.total}。现在扳动并行拨杆切至多路并行，再拉推杆对比。`;
      } else {
        state.rightRun = res;
        if (state.rightRun.lanes !== state.leftRun.lanes) {
          nextFolderShell.visible = true;
          engine.emit('redmond.parallel_compared', { left: state.leftRun.total, right: state.rightRun.total });
          state.subtitle = `对比完成！左夹（${state.leftRun.lanes} 路）时间窗完成 ${countInWindow(state.leftRun, 9)}/8，右夹（${res.lanes} 路）完成 ${countInWindow(res, 9)}/8（识别正确率不变）。点击右侧加州来信档案袋进入蒙特利尔。`;
        } else {
          engine.emit('redmond.same_channel_rerun', { lanes: res.lanes });
          state.subtitle = `通道未变（仍为 ${res.lanes} 路），左右两张回条在时间窗内产出完全相同。请扳动并行拨杆切换并行度后再试。`;
        }
      }
      refreshReceipts();
    }
  });

  engine.registerInteractable(switchShell, {
    id: 'redmond.toggle_lanes',
    label: '扳动通道拨杆（切换单路 1x / 多路并行 4x）',
    onActivate: () => {
      if (state.subphase !== '2010_gpu') return;
      state.lanes = state.lanes === 1 ? 4 : 1;
      switchShell.userData.setAlt(state.lanes === 4);
      engine.audio.playCue('lever_clack');
      state.subtitle = `通道拨杆已切至：${state.lanes === 4 ? '多路并行 (4x)' : '单路 (1x)'}。拉动左侧投料推杆重送同一批 8 条任务。`;
    }
  });

  engine.registerInteractable(bpShell, {
    id: 'redmond.train_backprop',
    label: '可选：运行 2-3-1 原型训练示意台（真实反向传播）',
    onActivate: () => {
      if (state.subphase !== '2010_gpu') return;
      state.backpropEpochs = state.backpropEpochs === 0 ? 12 : state.backpropEpochs + 12;
      const tr = samples(state.backpropNoisy, false);
      const te = samples(state.backpropNoisy, true);
      const pred = train(tr, state.backpropEpochs);
      const loss = te.reduce((s, { x, label }) => {
        const p = Math.max(1e-6, Math.min(1 - 1e-6, pred(x)));
        return s - (label * Math.log(p) + (1 - label) * Math.log(1 - p));
      }, 0) / te.length;
      state.backpropLoss = loss;
      engine.audio.playCue('tile_snap');
      engine.emit('redmond.backprop_trained', { epochs: state.backpropEpochs, loss });
      state.subtitle = `2-3-1 合成网络已真实训练 ${state.backpropEpochs} 轮，独立测试损失降至 ${loss.toFixed(4)}（仅演示反向传播更新，不代表声学模型+HMM 完整系统）。`;
      refreshReceipts();
    }
  });

  engine.registerInteractable(procShell, {
    id: 'redmond.read_procurement',
    label: '可选：翻看 GPU 投入分歧与 Peter Lee 预算回忆侧页',
    onActivate: () => {
      if (state.subphase !== '2010_gpu') return;
      engine.audio.playCue('paper_flip');
      state.subtitle = '采购侧页（p.65–66）：Alex Acero 反对购买约一万美元 GPU，Hinton 坚持专用卡才扛得住多日训练；Peter Lee 事后回忆若早来一年项目或难获批（数据规模由 3h 增至 12h）。';
    }
  });

  engine.registerInteractable(nextFolderShell, {
    id: 'redmond.next_montreal',
    label: '打开 Will Neveitt 致 Hinton 加州来信档案袋，进入蒙特利尔工位',
    onActivate: () => {
      if (!nextFolderShell.visible) return;
      engine.switchScene('montreal');
    }
  });

  // Rich tactile prop interactions for 2009 standing desk & 2010 GPU rack!
  engine.registerInteractable(standFig, {
    id: 'redmond.visiting_figure',
    label: '向站立桌旁的来访研究者致意（2009 年 11 月背景）',
    onActivate: () => {
      if (state.subphase !== '2009_standing') return;
      state.nodPulse = 1.0;
      state.interactions++;
      engine.audio.playCue('paper_flip');
      state.subtitle = '雷德蒙德 99 号楼站立桌（2009 年 11 月，p.63）：因背部旧伤不宜久坐，邓力特意提前备好站立式办公桌，方便来访的 Hinton 并肩讨论并编写原型。';
    }
  });

  engine.registerInteractable(kbShell, {
    id: 'redmond.keyboard',
    label: '试敲共用机械键盘与鼠标',
    onActivate: () => {
      if (state.subphase !== '2009_standing') return;
      state.kbPulse = 1.0;
      state.interactions++;
      engine.audio.playCue('key_clack');
      engine.emit('redmond.keyboard_typed', {});
      state.subtitle = '咔哒咔哒——共用机械键盘（p.63）：两人轮流敲入并调试约 10 页 MATLAB 原型代码，证明思路可行，但距离超越领先语音系统还差算力与规模。';
    }
  });

  engine.registerInteractable(leftPadGroup, {
    id: 'redmond.left_notepad',
    label: '翻看站立桌左侧草稿本与钢笔',
    onActivate: () => {
      if (state.subphase !== '2009_standing') return;
      state.penPulse = 1.0;
      state.interactions++;
      engine.audio.playCue('pen_tap');
      state.subtitle = '站立桌访问备忘（p.64）：记有 2010 年 Mohamed 与 Dahl 接力赴雷德蒙德访问的排期，为后续 GPU 大规模实验铺路。';
    }
  });

  engine.registerInteractable(rackShell, {
    id: 'redmond.gpu_rack',
    label: '巡检 2010 GPU 训练机柜负载与指示灯',
    onActivate: () => {
      if (state.subphase !== '2010_gpu') return;
      state.rackPulse = 1.0;
      state.interactions++;
      engine.audio.playCue('rack_hum');
      engine.emit('redmond.rack_inspected', { lanes: state.lanes });
      state.subtitle = '专用 GPU 训练机柜（2010 年夏，p.65–66）：相比消费级显卡，专用卡能连续数日稳定跑完深层语音训练，训练语料也由 3 小时增至 12 小时。';
    }
  });

  engine.registerInteractable(leftClip, {
    id: 'redmond.receipt_left',
    label: '轻翻左夹首轮回条夹板',
    onActivate: () => {
      if (state.subphase !== '2010_gpu') return;
      state.leftClipPulse = 1.0;
      state.interactions++;
      engine.audio.playCue('paper_flip');
      state.subtitle = state.leftRun
        ? `左夹首轮记录：${state.leftRun.lanes} 路通道，总耗时 ${state.leftRun.total} 单位，截止线 t=9 内完成 ${countInWindow(state.leftRun, 9)}/8 条（准确率不变）。`
        : '左夹尚未夹入回条：请先拉动最左侧“送入批次”实体推杆。';
    }
  });

  engine.registerInteractable(rightClip, {
    id: 'redmond.receipt_right',
    label: '轻翻右夹次轮对照夹板',
    onActivate: () => {
      if (state.subphase !== '2010_gpu') return;
      state.rightClipPulse = 1.0;
      state.interactions++;
      engine.audio.playCue('paper_flip');
      state.subtitle = state.rightRun
        ? `右夹对照记录：${state.rightRun.lanes} 路通道，总耗时 ${state.rightRun.total} 单位，截止线 t=9 内完成 ${countInWindow(state.rightRun, 9)}/8 条。`
        : '右夹等待第二轮对比：扳动通道拨杆切换并行度后，再拉一次推杆即可并列比较。';
    }
  });

  engine.registerInteractable(rulerShell, {
    id: 'redmond.ruler',
    label: '核对多日训练时间窗刻线尺（t = 9）',
    onActivate: () => {
      if (state.subphase !== '2010_gpu') return;
      state.interactions++;
      engine.audio.playCue('tile_snap');
      state.subtitle = '多日训练时间窗刻线（t = 9）：同一批 8 条任务在单路下耗时 18（仅 3/8 达标），切至 4 路并行后耗时 6（8/8 全部按时完成）。';
    }
  });

  refreshReceipts();

  return {
    id: 'redmond',
    era,
    title: '2009–2010 · 雷德蒙德 99 号楼 · 站立桌与 GPU 机柜',
    role: '邓力 → Dahl',
    root,
    enter({ immediate = false } = {}) {
      engine.director.applyBeatShot('work', { fov_deg: 42, pitch_deg: -14, distance_m: 1.70, roll_deg: 0 }, {
        pos: [0.02, 1.50, 1.44],
        lookAt: [0.02, deskY + 0.15, -0.06],
        immediate
      });
    },
    getHud() {
      return {
        sceneTitle: state.subphase === '2009_standing' ? '2009 年 11 月 · 雷德蒙德 99 号楼 · 站立桌交接' : '2010 年夏 · 雷德蒙德 99 号楼 · Dahl GPU 机柜',
        role: state.subphase === '2009_standing' ? '视角：邓力（站立桌与共用键盘）' : '视角：Dahl（GPU 批量训练排程）',
        subtitle: state.subtitle,
        l1: '并行队列采用离散 8 任务真实排程（单路总耗时 18 vs 4 路总耗时 6；时间窗 ≤9 内 3/8 vs 8/8）；侧台为真实 2-3-1 反向传播演示。',
        l2: '出处：《Genius Makers》（Cade Metz，Dutton，2021）第 63–66、69 页。多通道队列是 GPU 并行吞吐的教学类比；2-3-1 合成网络不代表微软/Google“深层网络声学模型 + HMM”完整系统。'
      };
    },
    getState: () => ({ ...state }),
    update(dt) {
      const p = feedLeverShell.userData.pivot;
      if (p) p.rotation.x += (state.leverTarget - p.rotation.x) * Math.min(1, dt * 8);
      if (state.nodPulse > 0) {
        state.nodPulse = Math.max(0, state.nodPulse - dt * 2.4);
        const nod = engine.reducedMotion ? 0 : Math.sin(state.nodPulse * Math.PI);
        if (standFig.userData.headGroup) standFig.userData.headGroup.rotation.x = 0.04 + nod * 0.15;
      }
      if (state.kbPulse > 0) {
        state.kbPulse = Math.max(0, state.kbPulse - dt * 4.5);
        const dip = engine.reducedMotion ? 0 : Math.sin(state.kbPulse * Math.PI * 2) * 0.002;
        if (kbShell.userData.keysInst) kbShell.userData.keysInst.position.y = dip;
      }
      if (state.penPulse > 0) {
        state.penPulse = Math.max(0, state.penPulse - dt * 3.0);
        const shift = engine.reducedMotion ? 0 : Math.sin(state.penPulse * Math.PI);
        notePen.rotation.y = -0.35 + shift * 0.18;
      }
      if (state.rackPulse > 0 && rackShell.userData.leds) {
        state.rackPulse = Math.max(0, state.rackPulse - dt * 1.4);
        const leds = rackShell.userData.leds;
        const wave = (1 - state.rackPulse) * leds.length;
        leds.forEach((led, idx) => {
          const dist = Math.abs(idx - wave);
          led.material.emissiveIntensity = state.rackPulse > 0.02 ? (dist < 1.2 ? 1.85 : 0.45) : 0.62;
        });
      }
      if (state.leftClipPulse > 0 && leftClip.userData.boardGroup) {
        state.leftClipPulse = Math.max(0, state.leftClipPulse - dt * 3.2);
        leftClip.userData.boardGroup.rotation.x = -0.18 + (engine.reducedMotion ? 0 : Math.sin(state.leftClipPulse * Math.PI) * 0.09);
      }
      if (state.rightClipPulse > 0 && rightClip.userData.boardGroup) {
        state.rightClipPulse = Math.max(0, state.rightClipPulse - dt * 3.2);
        rightClip.userData.boardGroup.rotation.x = -0.18 + (engine.reducedMotion ? 0 : Math.sin(state.rightClipPulse * Math.PI) * 0.09);
      }
    }
  };
}
