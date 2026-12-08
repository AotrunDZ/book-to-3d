// app/src/chapter/scenes/redmond.mjs — Act III: 4-Shot Redmond Journey (3A Hinton+Deng Co-Typing -> 3B Budget Thermal Sim -> 3C Full-Scale GPU Rack -> 3D California Printer-Corner GPU!)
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
  buildLcdMonitor,
  buildGpuRack,
  buildBatchConsole,
  buildToggleSwitch,
  buildAngledCardStand,
  buildReceiptClipboard,
  buildCaliforniaPrinterAndGpu,
  createTimelineRulerTexture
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
    matlabChecked: false,
    keyBursts: 0,
    budgetOption: 'generic', // 'generic' (Acero) | 'dedicated' (Hinton)
    budgetTestedGeneric: false,
    budgetPassedDedicated: false,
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
    coTypePulse: 0,
    idleTypeTime: 0,
    kbPulse: 0,
    btnPulse: 0,
    rackPulse: 0,
    interactions: 0,
    // p.63-64 mandatory L0: back injury prevents driving/flying + ~3-day train + Bldg 99 login password + Hinton already typing MATLAB!
    subtitle: '2009年11月99号楼。Hinton因背伤不能开车乘机、坐近三天火车赴约，闯过密码后正写MATLAB，点键盘插手同敲。'
  };

  // =========================================================================
  // SHOT 3A: 2009 Standing Desk + REAL 2009 LCD Monitor + Shared Keyboard
  // =========================================================================
  const phase2009 = new THREE.Group();
  root.add(phase2009);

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
  // C14-compliant instance silhouette polish: hide suit lapels/collar tabs on casual crewneck sweater & bridge wrists seamlessly into knitted ribbed cuffs!
  const hiddenCuffPoses = [];
  for (const ch of standFig.children) {
    if (ch.isMesh && ch.geometry?.type === 'ExtrudeGeometry') {
      ch.visible = false;
    } else if (ch.isMesh && ch.geometry?.type === 'CylinderGeometry' && ch.position.z > 0.06) {
      ch.visible = false;
      if (ch.position.z > 0.15 && Math.abs(ch.position.x) > 0.08) {
        hiddenCuffPoses.push({ pos: ch.position.clone(), quat: ch.quaternion.clone() });
      }
    } else if (ch.isMesh && ch.geometry?.type === 'BoxGeometry' && ch.position.y > 1.25 && ch.position.z > 0.04) {
      ch.visible = false;
    }
  }
  const sweaterCuffMat = createRoleMaterial(THREE, 'fabric.casual.dahl_cuff', 'C', { noProcedural: true });
  for (const cp of hiddenCuffPoses) {
    const cuffGroup = new THREE.Group();
    cuffGroup.position.copy(cp.pos);
    cuffGroup.quaternion.copy(cp.quat);
    const ribTube = new THREE.Mesh(new THREE.CylinderGeometry(0.031, 0.0365, 0.022, 20), sweaterCuffMat);
    ribTube.castShadow = true;
    cuffGroup.add(ribTube);
    const ribBead = new THREE.Mesh(new THREE.TorusGeometry(0.031, 0.0042, 10, 22), sweaterCuffMat);
    ribBead.rotation.x = Math.PI / 2;
    ribBead.position.y = 0.010;
    cuffGroup.add(ribBead);
    standFig.add(cuffGroup);
  }
  const hintonWristMat = createRoleMaterial(THREE, 'figure.skin', 'C', { paletteIndex: 0, noProcedural: true });
  for (const hg of [standFig.userData.leftHandGroup, standFig.userData.rightHandGroup]) {
    if (!hg) continue;
    const isNearLeft = hg === standFig.userData.leftHandGroup;
    // Lift hands cleanly above the keyboard bezel (y > 1.055m) and lengthen wrist + articulated typing fingers onto left keys
    hg.position.z += 0.012;
    hg.position.y += isNearLeft ? 0.018 : 0.012;
    hg.rotateX(isNearLeft ? -0.05 : -0.04);

    const bridgeGeo = new THREE.CylinderGeometry(0.0185, 0.0235, 0.068, 16);
    bridgeGeo.rotateX(Math.PI / 2);
    const bridge = new THREE.Mesh(bridgeGeo, hintonWristMat);
    bridge.scale.set(0.98, 0.64, 1.0);
    bridge.position.set(0, -0.004, -0.028);
    bridge.rotation.x = -0.22;
    bridge.castShadow = true;
    hg.add(bridge);

    const [palmMesh, mittMesh, thumbMesh] = hg.children;
    if (palmMesh) {
      palmMesh.scale.set(1.06, 0.46, 1.54);
      palmMesh.position.set(0, 0.002, 0.018);
    }
    if (mittMesh) mittMesh.visible = false;
    if (thumbMesh) thumbMesh.visible = false;

    const thumbSide = isNearLeft ? 1 : -1;
    const fingerSpecs = [
      { x: -0.0160, len: 0.038, r: 0.0047, z: 0.056, droop: 0.14 },
      { x: -0.0054, len: 0.043, r: 0.0049, z: 0.060, droop: 0.12 },
      { x: 0.0054, len: 0.040, r: 0.0047, z: 0.058, droop: 0.14 },
      { x: 0.0155, len: 0.033, r: 0.0043, z: 0.053, droop: 0.16 }
    ];
    for (const f of fingerSpecs) {
      const fg = new THREE.Mesh(new THREE.CapsuleGeometry(f.r, f.len, 6, 10), hintonWristMat);
      fg.rotation.x = Math.PI / 2 + f.droop;
      fg.position.set(f.x, -0.001, f.z);
      fg.castShadow = true;
      hg.add(fg);
    }
    const extThumb = new THREE.Mesh(new THREE.CapsuleGeometry(0.0058, 0.028, 6, 10), hintonWristMat);
    extThumb.rotation.set(Math.PI / 2 + 0.10, 0, thumbSide * 0.46);
    extThumb.position.set(thumbSide * 0.026, -0.002, 0.028);
    extThumb.castShadow = true;
    hg.add(extThumb);
  }
  // TRUE p.63-64 side-by-side standing desk: Hinton stands cleanly outside front-left edge with BOTH hands near left keys & clear of Li Deng's right-half hands!
  standFig.position.set(-0.47, -0.05, 0.40);
  standFig.rotation.y = 2.34;
  if (standFig.userData.headGroup) {
    standFig.userData.headGroup.rotation.y = -0.66;
    standFig.userData.headGroup.rotation.x = 0.06;
  }
  phase2009.add(standFig);
  const rhBaseY = standFig.userData.rightHandGroup?.position.y ?? 1.112;
  const rhBaseZ = standFig.userData.rightHandGroup?.position.z ?? 0.278;
  const lhBaseY = standFig.userData.leftHandGroup?.position.y ?? 1.098;

  const matlabScreenTexIdle = createWorldTextTexture(THREE, [
    'MATLAB · bldg99_speech.m',
    '────────────────────────',
    'author: Hinton（主写，至多10页）',
    'status: TYPING · 等待运行',
    'data: MS Speech Prototype'
  ], { typeRole: 'type.typewriter', era: 'C', width: 460, height: 310, bg: '#1D2428', fg: '#DCEAE0', accent: '#EED096', fontSize: 22, padding: 26 });
  const matlabScreenTexDone = createWorldTextTexture(THREE, [
    'MATLAB · RUN COMPLETE',
    '────────────────────────',
    '✓ 原型跑通（Hinton主写，至多10页）',
    '○ 尚不及当前领先商业系统',
    '→ 需扩大数据与并行算力'
  ], { typeRole: 'type.typewriter', era: 'C', width: 460, height: 310, bg: '#1D2428', fg: '#DCEAE0', accent: '#6BE08A', fontSize: 21, padding: 26 });

  const matlabMon = buildLcdMonitor(THREE, 'C', matlabScreenTexIdle);
  matlabMon.position.set(-0.02, deskY, -0.22);
  matlabMon.rotation.y = -0.06;
  phase2009.add(matlabMon);

  const kbShell = buildMechanicalKeyboard(THREE, 'C', { withMouse: true });
  kbShell.scale.setScalar(0.94);
  kbShell.position.set(-0.07, deskY, 0.24);
  kbShell.rotation.y = -0.20;
  // Anchor Li Deng's co-typing hands cleanly onto the RIGHT half of the keyboard, completely clear of Hinton's hands on the left keys!
  kbShell.userData.handAnchorLocal = new THREE.Vector3(0.118, 0.026, 0.012);
  phase2009.add(kbShell);

  const yearTex = createWorldTextTexture(THREE, [
    '2010 · GPU 预算采购单',
    '上司 Acero / Hinton 分歧待审'
  ], { typeRole: 'type.body_print', era: 'D', width: 420, height: 150, bg: '#E3D7BC', fg: '#0E0B09', accent: '#1C3C61', fontSize: 26, padding: 18 });
  const yearCardShell = buildAngledCardStand(THREE, {
    id: 's2.year_card_2010', era: 'D', width: 0.34, depth: 0.14, tilt: 0.36,
    cardMat: createRoleMaterial(THREE, 'paper.card.envelope', 'D', { map: yearTex }),
    baseRole: 'metal.painted_steel'
  });
  yearCardShell.position.set(0.38, deskY, 0.06);
  yearCardShell.visible = false;
  phase2009.add(yearCardShell);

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

  const enterDahlTex = createWorldTextTexture(THREE, [
    'SUMMER 2010 · BLDG 99',
    '进入博士生 Dahl GPU 工位'
  ], { typeRole: 'type.body_print', era, width: 420, height: 140, bg: '#E3D7BC', fg: '#0E0B09', accent: '#1C3C61', fontSize: 26, padding: 16 });
  const enterDahlCard = buildAngledCardStand(THREE, {
    id: 's2.enter_dahl_card', era, width: 0.36, depth: 0.13, tilt: 0.36,
    cardMat: createRoleMaterial(THREE, 'paper.card.envelope', era, { map: enterDahlTex }),
    baseRole: 'metal.painted_steel'
  });
  enterDahlCard.position.set(0.42, deskY, 0.22);
  enterDahlCard.visible = false;
  phaseBudget.add(enterDahlCard);

  function refreshBudgetDisplays() {
    const isDed = state.budgetOption === 'dedicated';
    const currentTested = isDed ? state.budgetPassedDedicated : state.budgetTestedGeneric;
    const monLines = !currentTested
      ? [
          '多日连续热载模拟（教学演示）',
          `当前方案：${isDed ? '专用 GPU 卡 + 服务器' : 'Fry’s 廉价通用卡'}`,
          '报价：GPU卡约 $10,000（服务器另计）',
          '按下方红键运行连续多日负载模拟'
        ]
      : isDed
        ? [
            '● 连续多日模拟：稳定通过（教学演示）',
            '模拟核心温：68°C（安全区间）',
            '硬件：约 $10,000 GPU卡（服务器另计）',
            '可支撑多日 Bing 语音训练'
          ]
        : [
            '✕ 热载告警：过热风险（教学演示）',
            '模拟核心温：98°C（可能烧毁）',
            '通用游戏卡难扛连续数日高负载',
            '请拨左杆换装专用 GPU 卡再试'
          ];
    const monTex = createWorldTextTexture(THREE, monLines, {
      typeRole: 'type.typewriter', era, width: 460, height: 310, bg: '#1D2225', fg: '#DCEAE0', accent: currentTested ? (isDed ? '#6BE08A' : '#E87C68') : '#EED096', fontSize: 21, padding: 24
    });
    thermalScreen.userData.screenMat.map = monTex;
    thermalScreen.userData.screenMat.emissiveMap = monTex;
    thermalScreen.userData.screenMat.needsUpdate = true;

    // Peter Lee counterfactual retrospection ONLY revealed AFTER BOTH generic & dedicated tests finish!
    const bothBudgetTested = state.budgetTestedGeneric && state.budgetPassedDedicated;
    const cardLines = bothBudgetTested
      ? ['事后回溯档案 · 微软研究院', '项目：Hinton/Mohamed/Dahl+GPU', '新院长 Peter Lee 事后回忆：', '若早一年到任，恐不会发生']
      : ['2010 · GPU 采购分歧备忘', '上司 Acero：买廉价通用游戏卡', 'Hinton：连跑数日可能烧毁', '需买约$10,000 GPU卡（服务器另计）'];
    budgetBriefMat.map = createWorldTextTexture(THREE, cardLines, {
      typeRole: 'type.typewriter', era, width: 480, height: 260, bg: '#EFEBE0', fg: '#0E0B09', accent: '#6E1E17', fontSize: 24, padding: 18
    });
    budgetBriefMat.needsUpdate = true;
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

  const nextFolderTex = createWorldTextTexture(THREE, [
    '2010 秋 · 跨机构扩散',
    '论文公开 · 赴加州走廊'
  ], { typeRole: 'type.body_print', era, width: 420, height: 140, bg: '#E3D7BC', fg: '#0E0B09', accent: '#6E1E17', fontSize: 27, padding: 16 });
  const nextFolderShell = buildAngledCardStand(THREE, {
    id: 's2.next_folder_ca', era, width: 0.30, depth: 0.12, tilt: 0.36,
    cardMat: createRoleMaterial(THREE, 'paper.card.envelope', era, { map: nextFolderTex }),
    baseRole: 'metal.painted_steel'
  });
  nextFolderShell.position.set(0.45, deskY, 0.16);
  nextFolderShell.visible = false;
  phase2010.add(nextFolderShell);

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

  // Authentic in-world corridor dispatch memo pinned right atop Printer #4 (unified with p.68 'printer' wording!)
  const memoMat = createRoleMaterial(THREE, 'paper.card.matte', era, { noProcedural: true });
  function refreshCorridorMemo() {
    const lines = state.printerConfigured
      ? [
          '● 装机回执 · 加州走廊',
          '我已短访调通本机（SPEECH GPU）',
          '因签证原因将赴蒙特利尔远程工作',
          '再点主机建立跨城连线'
        ]
      : [
          'Google 语音组实验主机',
          '勿拔电源！风扇常转属正常',
          '紧贴打印机后运行',
          '待实习生 Jaitly 短访调通'
        ];
    memoMat.map = createWorldTextTexture(THREE, lines, {
      typeRole: 'type.body_print', era, width: 560, height: 256, bg: '#EFEBE0', fg: '#100D0A', accent: '#1C3C61', fontSize: 28, padding: 18
    });
    memoMat.needsUpdate = true;
  }
  refreshCorridorMemo();

  const memoBoard = buildAngledCardStand(THREE, {
    id: 's2.corridor_memo', era, width: 0.48, depth: 0.24, tilt: 0.72,
    cardMat: memoMat, baseRole: 'metal.painted_steel'
  });
  // Steeper tilt facing corridor camera on copier lid for razor-sharp 3D legibility!
  memoBoard.position.set(-0.40, 0.87, -0.14);
  memoBoard.rotation.y = 0.28;
  phasePrinter.add(memoBoard);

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
    leftMat.map = drawSlip(leftDisplay, '左夹 · 首轮回条');
    leftMat.needsUpdate = true;
    rightMat.map = drawSlip(rightDisplay, '右夹 · 对照回条');
    rightMat.needsUpdate = true;
    const nextRulerTex = createTimelineRulerTexture(THREE, era, {
      run1xTotal: state.run1x?.total ?? null,
      run4xTotal: state.run4x?.total ?? null
    });
    if (nextRulerTex) {
      rulerTopMat.map = nextRulerTex;
      rulerTopMat.needsUpdate = true;
    }
  }

  function setSubphase(next) {
    state.subphase = next;
    const isPrinter = next === '2011_printer';
    engine.setSurfaceMode(isPrinter ? 'standing' : 'desk');
    engine.hands?.resetForScene();
    room.visible = !isPrinter;
    phase2009.visible = next === '2009_standing';
    phaseBudget.visible = next === '2010_budget';
    phase2010.visible = next === '2010_gpu';
    phasePrinter.visible = isPrinter;

    if (next === '2009_standing') {
      engine.setProtagonist('deng');
      engine.director.applyBeatShot('work', { fov_deg: 42, pitch_deg: -15, distance_m: 1.56, roll_deg: 0 }, {
        pos: [0.22, 1.50, 1.24], lookAt: [-0.14, deskY + 0.16, -0.02]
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
      engine.setPrimaryCue(!state.matlabChecked ? kbShell : yearCardShell);
    } else if (state.subphase === '2010_budget') {
      if (!state.budgetTestedGeneric) engine.setPrimaryCue(thermalBtn);
      else if (state.budgetOption === 'generic') engine.setPrimaryCue(hwSwitch);
      else if (!state.budgetPassedDedicated) engine.setPrimaryCue(thermalBtn);
      else engine.setPrimaryCue(enterDahlCard);
    } else if (state.subphase === '2010_gpu') {
      if (!state.leftRun) engine.setPrimaryCue(feedConsole);
      else if (state.lanes === state.leftRun.lanes) engine.setPrimaryCue(switchShell);
      else if (!state.rightRun || state.rightRun.lanes === state.leftRun.lanes) engine.setPrimaryCue(feedConsole);
      else engine.setPrimaryCue(nextFolderShell);
    } else if (state.subphase === '2011_printer') {
      engine.setPrimaryCue(printerRig);
    }
  }

  function runMatlabPrototype() {
    state.matlabChecked = true;
    state.keyBursts++;
    state.coTypePulse = 1.0;
    state.kbPulse = 1.0;
    yearCardShell.visible = true;
    matlabMon.userData.screenMat.map = matlabScreenTexDone;
    matlabMon.userData.screenMat.emissiveMap = matlabScreenTexDone;
    matlabMon.userData.screenMat.needsUpdate = true;
    engine.audio.playCue('key_clack');
    engine.emit('redmond.matlab_checked', {});
    state.subtitle = '我忍不住插手同敲，Hinton主写的至多10页原型跑通，但未追平商软。点预算单。';
    refreshCue();
  }

  // Shot 3A interactables
  engine.registerInteractable(kbShell, {
    id: 'redmond.keyboard',
    name: '站立桌共用键盘',
    label: '在 Hinton 敲代码时插手同敲并运行原型',
    gesture: 'cotype',
    onActivate: () => {
      if (state.subphase !== '2009_standing') return;
      runMatlabPrototype();
    }
  });
  engine.registerInteractable(matlabMon, {
    id: 'redmond.check_matlab',
    name: '2009 MATLAB 原型显示器',
    label: '运行并查看至多 10 页原型结果',
    gesture: 'cotype',
    onActivate: () => {
      if (state.subphase !== '2009_standing') return;
      runMatlabPrototype();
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
  engine.registerInteractable(yearCardShell, {
    id: 'redmond.enter_budget',
    name: '2010 GPU 预算采购单',
    label: '审理上司 Acero 与 Hinton 的硬件分歧',
    onActivate: () => {
      if (!state.matlabChecked) return;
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
      state.btnPulse = 1.0;
      engine.audio.playCue('rack_hum');
      if (state.budgetOption === 'generic') {
        state.budgetTestedGeneric = true;
        engine.emit('redmond.budget_generic_failed', {});
        if (state.budgetPassedDedicated) enterDahlCard.visible = true;
        state.subtitle = state.budgetPassedDedicated
          ? '教学模拟对照完成；我听取风险判断拍板购入专用GPU，右侧留存事后档案。点右下Dahl工位卡。'
          : '模拟告警：通用卡连跑数日可能烧毁！拨左杆换专用GPU卡再测。';
      } else {
        state.budgetPassedDedicated = true;
        engine.emit('redmond.budget_dedicated_passed', {});
        if (state.budgetTestedGeneric) {
          enterDahlCard.visible = true;
          state.subtitle = '教学模拟稳跑；我听取风险判断拍板购入专用GPU，右侧留存事后档案。点右下Dahl工位卡。';
        } else {
          state.subtitle = '专用GPU模拟稳跑！请再切回廉价通用卡试测对比其过热风险。';
        }
      }
      refreshBudgetDisplays();
      refreshCue();
    }
  });
  engine.registerInteractable(enterDahlCard, {
    id: 'redmond.enter_2010',
    name: '进入博士生 Dahl GPU 工位',
    label: '切至 2010 夏 GPU 并行训练工位',
    onActivate: () => {
      if (state.subphase !== '2010_budget' || !state.budgetTestedGeneric || !state.budgetPassedDedicated) return;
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
      state.btnPulse = 1.0;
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
          nextFolderShell.visible = true;
          const fastInWin = countInWindow(state.run4x, 9);
          engine.emit('redmond.parallel_compared', { left: state.run1x.total, right: state.run4x.total });
          state.subtitle = `并行在窗内完成${fastInWin}/8条（耗时${state.run4x.total} vs ${state.run1x.total}）！我用约12小时Bing语音超越微软系统，点扩散封袋。`;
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
  engine.registerInteractable(nextFolderShell, {
    id: 'redmond.enter_printer',
    name: '2010 秋跨机构扩散封袋',
    label: '切入加州走廊，查看 Google 藏匿的 GPU',
    onActivate: () => {
      if (!nextFolderShell.visible) return;
      engine.audio.playCue('rack_hum');
      engine.emit('redmond.entered_printer_cutscene', {});
      setSubphase('2011_printer');
      state.subtitle = 'Mohamed赴IBM、RIM（黑莓）婉拒；Google数据中心无GPU（图形芯片），机器藏打印机旁借噪音掩护。点主机。';
    }
  });

  // Shot 3D 2-step interactable: Step 1 local setup by Jaitly -> Step 2 remote connect to Montreal!
  engine.registerInteractable(printerRig, {
    id: 'redmond.next_montreal',
    name: '藏在打印机后的多卡 GPU 主机',
    label: '先短访加州调通主机，再赴蒙特利尔远程接入',
    onActivate: () => {
      engine.audio.playCue('rack_hum');
      if (!state.printerConfigured) {
        state.printerConfigured = true;
        refreshCorridorMemo();
        engine.emit('redmond.printer_gpu_configured', {});
        state.subtitle = '我短访加州调通本机，因无法取得赴美工作签证将赴蒙特利尔远程工作。再点主机连线。';
        return;
      }
      state.printerInspected = true;
      engine.emit('redmond.printer_gpu_linked', {});
      engine.switchScene('montreal');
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

  return {
    id: 'redmond',
    era,
    title: '2009–2010 · 雷德蒙德 99 号楼',
    role: '邓力 → Dahl → 加州走廊',
    root,
    enter({ immediate = false } = {}) {
      setSubphase('2009_standing');
      if (immediate) {
        engine.director.applyBeatShot('work', { fov_deg: 42, pitch_deg: -15, distance_m: 1.56, roll_deg: 0 }, {
          pos: [0.22, 1.50, 1.24], lookAt: [-0.14, deskY + 0.16, -0.02], immediate: true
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
      const [sceneTitle, role, shotTag] = titles[state.subphase] || titles['2009_standing'];
      return {
        sceneTitle,
        role,
        actTag: '第三幕 · 算力与拐点',
        shotTag,
        subtitle: state.subtitle,
        l1: `模拟排程：8 任务单路耗时 18（窗内 3/8）vs 4 路耗时 6（8/8）；L1 合成 2-3-1 反传训练轮数=${state.backpropEpochs}，损失=${state.backpropLoss !== null ? state.backpropLoss.toFixed(4) : '未运行'}（训练种子 431 / 测试种子 137）。`,
        l2: '出处：《Genius Makers》（Cade Metz，Dutton，2021）第 62–68、69 页。涵盖 Hinton 背伤不能开车或搭飞机与近三天火车、99 号楼登录密码、Hinton 主写至多 10 页 MATLAB 而邓力插手同敲、Acero/Hinton 约 1 万美元 GPU 卡（服务器另计）之争、Peter Lee 事后回忆（若早来一年恐不会发生）、Dahl 约 12 小时 Bing 语音突破，以及 Mohamed 赴 IBM、RIM 婉拒与加州打印机背后的 GPU（Google 数据中心无 GPU）。热载温度与排程数值为教学类比。'
      };
    },
    getState: () => ({ ...state }),
    update(dt) {
      if (state.subphase === '2009_standing' && !engine.reducedMotion) {
        state.idleTypeTime += dt;
        const idleTap = Math.sin(state.idleTypeTime * 8.5) * 0.005;
        if (standFig.userData.leftHandGroup) {
          standFig.userData.leftHandGroup.position.y = lhBaseY + idleTap;
        }
        if (standFig.userData.rightHandGroup && state.coTypePulse <= 0) {
          standFig.userData.rightHandGroup.position.y = rhBaseY - idleTap;
          standFig.userData.rightHandGroup.position.z = rhBaseZ;
        }
      }
      if (state.coTypePulse > 0) {
        state.coTypePulse = Math.max(0, state.coTypePulse - dt * 1.4);
        const tap = engine.reducedMotion ? 0 : Math.sin(state.coTypePulse * Math.PI * 6) * 0.008;
        if (standFig.userData.rightHandGroup) {
          standFig.userData.rightHandGroup.position.y = rhBaseY + tap;
          standFig.userData.rightHandGroup.position.z = rhBaseZ;
        }
      }
      if (state.kbPulse > 0) {
        state.kbPulse = Math.max(0, state.kbPulse - dt * 4.0);
        const dip = engine.reducedMotion ? 0 : Math.sin(state.kbPulse * Math.PI * 3) * 0.0025;
        if (kbShell.userData.keysInst) kbShell.userData.keysInst.position.y = dip;
      }
      if (state.btnPulse > 0) {
        state.btnPulse = Math.max(0, state.btnPulse - dt * 4.5);
        const press = engine.reducedMotion ? 0 : Math.sin(state.btnPulse * Math.PI) * 0.007;
        if (feedConsole.userData.buttonCap) feedConsole.userData.buttonCap.position.y = 0.052 - press;
        if (thermalBtn.userData.buttonCap) thermalBtn.userData.buttonCap.position.y = 0.052 - press;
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
      if (state.subphase === '2011_printer' && printerRig.userData.fans && !engine.reducedMotion) {
        for (const fan of printerRig.userData.fans) fan.rotation.z -= dt * 11.5;
      }
    }
  };
}
