// app/src/chapter/scenes/redmond.mjs — Act III: 4-Shot Redmond Journey (3A Hinton+Deng Co-Typing -> 3B Budget Thermal Sim -> 3C Full-Scale GPU Rack -> 3D California Printer-Corner GPU!)
import {
  createLightRig,
  createRoleMaterial,
  createSemanticShell,
  createWorldTextTexture
} from '../../../vendor/book-style-kit/index.mjs';
import { schedule } from '../../sim/gates.mjs';
import { samples, train } from '../../sim/acoustics.mjs';
import { buildRoomShell } from './room-shell.mjs';
import {
  buildMechanicalKeyboard,
  buildDesktopMouse,
  buildLcdMonitor,
  buildGpuRack,
  buildBatchConsole,
  buildToggleSwitch,
  buildAngledCardStand,
  buildReceiptClipboard,
  buildCaliforniaPrinterAndGpu,
  buildHintonFigure,
  buildGpuCardSample,
  buildLabBadgeProp,
  buildConferencePreprintProp,
  buildModelTransferDrive,
  buildEmergencyFanButton,
  createTimelineRulerTexture,
  createMatlabIdeTexture,
  createBldg99LoginTexture,
  createThermalTelemetryTexture
} from '../props.mjs';

export function buildRedmondScene(engine) {
  const { THREE } = engine;
  const era = 'D';
  const root = createSemanticShell(THREE, 'scene.redmond', { era });
  createLightRig(THREE, root, 'lab_machine_room', era);

  const { group: room, deskY } = buildRoomShell(THREE, {
    era,
    architecture: 'microsoft_office',
    wallRole: 'wall.plaster',
    floorRole: 'floor.linoleum',
    deskRole: 'plastic.silver',
    deskHeight: 1.02,
    deskDepth: 0.96,
    hasLamp: false
  });
  root.add(room);

  const state = {
    subphase: '2009_standing', // '2009_standing' | '2010_budget' | '2010_gpu' | '2011_printer'
    loginUnlocked: false,
    loginAttempts: 0,
    charChunk: 0,
    matlabChecked: false,
    keyBursts: 0,
    budgetOption: 'generic', // 'generic' (Acero) | 'dedicated' (Hinton)
    budgetTestedGeneric: false,
    budgetPassedDedicated: false,
    fanBoosted: false,
    fanSpinSpeed: 0,
    lanes: 1,
    leftRun: null,
    rightRun: null,
    run1x: null,
    run4x: null,
    backpropNoisy: false,
    backpropEpochs: 0,
    backpropLoss: null,
    printerConfigured: false,
    printerInspected: false,
    inspectShot: null,
    gpuSampleInspected: false,
    badgeInspected: false,
    preprintInspected: false,
    corridorDriveInspected: false,
    coTypePulse: 0,
    coTypeTurn: 0,
    typingActor: 'hinton', // 'hinton' | 'deng' | 'hinton_reply' | 'waiting' | 'done'
    dengTypingTimer: 0,
    hintonReplyTimer: 0,
    npcPendingReply: false,
    authorTag: '✎ Hinton 执笔中',
    thermalAnimProgress: 1,
    thermalAnimRunning: false,
    thermalAnimStep: 8,
    idleTypeTime: 0,
    typeTime: 0,
    kbPulse: 0,
    mousePulse: 0,
    thermalBtnPulse: 0,
    feedBtnPulse: 0,
    rackPulse: 0,
    interactions: 0,
    // p.63-64 mandatory L0: ~3-day train + Bldg 99 login password + Hinton MATLAB co-typing
    subtitle: '2009年11月99号楼。Hinton坐近三天火车赴约，先点键盘或屏幕帮他通过访客登录。'
  };

  // =========================================================================
  // SHOT 3A: 2009 Standing Desk + REAL 2009 LCD Monitor + Shared Keyboard
  // =========================================================================
  const phase2009 = new THREE.Group();
  root.add(phase2009);

  const standFig = buildHintonFigure(THREE, 'C', { outfit: 'sweater' });
  const standBaseY = -0.04;
  const hintonHeadBaseX = 0.08;
  // TRUE p.63-64 side-by-side standing desk: desk front edge z=+0.48 -> z=+0.66 gives clean clearance (zero clipping!)
  standFig.position.set(-0.44, standBaseY, 0.66);
  standFig.rotation.y = 2.46;
  if (standFig.userData.headGroup) {
    standFig.userData.headGroup.rotation.y = 0.11;
    standFig.userData.headGroup.rotation.x = hintonHeadBaseX;
  }
  phase2009.add(standFig);

  const MATLAB_SCRIPT = [
    { text: '% bldg99_speech.m — DBN Speech Prototype', author: 'hinton' },
    { text: 'W1 = init_rbm(mfcc_in, 512);', author: 'hinton' },
    { text: 'h1 = sigmoid(X * W1);', author: 'hinton' },
    { text: '% + Deng: splice 11-frame acoustic context', author: 'deng' },
    { text: 'frames = splice_window(ms_audio, 11);', author: 'deng' },
    { text: 'W2 = pretrain_dbn(h1, 512);  % Hinton', author: 'hinton' },
    { text: '% + Deng: hybrid HMM phone alignment', author: 'deng' },
    { text: 'phones = align_hmm_states(W2, frames);', author: 'deng' },
    { text: 'net = backprop_finetune(W1, W2, phones);', author: 'hinton' },
    { text: 'res = run_ms_speech_proto(net);  % OK', author: 'deng' }
  ];
  let matlabVisibleCount = 3;
  function getMatlabPages() {
    if (state.coTypeTurn === 0) return 2;
    if (state.coTypeTurn === 1) return 5;
    if (state.coTypeTurn === 2) return 8;
    return 9;
  }
  const matlabMon = buildLcdMonitor(THREE, 'C', createBldg99LoginTexture(THREE, {
    unlocked: false,
    attempts: 0
  }));
  function renderMatlabScreen() {
    let tex;
    if (!state.loginUnlocked) {
      tex = createBldg99LoginTexture(THREE, {
        unlocked: false,
        attempts: state.loginAttempts
      });
    } else {
      let visibleLines = MATLAB_SCRIPT.slice(0, matlabVisibleCount);
      if (state.charChunk === 1 && matlabVisibleCount < MATLAB_SCRIPT.length) {
        const nextLine = MATLAB_SCRIPT[matlabVisibleCount];
        const halfLen = Math.max(4, Math.ceil(nextLine.text.length * 0.5));
        visibleLines = [...visibleLines, { text: nextLine.text.slice(0, halfLen) + '_', author: nextLine.author }];
      }
      tex = createMatlabIdeTexture(THREE, {
        pages: getMatlabPages(),
        authorTag: state.authorTag,
        visibleLines,
        done: state.matlabChecked
      });
    }
    const prevTex = matlabMon.userData.screenMat.map;
    matlabMon.userData.screenMat.map = tex;
    matlabMon.userData.screenMat.emissiveMap = tex;
    matlabMon.userData.screenMat.needsUpdate = true;
    if (prevTex && prevTex !== tex && typeof prevTex.dispose === 'function') prevTex.dispose();
  }
  matlabMon.position.set(-0.02, deskY, -0.22);
  matlabMon.rotation.y = -0.06;
  phase2009.add(matlabMon);

  const kbShell = buildMechanicalKeyboard(THREE, 'C', { withMouse: false });
  kbShell.scale.setScalar(0.94);
  kbShell.position.set(-0.08, deskY, 0.32);
  kbShell.rotation.y = -0.22;
  phase2009.add(kbShell);

  const mouseShell = buildDesktopMouse(THREE, 'C');
  const mouseOffset = new THREE.Vector3(0.32, 0, 0.01)
    .multiplyScalar(0.94)
    .applyAxisAngle(new THREE.Vector3(0, 1, 0), kbShell.rotation.y);
  mouseShell.scale.setScalar(0.94);
  mouseShell.position.set(
    kbShell.position.x + mouseOffset.x,
    deskY,
    kbShell.position.z + mouseOffset.z
  );
  mouseShell.rotation.y = kbShell.rotation.y;
  phase2009.add(mouseShell);

  const gpuCardSample = buildGpuCardSample(THREE, 'D');
  gpuCardSample.position.set(0.42, deskY, 0.08);
  gpuCardSample.rotation.y = -0.28;
  gpuCardSample.visible = false;
  phase2009.add(gpuCardSample);

  // =========================================================================
  // SHOT 3B: 2010 GPU Budget & Thermal Simulation Bench (Mainline S11!)
  // =========================================================================
  const phaseBudget = new THREE.Group();
  phaseBudget.visible = false;
  root.add(phaseBudget);

  const hwSwitch = buildToggleSwitch(THREE, {
    id: 's2.budget_switch', era, labelTop: '廉价通用卡', labelBottom: '专用GPU卡+服务器', housingRole: 'metal.brushed.machined'
  });
  hwSwitch.position.set(-0.42, deskY, 0.12);
  phaseBudget.add(hwSwitch);

  const thermalBtn = buildBatchConsole(THREE, { id: 's2.thermal_run', era, label: '运行热载模拟' });
  thermalBtn.position.set(-0.14, deskY, 0.12);
  // Anchor slightly on the upper-right of the red button cap so right hand leaves 100% of '运行热载模拟' completely unobstructed!
  thermalBtn.userData.handAnchorLocal = new THREE.Vector3(0.034, 0.068, -0.034);
  phaseBudget.add(thermalBtn);

  const maxFanBtn = buildEmergencyFanButton(THREE, era);
  maxFanBtn.position.set(-0.14, deskY, 0.30);
  phaseBudget.add(maxFanBtn);

  const thermalScreen = buildLcdMonitor(THREE, era, createWorldTextTexture(THREE, ['THERMAL SIM', '待测硬件方案'], { typeRole: 'type.typewriter', era, width: 460, height: 310, bg: '#1D2225', fg: '#DCEAE0', fontSize: 26, padding: 28 }));
  thermalScreen.position.set(-0.18, deskY, -0.26);
  phaseBudget.add(thermalScreen);

  const budgetBriefMat = createRoleMaterial(THREE, 'paper.card.matte', era, { noProcedural: true });
  const budgetBriefCard = buildAngledCardStand(THREE, {
    id: 's2.lee_budget_card', era, width: 0.44, depth: 0.24, tilt: 0.38,
    cardMat: budgetBriefMat, baseRole: 'metal.painted_steel'
  });
  budgetBriefCard.position.set(0.42, deskY, -0.15);
  phaseBudget.add(budgetBriefCard);

  const dahlBadgeProp = buildLabBadgeProp(THREE, 'D');
  dahlBadgeProp.position.set(0.44, deskY, 0.24);
  dahlBadgeProp.rotation.y = -0.22;
  dahlBadgeProp.visible = false;
  phaseBudget.add(dahlBadgeProp);

  let lastBriefKey = null;
  function refreshBudgetDisplays() {
    const isDed = state.budgetOption === 'dedicated';
    const currentTested = isDed ? state.budgetPassedDedicated : state.budgetTestedGeneric;
    const monTex = createThermalTelemetryTexture(THREE, {
      option: state.budgetOption,
      tested: currentTested,
      fanBoosted: state.budgetOption === 'generic' && state.fanBoosted,
      progress: currentTested ? state.thermalAnimProgress : 0
    });
    const prevMonTex = thermalScreen.userData.screenMat.map;
    thermalScreen.userData.screenMat.map = monTex;
    thermalScreen.userData.screenMat.emissiveMap = monTex;
    thermalScreen.userData.screenMat.needsUpdate = true;
    if (prevMonTex && prevMonTex !== monTex && typeof prevMonTex.dispose === 'function') prevMonTex.dispose();

    // Peter Lee counterfactual retrospection ONLY revealed AFTER BOTH generic & dedicated tests finish!
    const bothBudgetTested = state.budgetTestedGeneric && state.budgetPassedDedicated;
    const briefKey = bothBudgetTested ? 'after' : 'before';
    if (briefKey !== lastBriefKey) {
      lastBriefKey = briefKey;
      const cardLines = bothBudgetTested
        ? ['事后回溯档案 · 微软研究院', '项目：Hinton/Mohamed/Dahl+GPU', '新院长 Peter Lee 事后回忆：', '若早一年到任，恐不会发生']
        : ['2010 · GPU 采购分歧备忘', '上司 Acero：买廉价通用游戏卡', 'Hinton：连跑数日可能烧毁', '需买约$10,000 GPU卡（服务器另计）'];
      const prevBriefTex = budgetBriefMat.map;
      const nextBriefTex = createWorldTextTexture(THREE, cardLines, {
        typeRole: 'type.typewriter', era, width: 480, height: 260, bg: '#EFEBE0', fg: '#0E0B09', accent: '#6E1E17', fontSize: 24, padding: 18
      });
      budgetBriefMat.map = nextBriefTex;
      budgetBriefMat.needsUpdate = true;
      if (prevBriefTex && prevBriefTex !== nextBriefTex && typeof prevBriefTex.dispose === 'function') prevBriefTex.dispose();
    }
  }
  refreshBudgetDisplays();

  // =========================================================================
  // SHOT 3C: Full-Scale 2010 Dahl GPU Workstation (UNOBSTRUCTED front + 2010 Console!)
  // =========================================================================
  const phase2010 = new THREE.Group();
  phase2010.visible = false;
  root.add(phase2010);

  const rackShell = buildGpuRack(THREE, era);
  rackShell.scale.setScalar(0.84);
  rackShell.position.set(-0.24, deskY, -0.24);
  phase2010.add(rackShell);

  const feedConsole = buildBatchConsole(THREE, { id: 's2.feed_lever', era, label: '送入训练批' });
  feedConsole.position.set(-0.46, deskY, 0.14);
  phase2010.add(feedConsole);

  const switchShell = buildToggleSwitch(THREE, {
    id: 's2.channel_switch', era, labelTop: '1x 单路', labelBottom: '4x 并行', housingRole: 'metal.brushed.machined'
  });
  switchShell.position.set(-0.25, deskY, 0.14);
  phase2010.add(switchShell);

  const leftMat = createRoleMaterial(THREE, 'paper.card.matte', era, { noProcedural: true });
  const leftClip = buildReceiptClipboard(THREE, { id: 's2.receipt_left', era, paperMat: leftMat, scale: 0.88 });
  leftClip.position.set(0.28, deskY, -0.16);
  leftClip.rotation.y = -0.16;
  phase2010.add(leftClip);

  const rightMat = createRoleMaterial(THREE, 'paper.card.matte', era, { noProcedural: true });
  const rightClip = buildReceiptClipboard(THREE, { id: 's2.receipt_right', era, paperMat: rightMat, scale: 0.88 });
  rightClip.position.set(0.51, deskY, -0.08);
  rightClip.rotation.y = -0.24;
  phase2010.add(rightClip);

  const rulerShell = createSemanticShell(THREE, 's2.window_ruler', { era });
  const rulerTex = createTimelineRulerTexture(THREE, era);
  const rulerSideMat = createRoleMaterial(THREE, 'paper.card.matte', era, { noProcedural: true });
  const rulerTopMat = createRoleMaterial(THREE, 'paper.card.matte', era, { map: rulerTex });
  const ruler = new THREE.Mesh(
    new THREE.BoxGeometry(0.36, 0.008, 0.096),
    [rulerSideMat, rulerSideMat, rulerTopMat, rulerSideMat, rulerSideMat, rulerSideMat]
  );
  ruler.position.set(0.08, deskY + 0.005, 0.16);
  ruler.receiveShadow = true;
  rulerShell.add(ruler);
  phase2010.add(rulerShell);

  const preprintProp = buildConferencePreprintProp(THREE, 'D');
  preprintProp.position.set(0.39, deskY, 0.19);
  preprintProp.rotation.y = -0.22;
  preprintProp.visible = false;
  phase2010.add(preprintProp);

  // =========================================================================
  // SHOT 3D: Enclosed Mountain View Corridor + Copier + Hidden Roaring GPU + Authentic Memo!
  // =========================================================================
  const phasePrinter = new THREE.Group();
  phasePrinter.visible = false;
  root.add(phasePrinter);

  const corrFloorMat = createRoleMaterial(THREE, 'floor.linoleum', era);
  const corrWallMat = createRoleMaterial(THREE, 'wall.plaster.study_cool', era);
  const corrTrimMat = createRoleMaterial(THREE, 'metal.painted_steel', era);
  const corrCeilMat = createRoleMaterial(THREE, 'wall.plaster', era, { noProcedural: true });

  const corrFloor = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.08, 5.2), corrFloorMat);
  corrFloor.position.set(0, -0.04, -0.2);
  corrFloor.receiveShadow = true;
  phasePrinter.add(corrFloor);
  // Subtle tiled linoleum seam grid on corridor floor (1 InstancedMesh = 1 draw call!)
  const tileSeamMat = createRoleMaterial(THREE, 'metal.painted_steel', era, { noProcedural: true });
  const seamXGeo = new THREE.BoxGeometry(6.2, 0.002, 0.008);
  const seamXInst = new THREE.InstancedMesh(seamXGeo, tileSeamMat, 6);
  const sDummy = new THREE.Object3D();
  for (let i = 0; i < 6; i++) {
    sDummy.position.set(0, 0.001, -1.35 + i * 0.60);
    sDummy.updateMatrix();
    seamXInst.setMatrixAt(i, sDummy.matrix);
  }
  seamXInst.instanceMatrix.needsUpdate = true;
  phasePrinter.add(seamXInst);

  const corrBackWall = new THREE.Mesh(new THREE.BoxGeometry(6.4, 2.9, 0.08), corrWallMat);
  corrBackWall.position.set(0, 1.45, -1.56);
  corrBackWall.receiveShadow = true;
  phasePrinter.add(corrBackWall);

  const corrLeftWall = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.9, 5.2), corrWallMat);
  corrLeftWall.position.set(-2.35, 1.45, -0.2);
  corrLeftWall.receiveShadow = true;
  phasePrinter.add(corrLeftWall);

  const corrRightWall = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.9, 5.2), corrWallMat);
  corrRightWall.position.set(2.45, 1.45, -0.2);
  corrRightWall.receiveShadow = true;
  phasePrinter.add(corrRightWall);

  const corrBaseboard = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.11, 0.03), corrTrimMat);
  corrBaseboard.position.set(0, 0.055, -1.51);
  phasePrinter.add(corrBaseboard);

  // Corridor door frame on far right to reinforce authentic office-hallway sense of place!
  const doorFrameTop = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.06, 0.05), corrTrimMat);
  doorFrameTop.position.set(1.62, 1.98, -1.50);
  phasePrinter.add(doorFrameTop);
  for (const dx of [1.18, 2.06]) {
    const jamb = new THREE.Mesh(new THREE.BoxGeometry(0.06, 2.0, 0.05), corrTrimMat);
    jamb.position.set(dx, 1.0, -1.50);
    phasePrinter.add(jamb);
  }
  const doorLeaf = new THREE.Mesh(new THREE.BoxGeometry(0.82, 1.94, 0.03), createRoleMaterial(THREE, 'wood.varnished.ash_cool', era));
  doorLeaf.position.set(1.62, 0.98, -1.51);
  phasePrinter.add(doorLeaf);

  const corrCeil = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.08, 5.2), corrCeilMat);
  corrCeil.position.set(0, 2.75, -0.2);
  phasePrinter.add(corrCeil);

  const corrPanel = new THREE.Mesh(
    new THREE.BoxGeometry(1.10, 0.02, 0.36),
    createRoleMaterial(THREE, 'light.indicator', era, { paletteIndex: 1, emissiveIntensity: 0.45 })
  );
  corrPanel.position.set(0.0, 2.68, -0.35);
  phasePrinter.add(corrPanel);

  // Subtle warm corridor pool + cool overhead fill for richer Archival modeling
  const corrFill = new THREE.PointLight('#EFECE4', 1.45, 6.8, 1.4);
  corrFill.position.set(0.55, 2.15, 0.95);
  phasePrinter.add(corrFill);
  const corrAccent = new THREE.PointLight('#E6D6B8', 0.55, 4.0, 1.6);
  corrAccent.position.set(-0.65, 1.35, 0.65);
  phasePrinter.add(corrAccent);

  const printerRig = buildCaliforniaPrinterAndGpu(THREE, era);
  printerRig.position.set(-0.08, 0, -0.35);
  phasePrinter.add(printerRig);

  // 2011 external transfer drive resting solidly on Copier #4 flat top pad (y = 0.864m!)
  const corridorDrive = buildModelTransferDrive(THREE, {
    id: 's2.corridor_drive',
    era,
    title: 'CA → MONTREAL',
    subtitle: '2011 · SPEECH'
  });
  corridorDrive.position.set(-0.54, 0.864, -0.14);
  corridorDrive.rotation.y = 0.22;
  phasePrinter.add(corridorDrive);

  function refreshCorridorDrive() {
    const led = corridorDrive.userData.statusLed;
    if (!led?.material) return;
    const hex = state.printerConfigured ? '#4E8C57' : '#F5A431';
    led.material.color.set(hex);
    led.material.emissive.set(hex);
    led.material.emissiveIntensity = state.printerConfigured ? 1.35 : 0.75;
  }
  refreshCorridorDrive();

  function countInWindow(run, cutoff = 9) {
    return run.assignments.filter(a => a.end <= cutoff).length;
  }

  function refreshReceipts() {
    const drawSlip = (run, title) => {
      const lines = run ? [
        title,
        `模式：${run.lanes === 1 ? '单路 (1x) 模拟' : '4x 并行 模拟'}`,
        `总耗时：${run.total} 单位`,
        `截止 t=9：${countInWindow(run, 9)} / 8 条`,
        '识别正确率：不变'
      ] : [title, '同批 8 条排程模拟', '状态：待运行'];
      return createWorldTextTexture(THREE, lines, {
        typeRole: 'type.typewriter', era, width: 400, height: 340, bg: '#EFEBE0', fg: '#14110E', accent: '#1C3C61', fontSize: 29, padding: 20
      });
    };
    const leftDisplay = state.run1x && state.run4x ? state.run1x : state.leftRun;
    const rightDisplay = state.run1x && state.run4x ? state.run4x : state.rightRun;
    const prevLeft = leftMat.map;
    const nextLeft = drawSlip(leftDisplay, '左夹 · 首轮回条');
    leftMat.map = nextLeft;
    leftMat.needsUpdate = true;
    if (prevLeft && prevLeft !== nextLeft && typeof prevLeft.dispose === 'function') prevLeft.dispose();
    const prevRight = rightMat.map;
    const nextRight = drawSlip(rightDisplay, '右夹 · 对照回条');
    rightMat.map = nextRight;
    rightMat.needsUpdate = true;
    if (prevRight && prevRight !== nextRight && typeof prevRight.dispose === 'function') prevRight.dispose();
    const nextRulerTex = createTimelineRulerTexture(THREE, era, {
      run1xTotal: state.run1x?.total ?? null,
      run4xTotal: state.run4x?.total ?? null
    });
    if (nextRulerTex) {
      const prevRulerTex = rulerTopMat.map;
      rulerTopMat.map = nextRulerTex;
      rulerTopMat.needsUpdate = true;
      if (prevRulerTex && prevRulerTex !== nextRulerTex && typeof prevRulerTex.dispose === 'function') prevRulerTex.dispose();
    }
  }

  function setSubphase(next) {
    state.subphase = next;
    state.inspectShot = null;
    state.gpuSampleInspected = false;
    state.badgeInspected = false;
    state.preprintInspected = false;
    state.corridorDriveInspected = false;
    if (gpuCardSample.userData.cardGroup) {
      gpuCardSample.userData.cardGroup.rotation.x = 0.06;
      gpuCardSample.userData.cardGroup.position.y = 0.011;
    }
    if (dahlBadgeProp.userData.badgeGroup) {
      dahlBadgeProp.userData.badgeGroup.rotation.x = 0.05;
      dahlBadgeProp.userData.badgeGroup.position.y = 0.007;
    }
    if (preprintProp.userData.boardingPass) {
      preprintProp.userData.boardingPass.position.x = 0.098;
    }
    const isPrinter = next === '2011_printer';
    engine.setSurfaceMode(isPrinter ? 'standing' : 'desk');
    engine.hands?.resetForScene();
    room.visible = !isPrinter;
    phase2009.visible = next === '2009_standing';
    phaseBudget.visible = next === '2010_budget';
    phase2010.visible = next === '2010_gpu';
    phasePrinter.visible = isPrinter;

    if (next === '2009_standing') {
      state.typingActor = state.matlabChecked ? 'done' : 'hinton';
      state.dengTypingTimer = 0;
      state.hintonReplyTimer = 0;
      state.npcPendingReply = false;
      if (!state.matlabChecked) {
        state.coTypeTurn = 0;
        state.authorTag = '✎ Hinton 执笔中';
        matlabVisibleCount = 3;
        renderMatlabScreen();
      }
      engine.setProtagonist('deng');
      engine.director.applyBeatShot('work', { fov_deg: 42, pitch_deg: -15, distance_m: 1.66, roll_deg: 0 }, {
        pos: [0.34, 1.56, 1.52], lookAt: [-0.22, deskY + 0.24, 0.04]
      });
    } else if (next === '2010_budget') {
      engine.setProtagonist('deng');
      engine.director.applyBeatShot('work', { fov_deg: 40, pitch_deg: -15, distance_m: 1.52, roll_deg: 0 }, {
        pos: [0.04, 1.44, 1.14], lookAt: [0.04, deskY + 0.10, -0.34]
      });
    } else if (next === '2010_gpu') {
      engine.setProtagonist('dahl');
      engine.director.applyBeatShot('work', { fov_deg: 41, pitch_deg: -14, distance_m: 1.54, roll_deg: 0 }, {
        pos: [0.02, 1.44, 1.12], lookAt: [0.02, deskY + 0.08, -0.36]
      });
    } else if (next === '2011_printer') {
      engine.setProtagonist('jaitly');
      // Angled corridor shot peeking around Copier #4 to reveal the roaring hidden GPU behind its right flank!
      engine.director.applyBeatShot('work', { fov_deg: 42, pitch_deg: -11, distance_m: 1.98, roll_deg: 0 }, {
        pos: [0.58, 1.16, 1.54], lookAt: [-0.02, 0.56, -0.36]
      });
    }
    refreshCue();
  }

  function refreshCue() {
    if (state.subphase === '2009_standing') {
      engine.setPrimaryCue(!state.matlabChecked ? kbShell : gpuCardSample);
    } else if (state.subphase === '2010_budget') {
      if (state.budgetTestedGeneric && state.budgetPassedDedicated) engine.setPrimaryCue(dahlBadgeProp);
      else if (!state.budgetTestedGeneric && state.budgetOption === 'generic') engine.setPrimaryCue(thermalBtn);
      else if (!state.budgetTestedGeneric && state.budgetOption === 'dedicated') engine.setPrimaryCue(state.budgetPassedDedicated ? hwSwitch : thermalBtn);
      else if (state.budgetOption === 'generic') engine.setPrimaryCue(hwSwitch);
      else engine.setPrimaryCue(thermalBtn);
    } else if (state.subphase === '2010_gpu') {
      if (!state.leftRun) engine.setPrimaryCue(feedConsole);
      else if (state.lanes === state.leftRun.lanes) engine.setPrimaryCue(switchShell);
      else if (!state.rightRun || state.rightRun.lanes === state.leftRun.lanes) engine.setPrimaryCue(feedConsole);
      else engine.setPrimaryCue(preprintProp);
    } else if (state.subphase === '2011_printer') {
      engine.setPrimaryCue(!state.printerConfigured ? printerRig : corridorDrive);
    }
  }

  let nextPhysicalKeystroke = false;
  function runMatlabPrototype(source = 'keyboard', { charByChar = false } = {}) {
    const immediate = Boolean(engine.captureMode || engine.reducedMotion);
    if (!immediate && state.typingActor === 'hinton_reply') {
      engine.hands?.resetForScene();
      return;
    }
    if (!immediate && state.typingActor === 'deng') {
      return;
    }

    if (!state.loginUnlocked) {
      state.loginUnlocked = true;
      state.loginAttempts++;
      state.keyBursts++;
      if (source === 'keyboard') {
        state.kbPulse = 1.0;
        engine.audio.playCue('key_clack');
      } else if (source === 'monitor' || source === 'mouse') {
        state.mousePulse = 1.0;
        engine.audio.playCue('mouse_click');
      }
      engine.emit('redmond.login_unlocked', { source, immediate: Boolean(engine.captureMode) });
      if (!engine.captureMode) {
        state.typingActor = 'hinton';
        state.authorTag = '✎ Hinton 执笔中';
        renderMatlabScreen();
        state.subtitle = '闯过99号楼繁琐登录密码！Hinton已开写MATLAB，连敲键盘插手合写。';
        refreshCue();
        return;
      }
    } else {
      state.keyBursts++;
      if (source === 'keyboard') {
        state.kbPulse = 1.0;
        engine.audio.playCue('key_clack');
      } else if (source === 'monitor' || source === 'mouse') {
        state.mousePulse = 1.0;
        engine.audio.playCue('mouse_click');
      }
    }

    state.coTypePulse = 1.0;
    if (state.coTypeTurn >= 3) {
      engine.hands?.resetForScene();
      return;
    }

    if (!immediate && charByChar && source === 'keyboard' && !state.matlabChecked) {
      if (state.charChunk === 0) {
        state.charChunk = 1;
        state.authorTag = '✎ Deng 键入代码中';
        renderMatlabScreen();
        return;
      }
    }
    state.charChunk = 0;

    state.coTypeTurn = Math.min(3, state.coTypeTurn + 1);
    if (state.coTypeTurn === 1) {
      if (immediate) {
        matlabVisibleCount = 6;
        state.typingActor = 'waiting';
        state.dengTypingTimer = 0;
        state.hintonReplyTimer = 0;
        state.npcPendingReply = false;
        state.authorTag = '✎ Hinton 已接力，轮到 Deng';
      } else {
        matlabVisibleCount = 5;
        state.typingActor = 'deng';
        state.dengTypingTimer = 0.86;
        state.hintonReplyTimer = 0;
        state.npcPendingReply = true;
        state.authorTag = '✎ Deng 插手敲代码中';
      }
      renderMatlabScreen();
      engine.emit('redmond.cotype_turn', { turn: 1 });
      state.subtitle = '我凑到键盘上补入语音帧窗代码，Hinton紧接写下预训练层（1/3）。再敲键盘继续合写。';
    } else if (state.coTypeTurn === 2) {
      if (immediate) {
        matlabVisibleCount = 9;
        state.typingActor = 'waiting';
        state.dengTypingTimer = 0;
        state.hintonReplyTimer = 0;
        state.npcPendingReply = false;
        state.authorTag = '✎ Hinton 已接力，轮到 Deng';
      } else {
        matlabVisibleCount = 8;
        state.typingActor = 'deng';
        state.dengTypingTimer = 0.86;
        state.hintonReplyTimer = 0;
        state.npcPendingReply = true;
        state.authorTag = '✎ Deng 插手敲代码中';
      }
      renderMatlabScreen();
      engine.emit('redmond.cotype_turn', { turn: 2 });
      state.subtitle = '我顺势补上音素对齐接口，Hinton接力补齐反向传播微调（2/3）。再敲键盘运行原型。';
    } else {
      matlabVisibleCount = 10;
      state.matlabChecked = true;
      state.dengTypingTimer = immediate ? 0 : 0.86;
      state.hintonReplyTimer = 0;
      state.npcPendingReply = false;
      state.typingActor = immediate ? 'done' : 'deng';
      state.authorTag = immediate ? '✓ 原型运行完成' : '✓ Deng 运行原型中';
      gpuCardSample.visible = true;
      renderMatlabScreen();
      if (immediate) engine.hands?.resetForScene();
      engine.emit('redmond.matlab_checked', { turn: 3 });
      state.subtitle = '共写9页MATLAB原型跑通，但未追平商软。点右侧专用GPU显卡样本审理硬件分歧。';
    }
    refreshCue();
  }

  // Shot 3A interactables
  engine.registerInteractable(kbShell, {
    id: 'redmond.keyboard',
    name: '站立桌共用键盘',
    label: '在 Hinton 敲代码时插手同敲并运行原型',
    gesture: 'type',
    onActivate: () => {
      if (state.subphase !== '2009_standing') return;
      runMatlabPrototype('keyboard', { charByChar: nextPhysicalKeystroke });
    }
  });
  engine.registerInteractable(mouseShell, {
    id: 'redmond.mouse',
    name: '站立桌鼠标',
    label: '点击运行 2009 MATLAB 原型',
    gesture: 'mouse_click',
    handSide: 'right',
    onActivate: () => {
      if (state.subphase !== '2009_standing') return;
      runMatlabPrototype('mouse');
    }
  });
  engine.registerInteractable(matlabMon, {
    id: 'redmond.check_matlab',
    name: '2009 MATLAB 原型显示器',
    label: '运行并查看至多 10 页原型结果',
    gesture: 'mouse_click',
    handSide: 'right',
    handTarget: mouseShell,
    onActivate: () => {
      if (state.subphase !== '2009_standing') return;
      runMatlabPrototype('monitor');
    }
  });
  engine.registerInteractable(standFig, {
    id: 'redmond.visiting_figure',
    name: '站立桌旁的 Geoffrey Hinton',
    label: '了解他坐火车赴约与 99 号楼登录经历',
    gesture: 'none',
    onActivate: () => {
      if (state.subphase !== '2009_standing') return;
      state.interactions++;
      engine.audio.playCue('paper_flip');
      state.subtitle = 'Hinton因背伤无法开车或搭飞机，坐近三天火车赴约，又闯过99号楼登录密码。';
    }
  });
  engine.registerInteractable(gpuCardSample, {
    id: 'redmond.enter_budget',
    name: '2010 专用 GPU 显卡样本',
    label: '审理上司 Acero 与 Hinton 的硬件分歧',
    gesture: 'pickup',
    onActivate: () => {
      if (!state.matlabChecked) return;
      if (!state.gpuSampleInspected) {
        state.gpuSampleInspected = true;
        state.inspectShot = 'gpu_card';
        engine.audio.playCue('slide_click');
        if (gpuCardSample.userData.cardGroup) {
          gpuCardSample.userData.cardGroup.rotation.x = 0.28;
          gpuCardSample.userData.cardGroup.position.y = 0.022;
        }
        engine.director.applyBeatShot('insert', { fov_deg: 36, pitch_deg: -45, distance_m: 0.72, roll_deg: 0 }, {
          pos: [0.42, 1.48, 0.56],
          lookAt: [0.42, deskY + 0.02, 0.06]
        });
        engine.hands?.resetForScene();
        state.subtitle = '2010年专用GPU样本：双风扇独立散热。再点显卡审理采购分歧。';
        return;
      }
      engine.audio.playCue('slide_click');
      setSubphase('2010_budget');
      state.subtitle = '我邀来学生Mohamed与Dahl访美，上司Acero反对买专用GPU。按红键测廉价卡。';
    }
  });

  // Shot 3B interactables (Budget & Thermal Stress Simulation!)
  engine.registerInteractable(hwSwitch, {
    id: 'redmond.toggle_budget_hw',
    name: '硬件方案切换拨杆',
    label: '切换廉价通用卡与约一万美元专用 GPU 卡',
    onActivate: () => {
      if (state.subphase !== '2010_budget') return;
      state.budgetOption = state.budgetOption === 'generic' ? 'dedicated' : 'generic';
      if (state.budgetOption === 'dedicated') {
        state.fanBoosted = false;
        maxFanBtn.userData.setBoosted?.(false, false);
      }
      state.thermalAnimProgress = 1;
      state.thermalAnimRunning = false;
      state.thermalAnimStep = 8;
      hwSwitch.userData.setAlt(state.budgetOption === 'dedicated');
      engine.audio.playCue('lever_clack');
      refreshBudgetDisplays();
      state.subtitle = state.budgetOption === 'dedicated'
        ? '已换装约一万美元专用GPU卡（服务器另计）。按红键运行负载模拟。'
        : '已切回上司Acero建议的廉价通用卡。按红键运行负载模拟。';
      refreshCue();
    }
  });
  engine.registerInteractable(thermalBtn, {
    id: 'redmond.test_thermal',
    name: '连续多日热载模拟按钮',
    label: '对当前硬件运行连续高负载模拟',
    gesture: 'press',
    handSide: 'right',
    onActivate: () => {
      if (state.subphase !== '2010_budget') return;
      state.thermalBtnPulse = 1.0;
      const immediate = Boolean(engine.captureMode || engine.reducedMotion);
      state.thermalAnimProgress = immediate ? 1 : 0.08;
      state.thermalAnimRunning = !immediate;
      state.thermalAnimStep = immediate ? 8 : 0;
      engine.audio.playCue('rack_hum');
      if (state.budgetOption === 'generic') {
        state.budgetTestedGeneric = true;
        engine.emit('redmond.budget_generic_failed', {});
        if (state.budgetPassedDedicated) dahlBadgeProp.visible = true;
        state.subtitle = state.budgetPassedDedicated
          ? '教学模拟对照完成；我听取风险判断拍板购入专用GPU，右侧留存事后档案。点右下Dahl访客工牌进入GPU工位。'
          : '模拟告警：通用卡连跑数日可能烧毁！可试全速散热或拨左杆换专用GPU。';
      } else {
        state.budgetPassedDedicated = true;
        engine.emit('redmond.budget_dedicated_passed', {});
        if (state.budgetTestedGeneric) {
          dahlBadgeProp.visible = true;
          state.subtitle = '教学模拟稳跑；我听取风险判断拍板购入专用GPU，右侧留存事后档案。点右下Dahl访客工牌进入GPU工位。';
        } else {
          state.subtitle = '专用GPU模拟稳跑！请再切回廉价通用卡试测对比其过热风险。';
        }
      }
      refreshBudgetDisplays();
      refreshCue();
    }
  });
  engine.registerInteractable(maxFanBtn, {
    id: 'redmond.boost_fan',
    name: '全速应急散热按钮（MAX FAN）',
    label: '将散热风扇拉满 100%，测试能否压住通用卡温升',
    gesture: 'press',
    handSide: 'right',
    onActivate: () => {
      if (state.subphase !== '2010_budget') return;
      if (state.budgetOption !== 'generic' || !state.budgetTestedGeneric) {
        engine.hands?.resetForScene();
        state.subtitle = '请先切至廉价通用卡并运行热载模拟，温升告警时再试全速散热。';
        return;
      }
      state.fanBoosted = true;
      state.fanSpinSpeed = 28;
      maxFanBtn.userData.setBoosted?.(true, true);
      engine.audio.playCue('rack_hum');
      engine.emit('redmond.fan_boosted', {});
      refreshBudgetDisplays();
      state.subtitle = '风扇已拉满100%！温度略降后仍冲破90°C烧毁线。拨左杆换专用GPU卡再测。';
      refreshCue();
    }
  });
  engine.registerInteractable(dahlBadgeProp, {
    id: 'redmond.enter_2010',
    name: '99 号楼访客工牌（George Dahl）',
    label: '切至 2010 夏 GPU 并行训练工位',
    gesture: 'pickup',
    onActivate: () => {
      if (state.subphase !== '2010_budget' || !state.budgetTestedGeneric || !state.budgetPassedDedicated) return;
      if (!state.badgeInspected) {
        state.badgeInspected = true;
        state.inspectShot = 'dahl_badge';
        engine.audio.playCue('paper_flip');
        if (dahlBadgeProp.userData.badgeGroup) {
          dahlBadgeProp.userData.badgeGroup.rotation.x = 0.26;
          dahlBadgeProp.userData.badgeGroup.position.y = 0.018;
        }
        engine.director.applyBeatShot('insert', { fov_deg: 36, pitch_deg: -45, distance_m: 0.65, roll_deg: 0 }, {
          pos: [0.44, 1.44, 0.64],
          lookAt: [0.44, deskY + 0.02, 0.22]
        });
        engine.hands?.resetForScene();
        state.subtitle = '99号楼访客工牌：多伦多博士生George Dahl到任。再点工牌入GPU工位。';
        return;
      }
      engine.audio.playCue('slide_click');
      engine.emit('redmond.switched_to_dahl', {});
      setSubphase('2010_gpu');
      state.subtitle = '2010年夏，我（Dahl）接手专用GPU训练Bing语音。按红键送入首轮任务。';
      refreshReceipts();
    }
  });

  // Shot 3C interactables (Full-Scale GPU Workstation + 2010 Console)
  engine.registerInteractable(feedConsole, {
    id: 'redmond.pull_feed',
    name: '2010 批量训练送入控制台',
    label: '按当前通道运行 8 条排程模拟任务',
    onActivate: () => {
      if (state.subphase !== '2010_gpu') return;
      state.feedBtnPulse = 1.0;
      state.rackPulse = 1.0;
      const res = { lanes: state.lanes, ...schedule(state.lanes) };
      if (res.lanes === 1) state.run1x = res;
      else state.run4x = res;
      engine.audio.playCue('switch_click');
      if (!state.leftRun) {
        state.leftRun = res;
        engine.emit('redmond.single_run_done', { lanes: res.lanes, total: res.total, inWindow: countInWindow(res, 9) });
        const modeTxt = res.lanes === 1 ? '单路' : '4x并行';
        state.subtitle = `${modeTxt}窗内完成${countInWindow(res, 9)}/8条（耗时${res.total}）。切拨杆对比另一通道。`;
      } else {
        state.rightRun = res;
        const hasBoth = Boolean(state.run1x && state.run4x);
        if (hasBoth) {
          preprintProp.visible = true;
          const fastInWin = countInWindow(state.run4x, 9);
          engine.emit('redmond.parallel_compared', { left: state.run1x.total, right: state.run4x.total });
          state.subtitle = `并行在窗内完成${fastInWin}/8条（耗时${state.run4x.total} vs ${state.run1x.total}）！我用约12小时Bing语音超越微软系统，点右下论文册与登机牌赴加州走廊。`;
        } else {
          engine.emit('redmond.same_channel_rerun', { lanes: res.lanes });
          state.subtitle = '通道未变，产出仍与左夹相同。拨动1x/4x切换后再按红键。';
        }
      }
      refreshReceipts();
      refreshCue();
    }
  });
  engine.registerInteractable(switchShell, {
    id: 'redmond.toggle_lanes',
    name: '1x / 4x 并行通道拨杆',
    label: '切换单路（1x）与多路并行（4x）',
    onActivate: () => {
      if (state.subphase !== '2010_gpu') return;
      state.lanes = state.lanes === 1 ? 4 : 1;
      switchShell.userData.setAlt(state.lanes === 4);
      engine.audio.playCue('lever_clack');
      state.subtitle = `已切至${state.lanes === 4 ? '4x多路并行' : '1x单路'}，再按左侧红键重跑同批任务。`;
      refreshCue();
    }
  });
  engine.registerInteractable(rackShell, {
    id: 'redmond.gpu_rack',
    name: '2010 多卡 GPU 工作站机柜',
    label: '巡检 8 颗指示灯状态',
    gesture: 'inspect',
    onActivate: () => {
      if (state.subphase !== '2010_gpu') return;
      state.rackPulse = 1.0;
      state.interactions++;
      engine.audio.playCue('rack_hum');
      state.subtitle = state.run1x && state.run4x
        ? '多卡GPU缩短多日训练周期，让Dahl在约12小时嘈杂Bing语音上超越微软在研系统。'
        : '四槽GPU机柜待命。请先按左侧红键与1x/4x拨杆完成单路与并行对照。';
    }
  });
  engine.registerInteractable(preprintProp, {
    id: 'redmond.enter_printer',
    name: '公开论文打印册与加州登机牌',
    label: '切入加州走廊，查看 Google 藏匿的 GPU',
    gesture: 'pickup',
    onActivate: () => {
      if (!preprintProp.visible) return;
      if (!state.preprintInspected) {
        state.preprintInspected = true;
        state.inspectShot = 'preprint';
        engine.audio.playCue('paper_flip');
        if (preprintProp.userData.boardingPass) {
          preprintProp.userData.boardingPass.position.x = 0.155;
        }
        engine.director.applyBeatShot('insert', { fov_deg: 36, pitch_deg: -45, distance_m: 0.68, roll_deg: 0 }, {
          pos: [0.42, 1.48, 0.66],
          lookAt: [0.43, deskY + 0.02, 0.18]
        });
        engine.hands?.resetForScene();
        state.subtitle = '微软公开论文，Jaitly携多伦多赴加州登机牌启程。再点前往走廊。';
        return;
      }
      engine.audio.playCue('rack_hum');
      engine.emit('redmond.entered_printer_cutscene', {});
      engine.playSubCutscene('flight_walk', () => {
        setSubphase('2011_printer');
        state.subtitle = 'Mohamed赴IBM、RIM（黑莓）婉拒；Google数据中心无GPU（图形芯片），机器藏打印机旁借噪音掩护。点主机。';
      });
    }
  });

  // Shot 3D 2-step interactable: Step 1 local setup by Jaitly -> Step 2 remote connect to Montreal!
  engine.registerInteractable(printerRig, {
    id: 'redmond.next_montreal',
    name: '藏在打印机后的多卡 GPU 主机',
    label: '先短访加州调通主机，再赴蒙特利尔远程接入',
    gesture: 'inspect',
    onActivate: () => {
      engine.audio.playCue('rack_hum');
      if (!state.printerConfigured) {
        state.printerConfigured = true;
        refreshCorridorDrive();
        refreshCue();
        engine.emit('redmond.printer_gpu_configured', {});
        state.subtitle = '我短访加州调通本机，因无法取得赴美工作签证将赴蒙特利尔远程工作。点打印机顶硬盘盒赴蒙特利尔。';
        return;
      }
      state.printerInspected = true;
      engine.emit('redmond.printer_gpu_linked', {});
      engine.switchScene('montreal', { transition: 'remote_link' });
    }
  });

  engine.registerInteractable(corridorDrive, {
    id: 'redmond.to_montreal',
    name: '跨机构模型转运硬盘盒（赴蒙特利尔）',
    label: '携带调通的跨机构语音模型赴蒙特利尔',
    gesture: 'pickup',
    onActivate: () => {
      if (state.subphase !== '2011_printer') return;
      if (!state.printerConfigured) {
        state.subtitle = 'Mohamed赴IBM、RIM（黑莓）婉拒；先点击打印机后方的GPU主机完成调通，再携硬盘赴蒙特利尔。';
        return;
      }
      if (!state.corridorDriveInspected) {
        state.corridorDriveInspected = true;
        state.inspectShot = 'corridor_drive';
        engine.audio.playCue('slide_click');
        engine.director.applyBeatShot('insert', { fov_deg: 36, pitch_deg: -36, distance_m: 0.64, roll_deg: 0 }, {
          pos: [-0.30, 1.24, 0.34],
          lookAt: [-0.54, 0.88, -0.14]
        });
        engine.hands?.resetForScene();
        state.subtitle = '已调通打印机后GPU主机并记下远端接入配置。再点硬盘盒赴蒙特利尔。';
        return;
      }
      engine.audio.playCue('rack_hum');
      state.printerInspected = true;
      engine.emit('redmond.printer_gpu_linked', {});
      engine.switchScene('montreal', { transition: 'remote_link' });
    }
  });

  engine.interactables.push({
    id: 'redmond.train_backprop',
    name: 'L1 2-3-1 微型反向传播演示',
    label: '在后台运行 12 轮真实反向传播更新',
    gesture: 'none',
    object: new THREE.Group(),
    onActivate: () => {
      state.backpropEpochs = state.backpropEpochs === 0 ? 12 : state.backpropEpochs + 12;
      const tr = samples(state.backpropNoisy, false);
      const te = samples(state.backpropNoisy, true);
      const pred = train(tr, state.backpropEpochs);
      const loss = te.reduce((s, { x, label }) => {
        const p = Math.max(1e-6, Math.min(1 - 1e-6, pred(x)));
        return s - (label * Math.log(p) + (1 - label) * Math.log(1 - p));
      }, 0) / te.length;
      state.backpropLoss = loss;
      engine.emit('redmond.backprop_trained', { epochs: state.backpropEpochs, loss });
    }
  });

  refreshReceipts();

  if (typeof window !== 'undefined') {
    let lastKeyTypeAt = 0;
    window.addEventListener('keydown', e => {
      if (typeof document !== 'undefined' && (document.body?.classList?.contains('drawer-open') || document.body?.classList?.contains('cutscene-active'))) return;
      if (engine.activeScene?.root !== root || engine.activeScene?.id !== 'redmond') return;
      if (state.subphase !== '2009_standing' || state.matlabChecked) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const tag = e.target?.tagName;
      if (tag && ['INPUT', 'TEXTAREA', 'SELECT', 'BUTTON', 'A'].includes(tag)) return;
      if ((e.key === 'Enter' || e.key === ' ') && engine.focusIndex >= 0) return;
      const isTypingKey = e.key === 'Enter' || e.key === ' ' || e.key.length === 1;
      if (!isTypingKey) return;
      if (e.key === ' ') e.preventDefault();
      const now = performance.now();
      if (now - lastKeyTypeAt < 220) return;
      lastKeyTypeAt = now;
      nextPhysicalKeystroke = true;
      try {
        engine.triggerAction('redmond.keyboard');
      } finally {
        nextPhysicalKeystroke = false;
      }
    });
  }

  return {
    id: 'redmond',
    era,
    title: '2009–2010 · 雷德蒙德 99 号楼',
    role: '邓力 → Dahl → 加州走廊',
    root,
    enter({ immediate = false } = {}) {
      setSubphase('2009_standing');
      if (immediate) {
        engine.director.applyBeatShot('work', { fov_deg: 42, pitch_deg: -15, distance_m: 1.66, roll_deg: 0 }, {
          pos: [0.34, 1.56, 1.52], lookAt: [-0.22, deskY + 0.24, 0.04], immediate: true
        });
      }
    },
    getHud() {
      const titles = {
        '2009_standing': ['2009 年 11 月 · 雷德蒙德 99 号楼 · 站立桌', '视角：邓力（Hinton 主写原型，我插手共敲键盘）', '分镜 3A · 站立桌共敲键盘'],
        '2010_budget': ['2010 年 · 微软 99 号楼 · GPU 采购分歧', '视角：邓力（上司 Acero vs Hinton 硬件争论）', '分镜 3B · 预算与热载模拟'],
        '2010_gpu': ['2010 年夏 · 微软 99 号楼 · Dahl GPU 工作站', '视角：多伦多博士生 George Dahl（多日并行训练）', '分镜 3C · 全尺寸 GPU 排程'],
        '2011_printer': ['2010 秋–2011 · 加州 Google 走廊 · 打印机背后', '视角：多伦多实习生 Jaitly（短访加州调通打印机后的 GPU）', '分镜 3D · 打印机后的 GPU']
      };
      const [sceneTitle, role, baseShotTag] = titles[state.subphase] || titles['2009_standing'];
      const inspectLabels = {
        gpu_card: '分镜 3A · 专用 GPU 样本特写',
        dahl_badge: '分镜 3B · Dahl 访客工牌特写',
        preprint: '分镜 3C · 论文与登机牌特写',
        corridor_drive: '分镜 3D · 远端接入硬盘特写'
      };
      const shotTag = (state.inspectShot && inspectLabels[state.inspectShot]) || baseShotTag;
      return {
        sceneTitle,
        role,
        actTag: '第三幕 · 算力与拐点',
        shotTag,
        subtitle: state.subtitle,
        l1: `模拟排程：8 任务单路耗时 18（窗内 3/8）vs 4 路耗时 6（8/8）；L1 合成 2-3-1 反传训练轮数=${state.backpropEpochs}，损失=${state.backpropLoss !== null ? state.backpropLoss.toFixed(4) : '未运行'}（训练种子 431 / 测试种子 137）。`,
        l2: '出处：《Genius Makers》（Cade Metz，Dutton，2021）第 62–68、69 页。涵盖 Hinton 背伤不能开车或搭飞机与近三天火车、99 号楼登录密码、Hinton 主写至多 10 页 MATLAB 而邓力插手同敲、Acero/Hinton 约 1 万美元 GPU 卡（服务器另计）之争、Peter Lee 事后回忆（若早来一年恐不会发生）、Dahl 约 12 小时 Bing 语音突破，以及 Mohamed 赴 IBM、RIM 婉拒与加州打印机背后的 GPU（Google 数据中心无 GPU）。屏幕上的 MATLAB 代码片段、热载温度与排程数值均为教学示意与类比，非历史原稿。'
      };
    },
    getState: () => ({
      ...state,
      loginUnlocked: state.loginUnlocked,
      hintonIsTyping: state.typingActor === 'hinton' || state.typingActor === 'hinton_reply',
      hintonHasArms: Boolean(standFig.userData.armLeft && standFig.userData.armRight)
    }),
    update(dt) {
      state.typeTime += dt;
      const syncTime = engine.hands?.time ?? state.typeTime;
      if (state.subphase === '2009_standing') {
        if (state.typingActor === 'deng') {
          state.dengTypingTimer = Math.max(0, state.dengTypingTimer - dt);
          if (state.dengTypingTimer <= 0) {
            if (state.npcPendingReply) {
              state.npcPendingReply = false;
              state.typingActor = 'hinton_reply';
              state.hintonReplyTimer = 0.85;
              if (state.coTypeTurn === 1) matlabVisibleCount = 6;
              else if (state.coTypeTurn === 2) matlabVisibleCount = 9;
              state.authorTag = '✎ Hinton 接力补写中';
              state.coTypePulse = 0.7;
              engine.audio.playCue('key_clack');
              renderMatlabScreen();
              engine.onHudUpdate?.();
            } else if (state.matlabChecked) {
              state.typingActor = 'done';
              state.authorTag = '✓ 原型运行完成';
              engine.hands?.resetForScene();
              renderMatlabScreen();
              engine.onHudUpdate?.();
            }
          }
        } else if (state.typingActor === 'hinton_reply') {
          state.hintonReplyTimer = Math.max(0, state.hintonReplyTimer - dt);
          if (state.hintonReplyTimer <= 0) {
            state.typingActor = 'waiting';
            state.authorTag = '✎ 轮到 Deng 接手';
            renderMatlabScreen();
            engine.onHudUpdate?.();
          }
        }
        const breath = engine.reducedMotion ? 0 : Math.sin(state.typeTime * 1.8);
        standFig.position.y = standBaseY + breath * 0.003;
        let headNod = breath * 0.015;
        if (state.coTypePulse > 0) {
          state.coTypePulse = Math.max(0, state.coTypePulse - dt * 1.4);
          const nodWave = engine.reducedMotion ? 0 : Math.sin(state.coTypePulse * Math.PI * 2);
          headNod += Math.abs(nodWave) * 0.13;
        }
        if (standFig.userData.headGroup) {
          standFig.userData.headGroup.rotation.x = hintonHeadBaseX + headNod;
        }
        const hintonIsTyping = state.typingActor === 'hinton' || state.typingActor === 'hinton_reply';
        const armLeft = standFig.userData.armLeft;
        const armRight = standFig.userData.armRight;
        if (armLeft && armRight) {
          if (hintonIsTyping && !engine.reducedMotion) {
            const reach = Math.min(1, dt * 10);
            const targetLx = 0.02 + Math.sin(syncTime * 13.5) * 0.055;
            const targetRx = 0.02 + Math.sin(syncTime * 13.5 + Math.PI) * 0.055;
            const targetLz = Math.sin(syncTime * 6.7) * 0.02;
            const targetRz = -Math.sin(syncTime * 6.7) * 0.02;
            armLeft.rotation.x += (targetLx - armLeft.rotation.x) * reach;
            armRight.rotation.x += (targetRx - armRight.rotation.x) * reach;
            armLeft.rotation.z += (targetLz - armLeft.rotation.z) * reach;
            armRight.rotation.z += (targetRz - armRight.rotation.z) * reach;
          } else {
            const relax = (engine.captureMode || engine.reducedMotion) ? 1 : Math.min(1, dt * 10);
            armLeft.rotation.x += (0.62 - armLeft.rotation.x) * relax;
            armRight.rotation.x += (0.62 - armRight.rotation.x) * relax;
            armLeft.rotation.z += (0.14 - armLeft.rotation.z) * relax;
            armRight.rotation.z += (-0.14 - armRight.rotation.z) * relax;
          }
        }
      }
      if (state.kbPulse > 0) {
        state.kbPulse = Math.max(0, state.kbPulse - dt * 0.95);
      }
      const hintonIsTyping = state.typingActor === 'hinton' || state.typingActor === 'hinton_reply';
      const dengIsTyping = state.typingActor === 'deng';
      if (state.subphase === '2009_standing' && !engine.reducedMotion) {
        if (dengIsTyping) {
          kbShell.userData.animateTyping?.(syncTime, Math.max(0.4, state.kbPulse), 'right');
        } else if (hintonIsTyping) {
          kbShell.userData.animateTyping?.(syncTime, 0.85, 'left');
        } else {
          kbShell.userData.animateTyping?.(syncTime, 0, 'all');
        }
      } else {
        kbShell.userData.animateTyping?.(syncTime, 0, 'all');
      }
      if (state.mousePulse > 0) {
        state.mousePulse = Math.max(0, state.mousePulse - dt * 4.2);
        mouseShell.userData.animateClick?.(engine.reducedMotion ? 0 : state.mousePulse);
      }
      if (state.thermalBtnPulse > 0) {
        state.thermalBtnPulse = Math.max(0, state.thermalBtnPulse - dt * 4.5);
        const press = engine.reducedMotion ? 0 : Math.sin(state.thermalBtnPulse * Math.PI) * 0.007;
        if (thermalBtn.userData.buttonCap) thermalBtn.userData.buttonCap.position.y = 0.052 - press;
      }
      if (state.feedBtnPulse > 0) {
        state.feedBtnPulse = Math.max(0, state.feedBtnPulse - dt * 4.5);
        const press = engine.reducedMotion ? 0 : Math.sin(state.feedBtnPulse * Math.PI) * 0.007;
        if (feedConsole.userData.buttonCap) feedConsole.userData.buttonCap.position.y = 0.052 - press;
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
      if (state.subphase === '2010_budget') {
        const isGenericTested = state.budgetOption === 'generic' && state.budgetTestedGeneric;
        const fanRate = !isGenericTested ? 0 : (state.fanBoosted ? 28 : 3);
        state.fanSpinSpeed = fanRate;
        if (maxFanBtn.userData.fanHub && !engine.reducedMotion && fanRate > 0) {
          maxFanBtn.userData.fanHub.rotation.y += dt * fanRate;
        }
        maxFanBtn.userData.setBoosted?.(isGenericTested && state.fanBoosted, isGenericTested);
      }
      if (state.subphase === '2010_budget' && state.thermalAnimRunning) {
        if (engine.captureMode || engine.reducedMotion) {
          state.thermalAnimProgress = 1;
          state.thermalAnimRunning = false;
          state.thermalAnimStep = 8;
          refreshBudgetDisplays();
        } else {
          state.thermalAnimProgress = Math.min(1, state.thermalAnimProgress + dt / 1.1);
          const nextStep = Math.min(8, Math.floor(state.thermalAnimProgress * 8));
          if (nextStep !== state.thermalAnimStep || state.thermalAnimProgress >= 1) {
            state.thermalAnimStep = nextStep;
            if (state.thermalAnimProgress >= 1) state.thermalAnimRunning = false;
            refreshBudgetDisplays();
          }
        }
      }
      if (state.subphase === '2011_printer' && printerRig.userData.fans && !engine.reducedMotion) {
        const fanSpeed = state.printerConfigured ? 22.0 : 11.5;
        for (const fan of printerRig.userData.fans) fan.rotation.z -= dt * fanSpeed;
      }
    }
  };
}
