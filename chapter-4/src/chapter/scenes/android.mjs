// app/src/chapter/scenes/android.mjs — Act V: 5A Spoiler-Free Deadline Shock -> 5B 4-Quadrant Optimization -> 5C Phone Insert & Real Noisy-Transcript Chip Test!
import {
  createLightRig,
  createRoleMaterial,
  createSemanticShell,
  createWorldTextTexture
} from '../../../vendor/book-style-kit/index.mjs';
import { evaluate } from '../../sim/gates.mjs';
import { compare } from '../../sim/transcript.mjs';
import { buildRoomShell } from './room-shell.mjs';
import {
  buildDispatchTrack,
  buildSlottedLever,
  buildToggleSwitch,
  buildReceiptClipboard,
  buildOfficeTelephone,
  buildNoiseChipUnit,
  buildModelCartridgeBay,
  buildAndroidPhoneProp,
  buildDeepLabModuleProp
} from '../props.mjs';

const NOISE_SCENARIOS = [
  { name: '街头风噪', ref: 'call the lab now', oldOff: 'cal noise now', newOff: 'call the lab now' },
  { name: '车内引擎', ref: 'turn left on main', oldOff: 'ten leaf on man', newOff: 'turn left on main' },
  { name: '咖啡馆人声', ref: 'book a flight home', oldOff: 'look light ohm', newOff: 'book a flight home' }
];

