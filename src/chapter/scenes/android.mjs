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
    subtitle: '2011–2012 · 山景城 Google 总部（Vanhoucke）：Google 深知微软与 IBM 也在竞速，必须抢先上线，但 Jaitly 的 18% 原型比实时请求慢约十倍！拉动发件杆体验红线迟到，再切换拨杆与模型卡，最后通过归档夹接听尾声来电。'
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

  // Pure diegetic 2012 Launch Sign-Off dossier (NO "进入上线尾声 / 区分教学试错" UI text on physical paper!)
  const epTex = createWorldTextTexture(THREE, ['LAUNCH SIGN-OFF · 2012', 'Android 语音服务上线归档夹'], {
    typeRole: 'type.body_print', era, width: 440, height: 140, bg: '#DFD2B6', fg: '#14110E', accent: '#6E1E17', fontSize: 27, padding: 16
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
    // Pure diegetic acoustic model spec plaque (NO "（点击切换）" printed on physical plaque!)
    modelMat.map = createWorldTextTexture(THREE, [
      'ACOUSTIC MODEL SPEC',
      state.lowErrorModel ? '当前装入：新模型 (18%)' : '当前装入：旧基线 (23%)'
    ], { typeRole: 'type.typewriter', era, width: 340, height: 120, bg: '#F2EEE4', fg: '#1A1714', fontSize: 24 });
    modelMat.needsUpdate = true;

    const drawReceipt = (run, label) => {
      const lines = run ? [
        label,
        `配置：${run.optimized ? '联合优化' : '未优化原型'}`,
        `词错率：${Math.round(run.rate * 100)}% (${run.accuracyPass ? '准' : '错'})`,
        `耗时：${run.elapsed}s / 0.5s`,
        run.timePass ? '✓ 红线内及时' : '✕ 越线迟到！'
      ] : [label, '接口：云端在线语音服务', '状态：待记录响应日志'];
      return createWorldTextTexture(THREE, lines, {
        typeRole: 'type.typewriter', era, width: 360, height: 380, bg: '#F5F2EA', fg: '#1A1714', accent: run && !run.timePass ? '#A83226' : '#24583B', fontSize: 26, stamp: 'ONLINE LOG'
      });
    };
    leftMat.map = drawReceipt(state.leftRun, '左夹 · 首张回条');
    leftMat.needsUpdate = true;
    rightMat.map = drawReceipt(state.rightRun, '右夹 · 并列回条');
    rightMat.needsUpdate = true;
  }

  engine.registerInteractable(dispatchShell, {
    id: 'android.dispatch',
    name: '实体发件推杆',
    label: '拉动发件杆，向云端语音服务发送单次在线请求',
    onActivate: () => {
      state.leverTarget = state.leverTarget < 0 ? 0.36 : -0.34;
      const errors = state.lowErrorModel ? 18 : 23;
      const elapsed = state.optimized ? 0.32 : 3.2;
      const ev = evaluate(errors, 100, elapsed, 0.5);
      const run = { ...ev, optimized: state.optimized, lowErrorModel: state.lowErrorModel, elapsed };
      engine.audio.playCue('lever_clack');
      state.slipProgress = 0;
      state.slipTarget = ev.timePass ? 0.40 : 0.90;
      if (!state.leftRun) {
        state.leftRun = run;
        if (!ev.timePass) {
          engine.emit('android.prototype_missed_deadline', run);
          state.subtitle = '纸条越过红线迟到了！即使词错率已降至 18%，未优化原型对在线实时请求仍慢约十倍。可切换“在线时延条件拨杆”与“声学模型卡”验证四种组合。';
        }
      } else {
        state.rightRun = run;
        engine.emit('android.quadrant_tested', run);
        const q = `${ev.timePass ? '快' : '慢'}且${ev.accuracyPass ? '准' : '错'}`;
        state.subtitle = `并列回条已更新（${q}：错词 ${Math.round(ev.rate * 100)}%，耗时 ${elapsed}s）。可继续试出全部四组合，或选中右侧“上线归档夹”进入数月后上线尾声。`;
      }
      refreshCards();
    }
  });

  engine.registerInteractable(latencyShell, {
    id: 'android.toggle_latency',
    name: '在线时延条件拨杆盒',
    label: '扳动拨杆，在“未优化原型”与“联合优化上线配置”间切换',
    onActivate: () => {
      state.optimized = !state.optimized;
      latencyShell.userData.setAlt(state.optimized);
      engine.audio.playCue('lever_clack');
      state.subtitle = `时延条件已切至：${state.optimized ? '联合优化上线配置（两支团队不到六个月优化后的教学对照：0.32s）' : '未优化原型在线请求（按原书“慢约十倍”设为教学模拟 3.2s）'}。拉动发件杆重发同一词串。`;
    }
  });

  engine.registerInteractable(modelShell, {
    id: 'android.toggle_model',
    name: '声学模型规格卡槽',
    label: '切换当前装入模型（18% 低错新模型 / 23% 高错旧基线）',
    onActivate: () => {
      state.lowErrorModel = !state.lowErrorModel;
      engine.audio.playCue('paper_flip');
      refreshCards();
      state.subtitle = `模型卡已切换为：${state.lowErrorModel ? '低错新模型（18%）' : '高错旧模型（23%）'}。拉动发件杆观察准确率与时延独立变化。`;
    }
  });

  engine.registerInteractable(epilogueTray, {
    id: 'android.enter_epilogue',
    name: '2012 Android 语音服务上线归档夹',
    label: '收起教学回条，经“数月后上线尾声”史实转场接听来电（区分教学试错与史实）',
    onActivate: () => {
      state.epilogueStage = 'ringing';
      engine.audio.playCue('phone_ring');
      engine.emit('android.epilogue_started', {});
      state.subtitle = '［数月后上线尾声 · 史实转场（p.70）］Vanhoucke 动员全组并携手加州总部同期新建的深度学习实验室（含另一位 Hinton 门生），不到六个月便将新技术静默推上全球 Android 手机，起初并未对外宣布。桌上电话响了——拿起右侧听筒接听。';
    }
  });

  engine.registerInteractable(phoneShell, {
    id: 'android.answer_phone',
    name: '桌面黑色 VoIP 办公电话',
    label: '拿起听筒，查看降噪芯片供应商来电字幕转述（无拟声人声）',
    onActivate: () => {
      state.epilogueStage = 'answered';
      const hs = phoneShell.userData.handset;
      if (hs) {
        hs.position.set(-0.08, 0.165, 0.03);
        hs.rotation.set(-0.18, 0.25, 0.42);
      }
      engine.audio.playCue('paper_flip');
      engine.emit('android.epilogue_completed', {});
      state.subtitle = '［来电字幕转述 · 无拟声人声（p.70）］为最新 Android 手机供应背景降噪芯片的小厂商致电 Vanhoucke，困惑地称其芯片“不再起作用”——不再提升语音识别表现。Vanhoucke 恍然大悟：新神经网络已强大到让专用降噪芯片过时，它自己学会了在真实噪声中听清人声。——全章完。';
    }
  });

  // Rich tactile prop interactions on Android launch workbench!
  if (trackShell.userData.gateGroup) {
    engine.registerInteractable(trackShell.userData.gateGroup, {
      id: 'android.deadline_gate',
      name: '红线截止闸（教学阈值 · 0.5s）',
      label: '查验教学核验台 0.5s 红线设定与原书 p.70“慢约十倍”上线瓶颈',
      onActivate: () => {
        state.gatePulse = 1.0;
        state.interactions++;
        engine.audio.playCue('slide_click');
        engine.emit('android.gate_inspected', {});
        state.subtitle = '实时响应红线（教学模拟口径 0.5s；原书 p.70 仅定性载明未优化原型“慢约十倍”）：手机端 Android 语音识别依赖云端在线返回，本台按 10 倍比例将未优化设为 3.2s、优化后设为 0.32s 以直观对照。';
      }
    });
  }

  engine.registerInteractable(carrierShell, {
    id: 'android.slip_carrier',
    name: 'REQ #402 在线语音请求纸条',
    label: '查看当前请求装入的模型与教学时延配置状态',
    onActivate: () => {
      state.interactions++;
      engine.audio.playCue('tile_snap');
      state.subtitle = `REQ #402 在线请求状态：当前装入 ${state.lowErrorModel ? '18% 低错新模型' : '23% 高错旧模型'} × ${state.optimized ? '联合优化配置（教学模拟 0.32s）' : '未优化原型（教学模拟 3.2s，慢 10 倍）'}。拉动发件杆即可重新派发。`;
    }
  });

  engine.registerInteractable(leftClip, {
    id: 'android.receipt_left',
    name: '左夹 · 首张在线响应回条',
    label: '轻翻左夹，读取首轮在线请求测试结果',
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
    name: '右夹 · 并列对照回条',
    label: '轻翻右夹，读取次轮对照测试结果',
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
      name: '桌面笔筒与双色签字笔',
      label: '轻拨签字笔，查看两支团队六个月联合优化背景',
      onActivate: () => {
        state.penPulse = 1.0;
        state.interactions++;
        engine.audio.playCue('pen_tap');
        state.subtitle = '两支团队秘密会师（p.70）：Jaitly 在蒙特利尔奋战的同时，加州总部正悄悄新建专职深度学习实验室（内含另一位 Hinton 门生）；两支团队联手删繁就简，不到六个月便抢在微软和 IBM 之前上线。';
      }
    });
  }

  if (stationery.userData.notepadGroup) {
    engine.registerInteractable(stationery.userData.notepadGroup, {
      id: 'android.notepad',
      name: 'ANDROID LAUNCH LOG 记事本',
      label: '翻阅上线门槛与降噪芯片来电备忘',
      onActivate: () => {
        state.padPulse = 1.0;
        state.interactions++;
        engine.audio.playCue('paper_flip');
        state.subtitle = '上线备忘（原书 p.70 载明抢先微软与 IBM 上线、原型慢约十倍、静默上线；本核验台自拟词错率 ≤ 20% 与响应 ≤ 0.5s、3.2s vs 0.32s 教学门槛用于直观演示四组合）。';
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
        l1: `当前教学模拟配置：${state.optimized ? '联合优化上线(0.32s)' : '未优化原型(3.2s，慢 10 倍)'} × ${state.lowErrorModel ? '低错新模型(18%)' : '高错旧模型(23%)'} | 教学核验阈值：错词 ≤20% 且耗时 ≤0.5s`,
        l2: '出处：《Genius Makers》（Cade Metz，Dutton，2021）第 70 页。原书 p.70 仅定性记载 Jaitly 原型处理在线实时请求“慢约十倍”并在不到六个月内联合上线；本核验台的 0.5s 红线、≤20% 门槛及 3.2s/0.32s 读数均为按 10 倍比例自拟的教学量化口径，不冒充 Google 内部 SLA。手机端调用在线网络服务而非本地运行完整模型；芯片来电采用铃声加字幕转述，不使用拟声人声。'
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
