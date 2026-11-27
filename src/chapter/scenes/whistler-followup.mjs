// app/src/chapter/scenes/whistler-followup.mjs — Scene 0 (Whistler Hotel Conference) & Scene 1 (Li Deng Study)
import {
  createLightRig,
  createRoleMaterial,
  createSemanticShell,
  createWorldTextTexture,
  createArchivalFigure
} from '../../../vendor/book-style-kit/index.mjs';
import { buildRoomShell } from './room-shell.mjs';
import { buildCoffeeCup, buildAngledCardStand } from '../props.mjs';

export function buildWhistlerScene(engine) {
  const { THREE } = engine;
  const era = 'C';
  const root = createSemanticShell(THREE, 'scene.whistler', { era });
  const rig = createLightRig(THREE, root, 'conference_hall', era);
  const { group: room, deskY, refs } = buildRoomShell(THREE, {
    era,
    architecture: 'hotel_conference',
    floorRole: 'floor.carpet',
    deskVariant: 'dark',
    blotterRole: 'fabric.upholstery.blotter',
    deskHeight: 0.76,
    hasLamp: true,
    lampPos: [-0.68, -0.28],
    lampScale: 0.86
  });
  root.add(room);

  // Seated colleague across the hotel conference table
  const colleague = createArchivalFigure(THREE, {
    id: 's0.colleague_figure',
    era,
    skinIndex: 0,
    hairIndex: 2,
    clothesRole: 'fabric.suit',
    glasses: true,
    expression: 'attentive',
    posture: 'sit',
    hairStyle: 'parted'
  });
  colleague.position.set(0.28, 0, -0.76);
  colleague.rotation.y = -0.18;
  root.add(colleague);

  // Framed wooden hotel banquet chair behind colleague (not a bare grey slab!)
  const chairGroup = new THREE.Group();
  chairGroup.position.set(0.26, 0, -0.94);
  chairGroup.rotation.y = -0.18;
  const chairWood = createRoleMaterial(THREE, 'wood.varnished', era, { variant: 'dark' });
  const chairPad = createRoleMaterial(THREE, 'fabric.upholstery', era, { noProcedural: true });
  for (const cx of [-0.22, 0.22]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.018, 1.04, 10), chairWood);
    post.position.set(cx, 0.52, 0);
    chairGroup.add(post);
  }
  const topRail = new THREE.Mesh(new THREE.BoxGeometry(0.47, 0.042, 0.036), chairWood);
  topRail.position.set(0, 1.03, 0);
  chairGroup.add(topRail);
  const backCushion = new THREE.Mesh(new THREE.BoxGeometry(0.40, 0.36, 0.055), chairPad);
  backCushion.position.set(0, 0.82, 0.015);
  backCushion.castShadow = true;
  chairGroup.add(backCushion);
  root.add(chairGroup);

  // Sculpted warm stoneware ceramic coffee cup with recessed saucer & dark coffee liquid
  const mug = buildCoffeeCup(THREE, era);
  mug.position.set(-0.44, deskY, 0.14);
  root.add(mug);

  // Restrained Era-C archival conference folder & brass-clipped fountain pen grouped for tactile interaction
  const folderGroup = new THREE.Group();
  const refFolder = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.009, 0.30), createRoleMaterial(THREE, 'paper.card.folder_video', era));
  refFolder.position.set(0.42, deskY + 0.007, 0.10);
  refFolder.rotation.y = -0.14;
  refFolder.castShadow = true;
  folderGroup.add(refFolder);
  const penBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.0045, 0.004, 0.14, 10), createRoleMaterial(THREE, 'plastic.matte_black.phone_handset', era));
  penBarrel.rotation.z = Math.PI / 2;
  penBarrel.rotation.y = 0.28;
  penBarrel.position.set(0.41, deskY + 0.016, 0.18);
  folderGroup.add(penBarrel);
  root.add(folderGroup);

  const state = {
    marked: false,
    lampOn: true,
    mugPulse: 0,
    nodPulse: 0,
    penPulse: 0,
    interactions: 0,
    subtitle: '2008 年 12 月 · 惠斯勒研讨会：会场灯光渐暗。可点按桌上台灯、咖啡杯、同行、会议夹探索细节，或点击联系纸片记下疑问进入下一幕。'
  };
  const baseDeskPoolIntensity = rig.deskPool.intensity;

  // Crisp matte contact slip mounted on low angled stand (zero washout, razor-sharp!)
  const slipTex = createWorldTextTexture(THREE, [
    '惠斯勒会后联系纸片',
    '深度学习用于语音识别？',
    '［点击：背面勾下疑问］'
  ], { typeRole: 'type.handwriting', era, width: 420, height: 220, bg: '#EFE8D8', fg: '#14110E', accent: '#1E3C5E', fontSize: 31, padding: 24 });
  const slipShell = buildAngledCardStand(THREE, {
    id: 's0.contact_slip', era, width: 0.36, depth: 0.19, tilt: 0.30,
    cardMat: createRoleMaterial(THREE, 'paper.card.matte', era, { map: slipTex }),
    baseRole: 'wood.varnished'
  });
  slipShell.position.set(0.02, deskY + 0.002, 0.09);
  root.add(slipShell);

  engine.registerInteractable(slipShell, {
    id: 'whistler.pocket_slip',
    label: '在联系纸片背面勾下疑问“实验室外能否成立？”并进入下一幕',
    onActivate: () => {
      state.marked = true;
      engine.audio.playCue('paper_flip');
      engine.emit('whistler.slip_pocketed', {});
      state.subtitle = '已记下疑问“实验室外能否成立？”并收入口袋，转场至数月后的工作桌。';
      setTimeout(() => engine.switchScene('followup'), engine.captureMode ? 10 : 380);
    }
  });

  if (refs.lamp) {
    engine.registerInteractable(refs.lamp, {
      id: 'whistler.toggle_lamp',
      label: '按动研讨桌台灯黄铜开关',
      onActivate: () => {
        const on = refs.lamp.userData.toggle();
        state.lampOn = on;
        state.interactions++;
        rig.deskPool.intensity = on ? baseDeskPoolIntensity : 0.0;
        engine.audio.playCue('switch_click');
        engine.emit('whistler.lamp_toggled', { on });
        state.subtitle = on
          ? '咔哒——暖黄台灯重新亮起，照亮会后留下的联系纸片。'
          : '咔哒——关闭台灯，酒店会场陷入低照度余光。再点一次可重新开启。';
      }
    });
  }

  engine.registerInteractable(mug, {
    id: 'whistler.coffee_cup',
    label: '轻端研讨会咖啡杯',
    onActivate: () => {
      state.mugPulse = 1.0;
      state.interactions++;
      engine.audio.playCue('ceramic_clink');
      engine.emit('whistler.mug_checked', {});
      state.subtitle = '2008 年 12 月惠斯勒会场：咖啡已微凉。刚听完关于深层神经网络用于语音识别的报告，邓力仍在反复权衡。';
    }
  });

  engine.registerInteractable(colleague, {
    id: 'whistler.colleague',
    label: '向对坐的与会学者致意（查看时代背景）',
    onActivate: () => {
      state.nodPulse = 1.0;
      state.interactions++;
      engine.audio.playCue('paper_flip');
      engine.emit('whistler.colleague_greeted', {});
      state.subtitle = '会后交流（p.60–61）：多伦多团队带来神经网络语音识别的初步结果，但 2008 年主流语音学者普遍对神经网络仍持怀疑态度。';
    }
  });

  engine.registerInteractable(folderGroup, {
    id: 'whistler.folder_pen',
    label: '翻看右侧会议议程夹与钢笔',
    onActivate: () => {
      state.penPulse = 1.0;
      state.interactions++;
      engine.audio.playCue('pen_tap');
      engine.emit('whistler.folder_checked', {});
      state.subtitle = '2008 年 12 月 11 日惠斯勒研讨会记录夹：传统语音识别长期依赖隐马尔可夫模型（HMM），尚未出现真正撼动基线的新范式。';
    }
  });

  if (refs.framedPrint) {
    engine.registerInteractable(refs.framedPrint, {
      id: 'whistler.framed_print',
      label: '查看墙面惠斯勒山地风景挂画',
      onActivate: () => {
        state.interactions++;
        engine.audio.playCue('slide_click');
        state.subtitle = '加拿大不列颠哥伦比亚省惠斯勒（Whistler，p.60）：每年冬季汇聚机器学习研究者的会议举办地。';
      }
    });
  }

  return {
    id: 'whistler',
    era,
    title: '2008-12 · 惠斯勒 · 会后研讨桌',
    role: '邓力',
    root,
    enter({ immediate = false } = {}) {
      engine.director.applyBeatShot('work', { fov_deg: 42, pitch_deg: -14, distance_m: 1.65, roll_deg: 0 }, {
        pos: [0, 1.24, 1.32],
        lookAt: [0.02, deskY + 0.16, -0.14],
        immediate
      });
    },
    getHud() {
      return {
        sceneTitle: '2008 年 12 月 · 惠斯勒 · 会后研讨桌',
        role: '视角：邓力（初遇）',
        subtitle: state.subtitle,
        l1: '时间锚点：2008 年 12 月 11 日惠斯勒初遇，尚未查看多伦多实验原始数据。',
        l2: '出处：《Genius Makers》（Cade Metz，Dutton，2021）第 60–61 页。所有桌面纸件均为教学重构，不冒充历史原件。'
      };
    },
    getState: () => ({ ...state }),
    update(dt) {
      if (state.mugPulse > 0) {
        state.mugPulse = Math.max(0, state.mugPulse - dt * 2.2);
        const arc = engine.reducedMotion ? 0 : Math.sin(state.mugPulse * Math.PI);
        if (mug.userData.cupBody) {
          mug.userData.cupBody.position.y = arc * 0.032;
          mug.userData.cupBody.rotation.z = arc * 0.14;
        }
      }
      if (state.nodPulse > 0) {
        state.nodPulse = Math.max(0, state.nodPulse - dt * 2.4);
        const nod = engine.reducedMotion ? 0 : Math.sin(state.nodPulse * Math.PI);
        if (colleague.userData.headGroup) colleague.userData.headGroup.rotation.x = 0.04 + nod * 0.16;
      }
      if (state.penPulse > 0) {
        state.penPulse = Math.max(0, state.penPulse - dt * 3.0);
        const shift = engine.reducedMotion ? 0 : Math.sin(state.penPulse * Math.PI);
        penBarrel.rotation.y = 0.28 + shift * 0.16;
      }
    }
  };
}