export function buildAndroidScene(engine) {
  const { THREE } = engine;
  const era = 'D';
  const root = createSemanticShell(THREE, 'scene.android', { era });
  createLightRig(THREE, root, 'campus_interior', era);

  const { group: room, deskY } = buildRoomShell(THREE, {
    era,
    architecture: 'tech_campus',
    wallRole: 'wall.plaster',
    floorRole: 'floor.concrete',
    deskVariant: 'dark',
    deskHeight: 0.76,
    hasLamp: false
  });
  root.add(room);

  const state = {
    optimized: false,
    deepLabJoined: false,
    lowErrorModel: true,
    leverTarget: -0.34,
    leftRun: null,
    rightRun: null,
    passedRun: null,
    quadrants: { slowAcc: false, fastAcc: false, slowErr: false, fastErr: false },
    epilogueStage: 'shock', // 'shock' (5A) | 'optimize' (5B) | 'ringing' (5C) | 'answered' | 'realized'
    shotStage: 'standby', // starts 'standby' (5A); switches to 'shock' ONLY after first dispatch crosses deadline!
    noiseChipOn: true,
    noiseChipToggled: false,
    noiseScenarioIdx: 0,
    testedScenarios: [false, false, false],
    phoneInspected: false,
    phonePickingUp: false,
    phonePickupProgress: 0,
    slipProgress: 0,
    slipTarget: 0,
    gateFlashPulse: 0,
    ringTime: 0,
    interactions: 0,
    // ZERO D3/K-H SPOILER! Player arrives confident with 18% model + p.70 competitive race context (1st-person Vanhoucke!)
    subtitle: '2011年秋，我（Vanhoucke）面对微软与IBM竞速，必须抢先。拉发件杆测18%原型。'
  };

  // Unified machined instrument sub-plate with 4 labeled quadrant progress LEDs!
  const rigPlinth = new THREE.Group();
  const plinthPlate = new THREE.Mesh(
    new THREE.BoxGeometry(0.62, 0.005, 0.32),
    createRoleMaterial(THREE, 'metal.painted_steel', era)
  );
  plinthPlate.position.set(-0.14, deskY + 0.0025, 0.20);
  plinthPlate.receiveShadow = true;
  plinthPlate.castShadow = true;
  rigPlinth.add(plinthPlate);

  const qLeds = {};
  const qKeys = ['slowAcc', 'fastAcc', 'slowErr', 'fastErr'];
  const qOnHex = { slowAcc: '#F5A431', fastAcc: '#4E8C57', slowErr: '#D0473A', fastErr: '#F5A431' };
  const qOffHex = '#3D4044';
  const ledRidge = new THREE.Mesh(
    new THREE.BoxGeometry(0.246, 0.015, 0.026),
    createRoleMaterial(THREE, 'metal.painted_steel', era)
  );
  ledRidge.position.set(-0.31, deskY + 0.012, 0.310);
  rigPlinth.add(ledRidge);
  qKeys.forEach((key, idx) => {
    const ledMat = createRoleMaterial(THREE, 'light.indicator', era, { paletteIndex: key === 'fastAcc' ? 2 : 0, emissiveIntensity: 0.02 }).clone();
    ledMat.color.set(qOffHex);
    const led = new THREE.Mesh(new THREE.SphereGeometry(0.0072, 12, 12), ledMat);
    // Raised clearly above tilted label plaque & cleanly left of dispatchShell (ZERO clipping or occlusion!)
    led.position.set(-0.40 + idx * 0.060, deskY + 0.023, 0.310);
    rigPlinth.add(led);
    qLeds[key] = led;
  });
  const qLegendTex = createWorldTextTexture(THREE, ['慢准  快准  慢错  快错'], {
    typeRole: 'type.modern_sans', era, width: 380, height: 68, bg: '#26282B', fg: '#F0E9D8', fontSize: 30, padding: 6, align: 'center', border: false
  });
  const qLegendBezel = new THREE.Mesh(
    new THREE.BoxGeometry(0.254, 0.008, 0.042),
    createRoleMaterial(THREE, 'metal.painted_steel', era)
  );
  qLegendBezel.position.set(-0.31, deskY + 0.006, 0.346);
  qLegendBezel.rotation.x = 0.22;
  rigPlinth.add(qLegendBezel);
  const qLegend = new THREE.Mesh(
    new THREE.PlaneGeometry(0.244, 0.038),
    createRoleMaterial(THREE, 'paper.card.matte', era, { map: qLegendTex })
  );
  qLegend.rotation.x = -Math.PI / 2 + 0.22;
  qLegend.position.set(-0.31, deskY + 0.0115, 0.347);
  rigPlinth.add(qLegend);
  root.add(rigPlinth);

  const trackShell = buildDispatchTrack(THREE, era);
  trackShell.position.set(0.09, deskY + 0.004, 0.02);
  root.add(trackShell);

  const carrierShell = createSemanticShell(THREE, 's4.slip_carrier', { era });
  const slipTex = createWorldTextTexture(THREE, ['REQ #402', '在线语音请求'], {
    typeRole: 'type.typewriter', era, width: 240, height: 140, bg: '#EAE3D2', fg: '#060504', accent: '#3D0A06', fontSize: 34, padding: 10, align: 'center'
  });
  const slipMat = createRoleMaterial(THREE, 'paper.card.matte', era, { map: slipTex });
  slipMat.roughness = 0.99;
  const carrierMesh = new THREE.Mesh(new THREE.BoxGeometry(0.122, 0.0038, 0.090), slipMat);
  carrierMesh.position.set(0.09, deskY + 0.019, -0.22);
  carrierMesh.rotation.x = 0.04;
  carrierMesh.castShadow = true;
  carrierShell.add(carrierMesh);
  root.add(carrierShell);

  const dispatchShell = buildSlottedLever(THREE, { id: 's4.dispatch_lever', era, handleRole: 'metal.chrome', label: '发件杆' });
  dispatchShell.position.set(-0.12, deskY + 0.004, 0.22);
  root.add(dispatchShell);

  const latencyShell = buildToggleSwitch(THREE, {
    id: 's4.latency_lever', era, labelTop: '原型直连', labelBottom: '语音组优化', housingRole: 'metal.brushed.machined'
  });
  latencyShell.position.set(-0.36, deskY + 0.004, 0.21);
  root.add(latencyShell);

  const deepLabModule = buildDeepLabModuleProp(THREE, era);
  deepLabModule.position.set(-0.64, deskY + 0.004, 0.21);
  deepLabModule.rotation.y = 0.16;
  root.add(deepLabModule);

  const modelBay = buildModelCartridgeBay(THREE, era);
  modelBay.position.set(-0.65, deskY, -0.02);
  modelBay.rotation.y = 0.18;
  root.add(modelBay);

  const leftMat = createRoleMaterial(THREE, 'paper.card.matte', era, { noProcedural: true });
  const leftClip = buildReceiptClipboard(THREE, { id: 's4.receipt_left', era, paperMat: leftMat });
  leftClip.position.set(-0.66, deskY, -0.14);
  leftClip.rotation.y = 0.26;
  root.add(leftClip);

  const rightMat = createRoleMaterial(THREE, 'paper.card.matte', era, { noProcedural: true });
  const rightClip = buildReceiptClipboard(THREE, { id: 's4.receipt_right', era, paperMat: rightMat });
  rightClip.position.set(-0.38, deskY, -0.22);
  rightClip.rotation.y = 0.16;
  root.add(rightClip);

  // Hidden during 5A shock! Appears ONLY after player validates slow prototype + fast optimized launch!
  const androidPhone = buildAndroidPhoneProp(THREE, era);
  androidPhone.position.set(0.38, deskY, 0.30);
  androidPhone.rotation.y = -0.22;
  androidPhone.visible = false;
  root.add(androidPhone);

  const phoneShell = buildOfficeTelephone(THREE, era);
  phoneShell.position.set(0.42, deskY, -0.06);
  phoneShell.rotation.y = -0.18;
  root.add(phoneShell);

  // Machined Noise-Cancellation Chip ON/OFF hardware unit side-by-side right of phone (revealed cleanly in Shot 5C!)
  const noiseChipUnit = buildNoiseChipUnit(THREE, era);
  noiseChipUnit.position.set(0.75, deskY, -0.05);
  noiseChipUnit.rotation.y = -0.22;
  noiseChipUnit.visible = false;
  root.add(noiseChipUnit);

  let currentPhoneLcd = 'STANDBY | READY';
  function setPhoneLcd(line1, line2) {
    currentPhoneLcd = `${line1} | ${line2}`;
    if (!phoneShell.userData.lcdMat) return;
    const prevTex = phoneShell.userData.lcdMat.map;
    const lcdTex = createWorldTextTexture(THREE, [line1, line2], {
      typeRole: 'type.typewriter', era, width: 240, height: 96, bg: '#95ABA0', fg: '#161C19', fontSize: 19, padding: 14, border: false
    });
    phoneShell.userData.lcdMat.map = lcdTex;
    phoneShell.userData.lcdMat.emissiveMap = lcdTex;
    phoneShell.userData.lcdMat.needsUpdate = true;
    if (prevTex && prevTex !== lcdTex && typeof prevTex.dispose === 'function') prevTex.dispose();
  }

  function refreshNoiseChipScreen() {
    const on = state.noiseChipOn;
    const sc = NOISE_SCENARIOS[state.noiseScenarioIdx] || NOISE_SCENARIOS[0];
    // Real compare() comparison on noisy utterance (shows actual word recognition drop on old model vs resilience of new net!)
    const oldHyp = on ? sc.ref : sc.oldOff;
    const newHyp = sc.newOff;
    const oldErr = Math.round(compare(sc.ref, oldHyp).rate * 100);
    const newErr = Math.round(compare(sc.ref, newHyp).rate * 100);
    const lines = [
      `场景：${sc.name} · 降噪芯片：${on ? 'ON' : 'OFF'}`,
      `旧系统：“${oldHyp}” (错${oldErr}%)`,
      `新网络：“${newHyp}” (错${newErr}%·稳)`
    ];
    const prevTex = noiseChipUnit.userData.screenMat.map;
    const nextTex = createWorldTextTexture(THREE, lines, {
      typeRole: 'type.typewriter', era, width: 360, height: 174, bg: '#EFEBE0', fg: '#14110E', accent: on ? '#1C3C61' : '#24583B', fontSize: 22, padding: 12
    });
    noiseChipUnit.userData.screenMat.map = nextTex;
    noiseChipUnit.userData.screenMat.needsUpdate = true;
    if (prevTex && prevTex !== nextTex && typeof prevTex.dispose === 'function') prevTex.dispose();
    noiseChipUnit.userData.updateSwitchState?.(on);
    noiseChipUnit.userData.updateScenarioLed?.(state.noiseScenarioIdx);
  }
  refreshNoiseChipScreen();

  function refreshCards() {
    const hasValidated = Boolean(state.quadrants.fastAcc || state.rightRun);
    const cartridgeLabel = hasValidated
      ? (state.lowErrorModel ? 'NEW DNN · 18%' : 'LEGACY GMM · 23%')
      : (state.lowErrorModel ? 'CANDIDATE DNN' : 'LEGACY GMM');
    modelBay.userData.setMode(state.lowErrorModel, cartridgeLabel);

    const drawReceipt = (run, label) => {
      const cfgLabel = !run
        ? ''
        : (run.optimized && run.deepLabJoined)
          ? '两队联合优化'
          : run.optimized
            ? '仅语音组优化'
            : run.deepLabJoined
              ? '仅总部模块'
              : '原型直连';
      const lines = run ? [
        label,
        `配置：${cfgLabel}`,
        `词错率：${Math.round(run.rate * 100)}% (${run.accuracyPass ? '准' : '错'})`,
        `模拟耗时：${run.elapsed}s / 0.5s`,
        run.timePass ? '✓ 红线内及时' : '✕ 越线迟到！'
      ] : [label, '接口：云端在线语音', '状态：待记录响应'];
      return createWorldTextTexture(THREE, lines, {
        typeRole: 'type.typewriter', era, width: 360, height: 380, bg: '#F5F2EA', fg: '#1A1714', accent: run && !run.timePass ? '#A83226' : '#24583B', fontSize: 26, stamp: 'ONLINE LOG'
      });
    };
    // Once fastAcc passes AND player explores other contrast quadrants, pin the passing fastAcc receipt on the left clipboard so pass evidence stays clearly visible!
    const pinPassedLeft = Boolean(state.passedRun && state.rightRun && !(state.rightRun.timePass && state.rightRun.accuracyPass));
    const prevLeft = leftMat.map;
    const nextLeft = drawReceipt(pinPassedLeft ? state.passedRun : state.leftRun, pinPassedLeft ? '左夹 · 达标对照 ✓' : '左夹 · 首张回条');
    leftMat.map = nextLeft;
    leftMat.needsUpdate = true;
    if (prevLeft && prevLeft !== nextLeft && typeof prevLeft.dispose === 'function') prevLeft.dispose();
    const prevRight = rightMat.map;
    const nextRight = drawReceipt(state.rightRun, '右夹 · 并列回条');
    rightMat.map = nextRight;
    rightMat.needsUpdate = true;
    if (prevRight && prevRight !== nextRight && typeof prevRight.dispose === 'function') prevRight.dispose();

    for (const k of qKeys) {
      const active = Boolean(state.quadrants[k]);
      qLeds[k].material.color.set(active ? qOnHex[k] : qOffHex);
      qLeds[k].material.emissiveIntensity = active ? 1.45 : 0.02;
    }
    if (state.epilogueStage === 'optimize' && state.quadrants.slowAcc && state.quadrants.fastAcc) {
      androidPhone.visible = true;
    }
  }

  function refreshCue() {
    if (state.epilogueStage === 'shock') {
      engine.setPrimaryCue(dispatchShell);
    } else if (state.epilogueStage === 'optimize') {
      if (!state.quadrants.fastAcc) {
        if (!state.optimized) engine.setPrimaryCue(latencyShell);
        else if (!state.deepLabJoined) engine.setPrimaryCue(deepLabModule);
        else engine.setPrimaryCue(dispatchShell);
      } else {
        engine.setPrimaryCue(androidPhone);
      }
    } else if (state.epilogueStage === 'ringing') {
      engine.setPrimaryCue(phoneShell);
    } else if (state.epilogueStage === 'answered') {
      engine.setPrimaryCue(noiseChipUnit);
    } else {
      engine.setPrimaryCue(null);
    }
  }

  engine.registerInteractable(dispatchShell, {
    id: 'android.dispatch',
    name: '在线语音发件杆',
    label: '拉动发送单次在线实时语音请求',
    gesture: 'pull',
    handSide: 'right',
    onActivate: () => {
      if (state.epilogueStage !== 'shock' && state.epilogueStage !== 'optimize') return;
      state.leverTarget = state.leverTarget < 0 ? 0.36 : -0.34;
      const errors = state.lowErrorModel ? 18 : 23;
      const elapsed = (state.optimized && state.deepLabJoined)
        ? 0.32
        : state.optimized
          ? 1.1
          : state.deepLabJoined
            ? 1.2
            : 3.2; // Two teams united hit 10x speedup (0.32s <= 0.5s)!
      const ev = evaluate(errors, 100, elapsed, 0.5);
      const run = { ...ev, optimized: state.optimized, deepLabJoined: state.deepLabJoined, lowErrorModel: state.lowErrorModel, elapsed };
      const qKey = `${ev.timePass ? 'fast' : 'slow'}${ev.accuracyPass ? 'Acc' : 'Err'}`;
      state.quadrants[qKey] = true;
      if (ev.timePass && ev.accuracyPass) state.passedRun = run;
      const gateColorHex = !ev.timePass ? '#B83226' : (ev.accuracyPass ? '#2E7D4F' : '#A86A28');
      const headerMat = trackShell.userData.headerMat;
      if (headerMat) {
        headerMat.color.set(gateColorHex);
        headerMat.emissive.set(gateColorHex);
        headerMat.emissiveIntensity = 1.15;
        state.gateFlashPulse = 1.0;
      }
      engine.audio.playCue('lever_clack');
      engine.audio.playCue(!ev.timePass ? 'mismatch_bump' : 'tile_snap');
      state.slipProgress = 0;
      state.slipTarget = ev.timePass ? 0.40 : 0.90;

      if (!state.leftRun) {
        state.leftRun = run;
        state.epilogueStage = 'optimize';
        // Keep shotStage='shock' (5A) on this peak discovery moment until player touches optimize controls!
        if (!ev.timePass) {
          state.shotStage = 'shock';
          engine.emit('android.prototype_missed_deadline', run);
          state.subtitle = '越过0.5s演示红线迟到！原书载18%原型对实时请求慢约十倍。拨优化杆对比。';
        }
      } else {
        state.rightRun = run;
        state.epilogueStage = 'optimize';
        state.shotStage = 'optimize';
        engine.emit('android.quadrant_tested', run);
        const doneCount = Object.values(state.quadrants).filter(Boolean).length;
        const canLaunch = state.quadrants.slowAcc && state.quadrants.fastAcc;
        const thisPassedBoth = ev.timePass && ev.accuracyPass;
        if (thisPassedBoth) {
          state.subtitle = `两队联合达标（模拟提速10倍，已测${doneCount}/4）！可换卡对比或点右下测试机上线。`;
        } else if (state.optimized && !state.deepLabJoined && ev.accuracyPass) {
          state.subtitle = '语音组单独优化模拟仍达1.1s（未过0.5s），点左前总部深度学习实验室模块联席加速！';
        } else if (!state.optimized && state.deepLabJoined && ev.accuracyPass) {
          state.subtitle = '仅接总部模块模拟仍达1.2s（未过0.5s），拨左杆配合语音组联合优化！';
        } else if (canLaunch) {
          state.subtitle = `本轮${ev.timePass ? '准点' : '迟到'}且${ev.accuracyPass ? '准确' : '词错超标'}（已测${doneCount}/4）；先前18%已达标，可点右下测试机上线。`;
        } else {
          state.subtitle = `本轮${ev.timePass ? '准点' : '迟到'}且${ev.accuracyPass ? '准确' : '词错超标'}（已测${doneCount}/4）。继续切换验证准点达标。`;
        }
      }
      refreshCards();
      refreshCue();
    }
  });

  engine.registerInteractable(latencyShell, {
    id: 'android.toggle_latency',
    name: '语音组优化拨杆',
    label: '在原型直连与语音组流式优化间切换',
    onActivate: () => {
      if (state.epilogueStage === 'shock') {
        state.subtitle = '请先拉动发件杆，测试 18% 原型直连的首次实时响应。';
        return;
      }
      if (state.epilogueStage !== 'optimize') return;
      state.shotStage = 'optimize';
      state.optimized = !state.optimized;
      latencyShell.userData.setAlt(state.optimized);
      engine.audio.playCue('lever_clack');
      // ZERO 0.32s spoiler!
      state.subtitle = state.optimized
        ? '已切至语音组优化；若未过0.5s，可再接入总部深度学习实验室联合加速模块。'
        : '已切回原始原型直连配置，拉发件杆测试。';
      refreshCue();
    }
  });

  engine.registerInteractable(deepLabModule, {
    id: 'android.toggle_deep_lab',
    name: '总部深度学习实验室联合加速模块',
    label: '接入或拔出加州总部新建深度学习实验室联合加速模块',
    gesture: 'place',
    handSide: 'left',
    onActivate: () => {
      if (state.epilogueStage === 'shock') {
        engine.hands?.resetForScene();
        state.subtitle = '请先拉发件杆测原型首次响应，再请总部深度学习实验室联席介入。';
        return;
      }
      if (state.epilogueStage !== 'optimize') return;
      state.shotStage = 'optimize';
      state.deepLabJoined = !state.deepLabJoined;
      deepLabModule.userData.setEngaged?.(state.deepLabJoined);
      engine.audio.playCue('tile_snap');
      engine.emit('android.deep_lab_toggled', { joined: state.deepLabJoined });
      state.subtitle = state.deepLabJoined
        ? '已接入加州总部新建深度学习实验室（含Hinton门生）联合加速模块！'
        : '已拔出总部深度学习实验室联合加速模块。';
      refreshCue();
    }
  });

  engine.registerInteractable(modelBay, {
    id: 'android.toggle_model',
    name: '声学模型卡匣插槽',
    label: '抽换 18% 新模型与 23% 旧基线',
    onActivate: () => {
      if (state.epilogueStage === 'shock') {
        state.subtitle = '请先用 18% 新模型拉动发件杆，观察原型直连的首次表现。';
        return;
      }
      if (state.epilogueStage !== 'optimize') return;
      state.shotStage = 'optimize';
      state.lowErrorModel = !state.lowErrorModel;
      engine.audio.playCue('slide_click');
      refreshCards();
      state.subtitle = `已换入${state.lowErrorModel ? '18%新模型' : '23%旧基线'}，拉发件杆验证四组合。`;
    }
  });

  engine.registerInteractable(androidPhone, {
    id: 'android.enter_epilogue',
    name: '2012 Android 语音原型测试机',
    label: '封存达标核验并上线 Android 语音',
    gesture: 'pickup',
    onActivate: () => {
      if (!androidPhone.visible) return;
      if (!state.phoneInspected) {
        state.phoneInspected = true;
        state.shotStage = 'phone_inspect';
        engine.audio.playCue('switch_click');
        if (androidPhone.userData.screenMat) androidPhone.userData.screenMat.emissiveIntensity = 0.78;
        engine.director.applyBeatShot('insert', { fov_deg: 36, pitch_deg: -36, distance_m: 0.56, roll_deg: 0 }, {
          pos: [0.38, 1.12, 0.72],
          lookAt: [0.38, deskY + 0.08, 0.30]
        });
        engine.hands?.resetForScene();
        state.subtitle = '2012年Android语音测试机：两队联手不到六个月已备妥。再点手机静默上线。';
        return;
      }
      state.epilogueStage = 'ringing';
      state.shotStage = 'ringing';
      androidPhone.visible = false;
      // 5C pure framing: hide 5A/5B left-side rig cleanly so zero track sliver appears in ringing/epilogue shots!
      trackShell.visible = false;
      carrierShell.visible = false;
      rigPlinth.visible = false;
      dispatchShell.visible = false;
      latencyShell.visible = false;
      deepLabModule.visible = false;
      modelBay.visible = false;
      leftClip.visible = false;
      rightClip.visible = false;
      // Keep noiseChipUnit hidden AND phone LCD neutral until player actually answers the phone!
      noiseChipUnit.visible = false;
      setPhoneLcd('INCOMING CALL', 'LINE 1 · RINGING');
      phoneShell.userData.setRinging?.(true, 1.9);
      engine.audio.playCue('phone_ring');
      engine.emit('android.epilogue_started', {});
      engine.director.applyBeatShot('insert', { fov_deg: 36, pitch_deg: -45, distance_m: 0.84, roll_deg: 0 }, {
        pos: [0.65, 1.38, 0.58],
        lookAt: [0.63, deskY + 0.02, -0.02]
      });
      engine.hands?.resetForScene();
      state.subtitle = '两队联手不到六个月静默上线Android语音，桌右电话骤然响起。拿起听筒。';
      refreshCue();
    }
  });

  engine.registerInteractable(phoneShell, {
    id: 'android.answer_phone',
    name: '办公电话',
    label: '拿起听筒接听来电',
    onActivate: () => {
      if (state.epilogueStage === 'shock') {
        engine.hands?.resetForScene();
        state.subtitle = '电话尚未响起。请先拉动发件杆，发送首次在线实时语音请求。';
        return;
      }
      if (state.epilogueStage === 'optimize') {
        engine.hands?.resetForScene();
        state.subtitle = '请先完成实时与准确率核验，再点右下Android测试机上线。';
        return;
      }
      if (state.epilogueStage !== 'ringing') {
        engine.hands?.resetForScene();
        return;
      }
      state.epilogueStage = 'answered';
      state.shotStage = 'answered';
      noiseChipUnit.visible = true;
      setPhoneLcd('LINE 1 · IN CALL', '00:18 · SPEAKER');
      const immediate = Boolean(engine.captureMode || engine.reducedMotion);
      if (immediate) {
        state.phonePickupProgress = 1;
        state.phonePickingUp = false;
        phoneShell.userData.setOffHook?.(true);
      } else {
        state.phonePickingUp = true;
        state.phonePickupProgress = 0.01;
        phoneShell.userData.setHandsetPickupProgress?.(0.01);
      }
      phoneShell.userData.setRinging?.(false);
      engine.audio.playCue('phone_pickup');
      engine.emit('android.epilogue_completed', {});
      state.subtitle = '降噪芯片商来电称新版上线后芯片不再提升识别准确率。拨右侧开关查看教学对照。';
      refreshCue();
    }
  });

  engine.registerInteractable(noiseChipUnit, {
    id: 'android.toggle_noise_chip',
    name: '降噪芯片对照开关台（教学演示）',
    label: '切换降噪芯片与真实噪声场景，对比旧系统与新网络差异',
    gesture: 'press',
    onActivate: () => {
      if (state.epilogueStage !== 'answered' && state.epilogueStage !== 'realized') return;
      state.interactions++;
      if (!state.noiseChipToggled) {
        state.noiseChipOn = false;
        state.noiseChipToggled = true;
        state.testedScenarios[state.noiseScenarioIdx] = true;
        state.epilogueStage = 'realized';
        state.shotStage = 'realized';
        engine.audio.playCue('rack_hum');
        setPhoneLcd('CHAPTER 04', 'COMPLETE · END');
        refreshNoiseChipScreen();
        engine.emit('android.noise_chip_tested', { on: state.noiseChipOn, scenario: NOISE_SCENARIOS[state.noiseScenarioIdx].name });
        state.subtitle = '街头风噪关闭芯片后新网仍听清！再点开关可切换车内与咖啡馆实景，本章完结。';
      } else {
        state.noiseScenarioIdx = (state.noiseScenarioIdx + 1) % NOISE_SCENARIOS.length;
        state.noiseChipOn = false;
        state.testedScenarios[state.noiseScenarioIdx] = true;
        engine.audio.playCue('switch_click');
        refreshNoiseChipScreen();
        const sc = NOISE_SCENARIOS[state.noiseScenarioIdx];
        const oldErr = Math.round(compare(sc.ref, sc.oldOff).rate * 100);
        const testedCount = state.testedScenarios.filter(Boolean).length;
        engine.emit('android.noise_chip_tested', { on: state.noiseChipOn, scenario: sc.name });
        state.subtitle = `切至【${sc.name}】无芯片对比（${testedCount}/3）：旧系统错${oldErr}%，新网络稳健听清。`;
      }
      refreshCue();
    }
  });

  refreshCards();

  return {
    id: 'android',
    era,
    title: '2011 秋 · 山景城在线核验台',
    role: 'Vincent Vanhoucke',
    root,
    enter({ immediate = false } = {}) {
      engine.setProtagonist('vanhoucke');
      engine.director.applyBeatShot('work', { fov_deg: 42, pitch_deg: -15, distance_m: 1.64, roll_deg: 0 }, {
        pos: [0.31, 1.32, 1.36], lookAt: [-0.02, deskY + 0.11, -0.05], immediate
      });
      refreshCue();
    },
    getHud() {
      const inEpilogue = state.epilogueStage === 'ringing' || state.epilogueStage === 'answered' || state.epilogueStage === 'realized';
      const shotMap = {
        standby: '分镜 5A · 在线实时核验',
        shock: '分镜 5A · 在线红线撞墙',
        optimize: '分镜 5B · 四象限联调优化',
        phone_inspect: '分镜 5B · Android 测试机特写',
        ringing: '分镜 5C · 静默上线来电特写',
        answered: '分镜 5C · 降噪芯片教学对照',
        realized: '分镜 5C · 终幕顿悟'
      };
      return {
        sceneTitle: inEpilogue ? '不到六个月后 · 静默上线与来电尾声' : '2011 年秋 · Google 山景城 · 在线核验台',
        role: inEpilogue ? '视角：Vanhoucke（两队静默上线后接听来电）' : '视角：Vanhoucke（微软与 IBM 也在推进，力争抢先）',
        actTag: '第五幕 · 实时门槛与回响',
        shotTag: shotMap[state.shotStage] || shotMap.standby,
        subtitle: state.subtitle,
        chapterComplete: state.epilogueStage === 'realized',
        l1: `当前配置：${(state.optimized && state.deepLabJoined) ? '两队联合优化(模拟0.32s)' : state.optimized ? '仅语音组优化(模拟1.1s)' : state.deepLabJoined ? '仅总部模块(模拟1.2s)' : '原型直连(模拟3.2s，慢10倍)'} × ${state.lowErrorModel ? '新模型(18%)' : '旧基线(23%)'} | 教学阈值：错词 ≤20% 且耗时 ≤0.5s | 已测象限：${Object.values(state.quadrants).filter(Boolean).length}/4`,
        l2: '出处：《Genius Makers》（Cade Metz，Dutton，2021）第 70 页。Google 得知微软与 IBM 也在推进同类技术而力争抢先，Vanhoucke 团队与加州总部新建深度学习实验室（含另一位 Hinton 门生）在不到六个月内静默推上全球 Android 在线语音服务（“2012”系据2011年秋起“不到六个月”推算）。0.5s、≤20%、3.2s/1.1s/1.2s/0.32s 与降噪芯片对照词串均为依据 p.70（原型慢约十倍；两队联手攻关；供应商致电称芯片不再提升准确率、新网络在芯片无法清噪处尤为有效）的教学重构；电话仅用铃声与字幕转述，无拟声人声。'
      };
    },
    getState: () => ({
      ...state,
      noiseChipVisible: noiseChipUnit.visible,
      phoneLcd: currentPhoneLcd,
      chapterComplete: state.epilogueStage === 'realized'
    }),
    update(dt) {
      if (Math.abs(state.slipProgress - state.slipTarget) > 0.005) {
        state.slipProgress += (state.slipTarget - state.slipProgress) * Math.min(1, dt * 3.5);
        carrierMesh.position.z = -0.22 + state.slipProgress * 0.48;
      }
      const p = dispatchShell.userData.pivot;
      if (p) p.rotation.x += (state.leverTarget - p.rotation.x) * Math.min(1, dt * 8);
      if (state.gateFlashPulse > 0) {
        state.gateFlashPulse = Math.max(0, state.gateFlashPulse - dt * 1.8);
        const headerMat = trackShell.userData.headerMat;
        if (headerMat) {
          headerMat.emissiveIntensity = engine.reducedMotion ? 0.30 : (0.30 + state.gateFlashPulse * 0.85);
        }
      }
      if (state.phonePickingUp) {
        state.phonePickupProgress = Math.min(1, state.phonePickupProgress + dt / 0.68);
        phoneShell.userData.setHandsetPickupProgress?.(state.phonePickupProgress);
        if (state.phonePickupProgress >= 1) state.phonePickingUp = false;
      }
      if (state.epilogueStage === 'ringing') {
        state.ringTime += dt;
        const pulse = Math.sin(state.ringTime * 14) > 0 ? 1.9 : 0.35;
        phoneShell.userData.setRinging?.(true, pulse);
        if (phoneShell.userData.handset && !engine.reducedMotion) {
          phoneShell.userData.handset.rotation.z = Math.sin(state.ringTime * 36) * 0.025;
        }
      } else {
        phoneShell.userData.setRinging?.(false);
      }
    }
  };
}
