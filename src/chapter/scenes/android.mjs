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
    subtitle: '2011–2012 · Android 上线核验台（Vanhoucke）：已装入 18% 低错模型，默认处于“未优化原型在线请求”档。拉动发件杆发送一次在线请求。'
  };

  const trackShell = buildDispatchTrack(THREE, era);
  trackShell.position.set(0.08, deskY, 0.02);
  root.add(trackShell);

  // Thin 3mm high-contrast matte archival paper request slip sliding inside the twin rails
  const carrierShell = createSemanticShell(THREE, 's4.slip_carrier', { era });
  const slipTex = createWorldTextTexture(THREE, ['REQ #402', '在线语音请求'], {
    typeRole: 'type.typewriter', era, width: 220, height: 130, bg: '#EFEBE0', fg: '#100E0C', accent: '#6E1E17', fontSize: 29, padding: 10, align: 'center'
  });
  const carrierMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.118, 0.0035, 0.088),
    createRoleMaterial(THREE, 'paper.card.matte', era, { map: slipTex })
  );
  carrierMesh.position.set(0.08, deskY + 0.015, -0.22);
  carrierMesh.castShadow = true;
  carrierShell.add(carrierMesh);
  root.add(carrierShell);

  const dispatchShell = buildSlottedLever(THREE, { id: 's4.dispatch_lever', era, handleRole: 'metal.chrome', label: '发件杆' });
  dispatchShell.position.set(-0.11, deskY, 0.20);
  root.add(dispatchShell);

  const latencyShell = buildToggleSwitch(THREE, { id: 's4.latency_lever', era, labelTop: '未优化原型', labelBottom: '联合优化', housingRole: 'metal.brushed.machined' });
  latencyShell.position.set(-0.33, deskY, 0.21);
  root.add(latencyShell);

  // Angled matte display plaque laterally left (zero glare, zero collision!)
  const modelMat = createRoleMaterial(THREE, 'paper.card.matte', era, { noProcedural: true });
  const modelShell = buildAngledCardStand(THREE, {
    id: 's4.model_slot', era, width: 0.25, depth: 0.11, tilt: 0.36,
    cardMat: modelMat, baseRole: 'metal.painted_steel'
  });
  modelShell.position.set(-0.57, deskY, 0.19);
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

  refreshCards();

  return {
    id: 'android',
    era,
    title: '2011–2012 · Android 上线核验台与来电尾声',
    role: 'Vanhoucke',
    root,
    enter({ immediate = false } = {}) {
      engine.director.applyBeatShot('work', { fov_deg: 42, pitch_deg: -15, distance_m: 1.62, roll_deg: 0 }, {
        pos: [0.09, 1.30, 1.35],
        lookAt: [0.00, deskY + 0.12, -0.05],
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
    }
  };
}