export function buildFollowupScene(engine) {
  const { THREE } = engine;
  const era = 'C';
  const root = createSemanticShell(THREE, 'scene.followup', { era });
  const rig = createLightRig(THREE, root, 'office_study', era);
  const { group: room, deskY, refs } = buildRoomShell(THREE, {
    era,
    architecture: 'study_office',
    wallRole: 'wall.plaster',
    wallEra: 'D',
    floorRole: 'floor.carpet',
    deskVariant: 'medium', // Warm medium chestnut clearly distinct from Montreal's light honey-oak workbench!
    deskHeight: 0.76,
    hasLamp: true,
    lampPos: [-0.66, -0.32],
    lampShadeRole: 'metal.painted_steel.lamp_study',
    lampScale: 0.84
  });
  root.add(room);

  // Restrained lived-in study props cleanly spaced away from cards (mug shifted back-right for breathing room!)
  const studyMug = buildCoffeeCup(THREE, era);
  studyMug.position.set(0.66, deskY, -0.35);
  studyMug.scale.setScalar(0.92);
  root.add(studyMug);
  const studyNotesGroup = new THREE.Group();
  const studyPad = new THREE.Mesh(
    new THREE.BoxGeometry(0.18, 0.012, 0.24),
    createRoleMaterial(THREE, 'fabric.suit', era)
  );
  studyPad.position.set(-0.66, deskY + 0.006, 0.16);
  studyPad.rotation.y = 0.14;
  studyPad.castShadow = true;
  studyNotesGroup.add(studyPad);
  const studyPen = new THREE.Mesh(
    new THREE.CylinderGeometry(0.0042, 0.0038, 0.14, 10),
    createRoleMaterial(THREE, 'metal.brass', era)
  );
  studyPen.rotation.z = Math.PI / 2;
  studyPen.rotation.y = -0.32;
  studyPen.position.set(-0.65, deskY + 0.016, 0.18);
  studyNotesGroup.add(studyPen);
  root.add(studyNotesGroup);

  const state = {
    opened: false,
    flipped: false,
    lampOn: true,
    mugPulse: 0,
    penPulse: 0,
    interactions: 0,
    subtitle: '数月后 · 邓力的工作桌：点击多伦多寄来的牛皮纸封套拆封核查，也可点按台灯、笔记、咖啡杯与书架探索细节。'
  };
  const baseDeskPoolIntensity = rig.deskPool.intensity;

  // Matte dark-ink manila envelope on angled 24-deg stand (eliminates perspective squash on CJK strokes!)
  const envTex = createWorldTextTexture(THREE, [
    '',
    '多伦多实验资料封套',
    'Hinton · Mohamed · Dahl',
    '［点击拆封］'
  ], { typeRole: 'type.body_print', era, width: 460, height: 260, bg: '#E3D7BC', fg: '#100D0A', accent: '#100D0A', fontSize: 33, padding: 20 });
  const envShell = buildAngledCardStand(THREE, {
    id: 's1.envelope', era, width: 0.37, depth: 0.23, tilt: 0.42,
    cardMat: createRoleMaterial(THREE, 'paper.card.envelope', era, { map: envTex }),
    baseRole: 'wood.varnished'
  });
  envShell.position.set(-0.24, deskY, 0.09);
  const clasp = new THREE.Mesh(new THREE.CylinderGeometry(0.010, 0.010, 0.005, 14), createRoleMaterial(THREE, 'metal.brass', era));
  clasp.position.set(0, 0.092, -0.086);
  clasp.rotation.x = 0.42;
  envShell.add(clasp);
  root.add(envShell);

  // Crisp angled matte result card with high-contrast charcoal/oxblood typography
  const frontTex = createWorldTextTexture(THREE, [
    '多伦多原始测试记录',
    '论文结论：取得相近表现',
    '（点击翻面核查采样条件）'
  ], { typeRole: 'type.typewriter', era, width: 480, height: 300, bg: '#EFEBE0', fg: '#100D0A', fontSize: 30, padding: 22 });
  const backTex = createWorldTextTexture(THREE, [
    '背面 · 采样条件核验',
    '■ 约 3 小时实验室录音',
    '■ 计量单位：音素 (PER)',
    '□ 日常录音：［ 空白 ］',
    '质疑：未必适用日常语音'
  ], { typeRole: 'type.typewriter', era, width: 480, height: 300, bg: '#EAE3D0', fg: '#100D0A', accent: '#6E1E17', fontSize: 29, padding: 20 });
  const cardMat = createRoleMaterial(THREE, 'paper.card.matte', era, { map: frontTex });
  const cardShell = buildAngledCardStand(THREE, {
    id: 's1.result_card', era, width: 0.42, depth: 0.26, tilt: 0.42,
    cardMat, baseRole: 'wood.varnished'
  });
  cardShell.position.set(0.11, deskY, 0.05);
  cardShell.visible = false;
  root.add(cardShell);

  const slotTex = createWorldTextTexture(THREE, ['日常录音验证槽', '［ 空白 · 待验证 ］'], {
    typeRole: 'type.typewriter', era, width: 340, height: 130, bg: '#D6D8DA', fg: '#100D0A', accent: '#6E1E17', fontSize: 30, padding: 16
  });
  const slotShell = buildAngledCardStand(THREE, {
    id: 's1.empty_daily_slot', era, width: 0.29, depth: 0.12, tilt: 0.44,
    cardMat: createRoleMaterial(THREE, 'paper.card.matte', era, { map: slotTex }),
    baseRole: 'metal.painted_steel'
  });
  slotShell.position.set(0.53, deskY, -0.07);
  slotShell.visible = false;
  root.add(slotShell);

  const ticketTex = createWorldTextTexture(THREE, [
    '2009-11 · 雷德蒙德 99 号楼',
    '点击进入工位二 →'
  ], { typeRole: 'type.body_print', era, width: 400, height: 140, bg: '#E3D7BC', fg: '#100D0A', accent: '#1C3C61', fontSize: 29, padding: 16 });
  const ticketShell = buildAngledCardStand(THREE, {
    id: 's1.next_ticket_2009', era, width: 0.34, depth: 0.13, tilt: 0.40,
    cardMat: createRoleMaterial(THREE, 'paper.card.envelope', era, { map: ticketTex }),
    baseRole: 'wood.varnished'
  });
  ticketShell.position.set(0.53, deskY, 0.18);
  ticketShell.visible = false;
  root.add(ticketShell);

  engine.registerInteractable(envShell, {
    id: 'followup.open_envelope',
    label: '拆开多伦多实验资料封套',
    onActivate: () => {
      state.opened = true;
      cardShell.visible = true;
      envShell.position.x = -0.36;
      engine.audio.playCue('paper_flip');
      engine.emit('followup.envelope_opened', {});
      state.subtitle = '已抽出多伦多原始数据表。注意右角翘起：点击卡片翻到背面，核对采样条件。';
    }
  });

  engine.registerInteractable(cardShell, {
    id: 'followup.flip_card',
    label: '翻面核对背面“采样条件”与“日常录音”空槽',
    onActivate: () => {
      if (!state.opened) return;
      state.flipped = true;
      cardMat.map = backTex;
      cardMat.needsUpdate = true;
      slotShell.visible = true;
      ticketShell.visible = true;
      engine.audio.playCue('tile_snap');
      engine.emit('followup.sampling_verified', { unit: 'PER', hours: 3, dailyEmpty: true });
      state.subtitle = '背面显示仅约 3 小时实验室录音、按音素（PER）评估，“日常录音”栏为空。［史料注脚：邓力看过原始结果后认可其实验室表现，决定验证真实语音。］点击右侧日程夹前往雷德蒙德。';
    }
  });

  engine.registerInteractable(ticketShell, {
    id: 'followup.next_redmond',
    label: '前往 2009 年 11 月雷德蒙德 99 号楼（工位二）',
    onActivate: () => {
      if (!state.flipped) return;
      engine.switchScene('redmond');
    }
  });

  engine.registerInteractable(slotShell, {
    id: 'followup.empty_slot',
    label: '核查“日常录音验证槽”为何仍为空白',
    onActivate: () => {
      if (!state.flipped) return;
      state.interactions++;
      engine.audio.playCue('mismatch_bump');
      state.subtitle = '空白槽位说明（p.61–62）：多伦多实验仅覆盖约 3 小时受控实验室录音；真实口语的噪声、口音与语速尚未验证，这正是邓力决定邀约实测的原因。';
    }
  });

  if (refs.lamp) {
    engine.registerInteractable(refs.lamp, {
      id: 'followup.toggle_lamp',
      label: '按动墨绿书房台灯开关',
      onActivate: () => {
        const on = refs.lamp.userData.toggle();
        state.lampOn = on;
        state.interactions++;
        rig.deskPool.intensity = on ? baseDeskPoolIntensity : 0.0;
        engine.audio.playCue('switch_click');
        engine.emit('followup.lamp_toggled', { on });
        state.subtitle = on
          ? '咔哒——暖光银行家台灯重新点亮书桌。'
          : '咔哒——关闭台灯，仅余窗外柔和天光。再点一次可开启。';
      }
    });
  }

  engine.registerInteractable(studyMug, {
    id: 'followup.study_mug',
    label: '轻端书桌咖啡杯',
    onActivate: () => {
      state.mugPulse = 1.0;
      state.interactions++;
      engine.audio.playCue('ceramic_clink');
      state.subtitle = '邓力的研究书桌（2009）：在审阅多伦多论文与原始记录表的间隙，仍需判断这项实验室表现能否推广到日常语音。';
    }
  });

  engine.registerInteractable(studyNotesGroup, {
    id: 'followup.study_notebook',
    label: '翻阅左侧深色笔记本与黄铜钢笔',
    onActivate: () => {
      state.penPulse = 1.0;
      state.interactions++;
      engine.audio.playCue('pen_tap');
      state.subtitle = '研究笔记：多伦多实验按音素（PER）评估，而真实语音产品按词错率（WER）评估——两者计量口径不同，不可直接混比。';
    }
  });

  if (refs.bookshelf) {
    engine.registerInteractable(refs.bookshelf, {
      id: 'followup.bookshelf',
      label: '查看右侧语音识别文献书架',
      onActivate: () => {
        state.interactions++;
        engine.audio.playCue('book_thump');
        state.subtitle = '语音识别与模式识别专著架：十余年来学界与工业界高度依赖隐马尔可夫模型（HMM），深层神经网络尚属边缘路线。';
      }
    });
  }

  return {
    id: 'followup',
    era,
    title: '2009 · 邓力的工作桌 · 采样条件核查',
    role: '邓力',
    root,
    enter({ immediate = false } = {}) {
      engine.director.applyBeatShot('work', { fov_deg: 42, pitch_deg: -18, distance_m: 1.60, roll_deg: 0 }, {
        pos: [0.02, 1.32, 1.32],
        lookAt: [0.02, deskY + 0.12, -0.02],
        immediate
      });
    },
    getHud() {
      return {
        sceneTitle: '数月后 · 邓力的工作桌 · 多伦多原始结果核查',
        role: '视角：邓力（先亲历核查，后现史料注脚）',
        subtitle: state.subtitle,
        l1: '测试集：约 3 小时实验室录音，按音素（PER）评估；日常录音空槽留白。严禁与第 69 页 Google 词错率（WER）直接混比。',
        l2: '出处：《Genius Makers》（Cade Metz，Dutton，2021）第 61–62 页。保留对实验室音素结果能否推广到真实日常语音的质疑理由。'
      };
    },
    getState: () => ({ ...state }),
    update(dt) {
      if (state.mugPulse > 0) {
        state.mugPulse = Math.max(0, state.mugPulse - dt * 2.2);
        const arc = engine.reducedMotion ? 0 : Math.sin(state.mugPulse * Math.PI);
        if (studyMug.userData.cupBody) {
          studyMug.userData.cupBody.position.y = arc * 0.030;
          studyMug.userData.cupBody.rotation.z = arc * 0.14;
        }
      }
      if (state.penPulse > 0) {
        state.penPulse = Math.max(0, state.penPulse - dt * 3.0);
        const shift = engine.reducedMotion ? 0 : Math.sin(state.penPulse * Math.PI);
        studyPen.rotation.y = -0.32 + shift * 0.18;
      }
    }
  };
}
