// app/src/chapter/scenes/android.mjs — Scene 4: Era-D Tech Campus Glass Room + Launch Verification & Epilogue Phone
import {
  createLightRig,
  createRoleMaterial,
  createSemanticShell,
  createWorldTextTexture
} from '../../../vendor/book-style-kit/index.mjs';
import { evaluate } from '../../sim/gates.mjs';
import { buildRoomShell } from './room-shell.mjs';
import {
  buildDispatchTrack,
  buildSlottedLever,
  buildToggleSwitch,
  buildReceiptClipboard,
  buildOfficeTelephone,
  buildPenCupAndNotepad,
  buildAngledCardStand
} from '../props.mjs';

export function buildAndroidScene(engine) {
  const { THREE } = engine;
  const era = 'D';
  const root = createSemanticShell(THREE, 'scene.android', { era });
  createLightRig(THREE, root, 'campus_interior', era);
  // Authentic Era-D modern glass-partition tech campus room (matching ref-android-work.png!)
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
    lowErrorModel: true,
    leverTarget: -0.34,
    leftRun: null,
    rightRun: null,
    epilogueStage: 'testing',
    slipProgress: 0,
    slipTarget: 0,
    gatePulse: 0,
    penPulse: 0,
    padPulse: 0,
    leftClipPulse: 0,
    rightClipPulse: 0,
    interactions: 0,
    subtitle: '2011–2012 · Android 上线核验台（Vanhoucke）：可拉动发件杆、切换拨杆与模型卡，也可点按红线截止闸、双夹板、笔筒、记事本与请求纸条探索。'
  };

  // Unified machined dark-anodized instrument sub-plate tying toggle, lever & dispatch track into one cohesive lab rig!
  const rigPlinth = new THREE.Group();
  const plinthPlate = new THREE.Mesh(
    new THREE.BoxGeometry(0.60, 0.005, 0.30),
    createRoleMaterial(THREE, 'metal.painted_steel', era)
  );
  plinthPlate.position.set(-0.12, deskY + 0.0025, 0.19);
  plinthPlate.receiveShadow = true;
  plinthPlate.castShadow = true;
  rigPlinth.add(plinthPlate);
  const chromeBoltMat = createRoleMaterial(THREE, 'metal.chrome', era);
  for (const bx of [-0.40, 0.16]) {
    for (const bz of [0.06, 0.32]) {
      const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.0055, 0.0055, 0.004, 10), chromeBoltMat);
      bolt.position.set(bx, deskY + 0.006, bz);
      rigPlinth.add(bolt);
    }
  }
  root.add(rigPlinth);

  const trackShell = buildDispatchTrack(THREE, era);
  trackShell.position.set(0.08, deskY + 0.004, 0.02);
  root.add(trackShell);

  // Thin 3mm dead-matte archival paper request slip with bold high-contrast ink (zero specular glare washout!)
  const carrierShell = createSemanticShell(THREE, 's4.slip_carrier', { era });
  const slipTex = createWorldTextTexture(THREE, ['REQ #402', '在线语音请求'], {
    typeRole: 'type.typewriter', era, width: 240, height: 140, bg: '#EAE3D2', fg: '#060504', accent: '#3D0A06', fontSize: 34, padding: 10, align: 'center'
  });
  const slipMat = createRoleMaterial(THREE, 'paper.card.matte', era, { map: slipTex });
  slipMat.roughness = 0.99;
  const carrierMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.122, 0.0038, 0.090),
    slipMat
  );
  carrierMesh.position.set(0.08, deskY + 0.019, -0.22);
  carrierMesh.rotation.x = 0.04;
  carrierMesh.castShadow = true;
  carrierShell.add(carrierMesh);
  root.add(carrierShell);

  const dispatchShell = buildSlottedLever(THREE, { id: 's4.dispatch_lever', era, handleRole: 'metal.chrome', label: '发件杆' });
  dispatchShell.position.set(-0.11, deskY + 0.004, 0.20);
  root.add(dispatchShell);

  const latencyShell = buildToggleSwitch(THREE, { id: 's4.latency_lever', era, labelTop: '未优化原型', labelBottom: '联合优化', housingRole: 'metal.brushed.machined' });
  latencyShell.position.set(-0.33, deskY + 0.004, 0.21);
  root.add(latencyShell);

  // Angled matte display plaque laterally left (zero glare, zero collision!)
  const modelMat = createRoleMaterial(THREE, 'paper.card.matte', era, { noProcedural: true });
  const modelShell = buildAngledCardStand(THREE, {
    id: 's4.model_slot', era, width: 0.25, depth: 0.11, tilt: 0.38,
    cardMat: modelMat, baseRole: 'metal.painted_steel'
  });
  modelShell.position.set(-0.61, deskY, 0.19);
  root.add(modelShell);

  const stationery = buildPenCupAndNotepad(THREE, era);
  stationery.position.set(0.39, deskY, -0.32);
  root.add(stationery);

  const leftMat = createRoleMaterial(THREE, 'paper.card.matte', era, { noProcedural: true });
  const leftClip = buildReceiptClipboard(THREE, { id: 's4.receipt_left', era, paperMat: leftMat });
  leftClip.position.set(-0.60, deskY, -0.10);
  leftClip.rotation.y = 0.28;
  root.add(leftClip);

  const rightMat = createRoleMaterial(THREE, 'paper.card.matte', era, { noProcedural: true });
  const rightClip = buildReceiptClipboard(THREE, { id: 's4.receipt_right', era, paperMat: rightMat });
  rightClip.position.set(-0.34, deskY, -0.16);
  rightClip.rotation.y = 0.20;
  root.add(rightClip);

  // Crisp angled matte epilogue card with deep oxblood-charcoal ink (zero salmon-pink washout!)
  const epTex = createWorldTextTexture(THREE, ['收起回条 · 进入上线尾声', '（区分教学试错与史实）'], {
    typeRole: 'type.body_print', era, width: 420, height: 140, bg: '#DFD2B6', fg: '#14110E', accent: '#6E1E17', fontSize: 27, padding: 16
  });
  const epilogueTray = buildAngledCardStand(THREE, {
    id: 's4.epilogue_tray', era, width: 0.35, depth: 0.12, tilt: 0.34,
    cardMat: createRoleMaterial(THREE, 'paper.card.envelope', era, { map: epTex }),
    baseRole: 'metal.painted_steel'
  });
  epilogueTray.position.set(0.49, deskY, 0.22);
  root.add(epilogueTray);

  const phoneShell = buildOfficeTelephone(THREE, era);
  phoneShell.position.set(0.50, deskY, -0.05);
  phoneShell.rotation.y = -0.22;
  root.add(phoneShell);

  function refreshCards() {
    modelMat.map = createWorldTextTexture(THREE, [
      '模型卡槽（点击切换）',
      state.lowErrorModel ? '低错新模型 (18%)' : '高错旧模型 (23%)'
    ], { typeRole: 'type.typewriter', era, width: 320, height: 120, bg: '#F2EEE4', fg: '#1A1714', fontSize: 25 });
    modelMat.needsUpdate = true;

    const drawReceipt = (run, label) => {
      const lines = run ? [
        label,
        `配置：${run.optimized ? '联合优化' : '未优化原型'}`,
        `词错率：${Math.round(run.rate * 100)}% (${run.accuracyPass ? '准' : '错'})`,
        `耗时：${run.elapsed}s / 0.5s`,
        run.timePass ? '✓ 红线内及时' : '✕ 越线迟到！'
      ] : [label, '待发送在线请求', '（网络服务非本地）'];
      return createWorldTextTexture(THREE, lines, {
        typeRole: 'type.typewriter', era, width: 360, height: 380, bg: '#F5F2EA', fg: '#1A1714', accent: run && !run.timePass ? '#A83226' : '#24583B', fontSize: 26, stamp: '在线示意'
      });
    };
    leftMat.map = drawReceipt(state.leftRun, '左夹 · 首张回条');
    leftMat.needsUpdate = true;
    rightMat.map = drawReceipt(state.rightRun, '右夹 · 并列回条');
    rightMat.needsUpdate = true;
  }

  engine.registerInteractable(dispatchShell, {
    id: 'android.dispatch',
    label: '拉动发件杆发送单次在线网络请求',
    onActivate: () => {
      state.leverTarget = state.leverTarget < 0 ? 0.36 : -0.34;
      const errors = state.lowErrorModel ? 18 : 23;
      const elapsed = state.optimized ? 0.32 : 2.4;
      const ev = evaluate(errors, 100, elapsed, 0.5);
      const run = { ...ev, optimized: state.optimized, lowErrorModel: state.lowErrorModel, elapsed };
      engine.audio.playCue('lever_clack');
      state.slipProgress = 0;
      state.slipTarget = ev.timePass ? 0.40 : 0.90;
      if (!state.leftRun) {
        state.leftRun = run;
        if (!ev.timePass) {
          engine.emit('android.prototype_missed_deadline', run);
          state.subtitle = '纸条越过红线迟到了！即使词错率已降至 18%，未优化原型对在线实时请求仍慢约十倍。请切换“在线时延条件拨杆”与“模型卡槽”验证四种组合。';
        }
      } else {
        state.rightRun = run;
        engine.emit('android.quadrant_tested', run);
        const q = `${ev.timePass ? '快' : '慢'}且${ev.accuracyPass ? '准' : '错'}`;
        state.subtitle = `并列回条已更新（${q}：错词 ${Math.round(ev.rate * 100)}%，耗时 ${elapsed}s）。可继续试出全部四组合，或点击“收起回条”进入数月后上线尾声。`;
      }
      refreshCards();
    }
  });

  engine.registerInteractable(latencyShell, {
    id: 'android.toggle_latency',
    label: '切换在线时延条件拨杆（未优化原型 vs 联合优化上线配置）',
    onActivate: () => {
      state.optimized = !state.optimized;
      latencyShell.userData.setAlt(state.optimized);
      engine.audio.playCue('lever_clack');
      state.subtitle = `时延条件已切至：${state.optimized ? '联合优化上线配置（两支团队近六个月优化后阶段对照）' : '未优化原型在线请求（慢约十倍）'}。拉动发件杆重发同一词串。`;
    }
  });

  engine.registerInteractable(modelShell, {
    id: 'android.toggle_model',
    label: '切换准确率模型卡（低错新模型 18% / 高错旧模型 23%）',
    onActivate: () => {
      state.lowErrorModel = !state.lowErrorModel;
      engine.audio.playCue('paper_flip');
      refreshCards();
      state.subtitle = `模型卡已切换为：${state.lowErrorModel ? '低错新模型（18%）' : '高错旧模型（23%）'}。拉动发件杆观察准确率与时延独立变化。`;
    }
  });

  engine.registerInteractable(epilogueTray, {
    id: 'android.enter_epilogue',
    label: '收起回条，经“数月后上线尾声”转场接听电话',
    onActivate: () => {
      state.epilogueStage = 'ringing';
      engine.audio.playCue('phone_ring');
      engine.emit('android.epilogue_started', {});
      state.subtitle = '［数月后上线尾声 · 史实转场］Vanhoucke 的语音团队与加州总部同期新建的深度学习实验室合作不到六个月，将技术推向 Android 在线语音服务（独立于桌面教学试错）。桌上电话响了——点击右侧黑色听筒接听。';
    }
  });

  engine.registerInteractable(phoneShell, {
    id: 'android.answer_phone',
    label: '拿起听筒查看降噪芯片供应商来电字幕转述',
    onActivate: () => {
      state.epilogueStage = 'answered';
      const hs = phoneShell.userData.handset;
      if (hs) {
        hs.position.set(-0.08, 0.165, 0.03);
        hs.rotation.set(-0.18, 0.25, 0.42);
      }
      engine.audio.playCue('paper_flip');
      engine.emit('android.epilogue_completed', {});
      state.subtitle = '［来电字幕转述 · 无拟声人声］Android 手机降噪芯片供应商致电 Vanhoucke，称其芯片不再提升语音识别表现；Vanhoucke 意识到新神经网络已在真实噪声中学会识别语音。——全章完（依据《Genius Makers》，Cade Metz，Dutton，2021，第 60–70 页教学重构）。';
    }
  });

  // Rich tactile prop interactions on Android launch workbench!
  if (trackShell.userData.gateGroup) {
    engine.registerInteractable(trackShell.userData.gateGroup, {
      id: 'android.deadline_gate',
      label: '查验红线截止闸（0.5s 在线时延门槛）',
      onActivate: () => {
        state.gatePulse = 1.0;
        state.interactions++;
        engine.audio.playCue('slide_click');
        engine.emit('android.gate_inspected', {});
        state.subtitle = '0.5 秒在线红线（p.70）：手机端 Android 语音识别依赖云端实时返回；未优化原型虽然词错率降至 18%，却比上线实时门槛慢约十倍。';
      }
    });
  }

  engine.registerInteractable(carrierShell, {
    id: 'android.slip_carrier',
    label: '查看轨道内的 REQ #402 在线语音请求纸条',
    onActivate: () => {
      state.interactions++;
      engine.audio.playCue('tile_snap');
      state.subtitle = `REQ #402 在线请求状态：当前装入 ${state.lowErrorModel ? '18% 低错新模型' : '23% 高错旧模型'} × ${state.optimized ? '联合优化配置（0.32s）' : '未优化原型（2.4s）'}。拉动发件杆即可重新派发。`;
    }
  });

  engine.registerInteractable(leftClip, {
    id: 'android.receipt_left',
    label: '轻翻左夹首张测试回条',
    onActivate: () => {
      state.leftClipPulse = 1.0;
      state.interactions++;
      engine.audio.playCue('paper_flip');
      state.subtitle = state.leftRun
        ? `左夹首张回条：${state.leftRun.optimized ? '联合优化' : '未优化原型'}，词错率 ${Math.round(state.leftRun.rate * 100)}%，耗时 ${state.leftRun.elapsed}s（${state.leftRun.timePass ? '按时达标' : '越线迟到'}）。`
        : '左夹为空：拉动“发件杆”发送首条在线语音请求。';
    }
  });

  engine.registerInteractable(rightClip, {
    id: 'android.receipt_right',
    label: '轻翻右夹并列对照回条',
    onActivate: () => {
      state.rightClipPulse = 1.0;
      state.interactions++;
      engine.audio.playCue('paper_flip');
      state.subtitle = state.rightRun
        ? `右夹对照回条：${state.rightRun.optimized ? '联合优化' : '未优化原型'}，词错率 ${Math.round(state.rightRun.rate * 100)}%，耗时 ${state.rightRun.elapsed}s（${state.rightRun.timePass ? '按时达标' : '越线迟到'}）。`
        : '右夹等待对照：切换“在线时延拨杆”或“模型卡槽”后再次拉动发件杆即可并列对比。';
    }
  });

  if (stationery.userData.penCupGroup) {
    engine.registerInteractable(stationery.userData.penCupGroup, {
      id: 'android.pen_cup',
      label: '轻拨桌面笔筒与签字笔',
      onActivate: () => {
        state.penPulse = 1.0;
        state.interactions++;
        engine.audio.playCue('pen_tap');
        state.subtitle = '山景城工程桌笔筒（p.70）：Vanhoucke 的语音团队与新建深度学习实验室密切合作，用不到六个月把技术推向 Android 在线服务。';
      }
    });
  }

  if (stationery.userData.notepadGroup) {
    engine.registerInteractable(stationery.userData.notepadGroup, {
      id: 'android.notepad',
      label: '翻阅 ANDROID LAUNCH LOG 记事本',
      onActivate: () => {
        state.padPulse = 1.0;
        state.interactions++;
        engine.audio.playCue('paper_flip');
        state.subtitle = '上线手记（p.70）：上线门槛需同时满足词错率 ≤ 20% 与在线响应 ≤ 0.5s；上线后还将迎来降噪芯片供应商的意外来电。';
      }
    });
  }

  refreshCards();

  return {
    id: 'android',
    era,
    title: '2011–2012 · Android 上线核验台与来电尾声',
    role: 'Vanhoucke',
    root,
    enter({ immediate = false } = {}) {
      // Genuine three-quarter right-of-center workbench POV (~12 deg yaw, matching ref-android-work.png!)
      engine.director.applyBeatShot('work', { fov_deg: 42, pitch_deg: -15, distance_m: 1.64, roll_deg: 0 }, {
        pos: [0.31, 1.32, 1.36],
        lookAt: [-0.02, deskY + 0.11, -0.05],
        immediate
      });
    },
    getHud() {
      return {
        sceneTitle: '2011–2012 · Android 上线核验台与来电尾声',
        role: '视角：Vanhoucke（在线实时响应与准确率双约束）',
        subtitle: state.subtitle,
        l1: `当前配置：${state.optimized ? '联合优化上线(0.32s)' : '未优化原型(2.4s)'} × ${state.lowErrorModel ? '低错新模型(18%)' : '高错旧模型(23%)'} | 阈值：错词 ≤20% 且在线耗时 ≤0.5s`,
        l2: '出处：《Genius Makers》（Cade Metz，Dutton，2021）第 70 页。手机端调用在线网络服务而非本地运行完整模型；芯片来电采用铃声加字幕转述，不使用拟声人声。'
      };
    },
    getState: () => ({ ...state }),
    update(dt) {
      if (Math.abs(state.slipProgress - state.slipTarget) > 0.005) {
        state.slipProgress += (state.slipTarget - state.slipProgress) * Math.min(1, dt * 3.5);
        carrierMesh.position.z = -0.22 + state.slipProgress * 0.48;
      }
      const p = dispatchShell.userData.pivot;
      if (p) p.rotation.x += (state.leverTarget - p.rotation.x) * Math.min(1, dt * 8);
      if (state.gatePulse > 0 && trackShell.userData.gateGroup) {
        state.gatePulse = Math.max(0, state.gatePulse - dt * 3.5);
        trackShell.userData.gateGroup.position.y = engine.reducedMotion ? 0 : Math.sin(state.gatePulse * Math.PI) * 0.009;
      }
      if (state.penPulse > 0 && stationery.userData.penGroups) {
        state.penPulse = Math.max(0, state.penPulse - dt * 3.5);
        const w = engine.reducedMotion ? 0 : Math.sin(state.penPulse * Math.PI * 2) * 0.09;
        stationery.userData.penGroups[0].rotation.z = 0.16 + w;
        stationery.userData.penGroups[1].rotation.z = -0.18 - w;
      }
      if (state.padPulse > 0 && stationery.userData.notepadGroup) {
        state.padPulse = Math.max(0, state.padPulse - dt * 3.0);
        stationery.userData.notepadGroup.position.z = engine.reducedMotion ? 0 : Math.sin(state.padPulse * Math.PI) * 0.012;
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
