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

  // Geoffrey Hinton standing across the conference table (STYLE_CONTROL §5 & p.62–63: Hinton never sits due to his back injury; consistent grey-brown hair across scenes!)
  const colleague = createArchivalFigure(THREE, {
    id: 's0.colleague_figure',
    era,
    skinIndex: 0,
    hairIndex: 3,
    clothesRole: 'fabric.suit',
    glasses: true,
    expression: 'attentive',
    posture: 'stand_desk',
    hairStyle: 'swept'
  });
  colleague.position.set(0.06, 0, -0.96);
  colleague.rotation.y = -0.10;
  root.add(colleague);

  // Empty framed wooden hotel banquet chair pushed slightly aside (visual storytelling: Hinton stands beside the empty chair!)
  const chairGroup = new THREE.Group();
  chairGroup.position.set(0.68, 0, -0.96);
  chairGroup.rotation.y = -0.45;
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
    subtitle: '2008 年 12 月 11 日，惠斯勒希尔顿几乎空荡的研讨室：邓力在微软苦干三年才把语音准确率提高约 5%，此刻偶遇多伦多的 Geoff Hinton——对方直言“深度学习开始在语音上起作用了”。点按桌上物件回顾交锋，或点击联系纸片记下疑问进入数月后。'
  };
  const baseDeskPoolIntensity = rig.deskPool.intensity;

  // Pure diegetic 2008 conference contact slip (NO UI "[点击]" prompts printed on physical paper!)
  const slipTex = createWorldTextTexture(THREE, [
    '2008.12 · 惠斯勒研讨会便笺',
    '多伦多团队 · 深度学习语音识别',
    '备忘：实验室外能否成立？'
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
    name: '惠斯勒会后联系纸片',
    label: '在背面勾下疑问“实验室外能否成立？”并收入口袋，前往数月后的工作桌',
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
      name: '研讨桌台灯',
      label: '按动黄铜开关，切换桌面暖光照明',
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
    name: '会场咖啡杯与杯碟',
    label: '轻端咖啡杯，了解邓力的出身背景与起初为何怀疑神经网络',
    onActivate: () => {
      state.mugPulse = 1.0;
      state.interactions++;
      engine.audio.playCue('ceramic_clink');
      engine.emit('whistler.mug_checked', {});
      state.subtitle = '邓力（p.60–61）：生于中国、赴美深造、曾任滑铁卢大学教授，现为微软语音主力。他极健谈，但正忙于自研新语音算法，听完 Hinton 的话并不真信——神经网络此前几乎从未在真实任务上奏效。';
    }
  });

  engine.registerInteractable(colleague, {
    id: 'whistler.colleague',
    name: '站立交谈的 Geoff Hinton',
    label: '了解 1990 年代滑铁卢旧缘、背伤习惯站立以及当晚“你一定要试试”的坚持（p.61–62）',
    onActivate: () => {
      state.nodPulse = 1.0;
      state.interactions++;
      engine.audio.playCue('paper_flip');
      engine.emit('whistler.colleague_greeted', {});
      state.subtitle = '与站立的 Hinton 重逢（p.61–62）：因四十年背伤旧疾他几乎从不坐下；90 年代初曾任邓力滑铁卢学生论文委员，此后十余年少往来。当晚他带着明确议程强调深层信念网络（DBN）能吃进更大数据，“你一定要试试”。';
    }
  });

  engine.registerInteractable(folderGroup, {
    id: 'whistler.folder_pen',
    name: '会议议程夹与钢笔',
    label: '查看 2008 年语音识别“错词多过对词、三年仅涨 5%”的僵局',
    onActivate: () => {
      state.penPulse = 1.0;
      state.interactions++;
      engine.audio.playCue('pen_tap');
      engine.emit('whistler.folder_checked', {});
      state.subtitle = '2008 年语音识别僵局（p.60–61）：商业听写软件卖了十余年仍常常错词多过对词，进展如冰川般缓慢；邓力的微软团队整整三年才把最新系统准确率提高约 5%。';
    }
  });

  if (refs.framedPrint) {
    engine.registerInteractable(refs.framedPrint, {
      id: 'whistler.framed_print',
      name: '墙面惠斯勒雪山挂画',
      label: '查看 NIPS 惠斯勒会后研讨会与 2010 冬奥会背景',
      onActivate: () => {
        state.interactions++;
        engine.audio.playCue('slide_click');
        state.subtitle = '加拿大惠斯勒（p.60）：即将承办 2010 冬奥会滑雪赛场的雪山小镇；每年 NIPS 温哥华主会后，数百名 AI 学者都会来此参加两天更私密的研讨与走廊长谈。';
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
      engine.director.applyBeatShot('work', { fov_deg: 42, pitch_deg: -10, distance_m: 1.78, roll_deg: 0 }, {
        pos: [0, 1.44, 1.50],
        lookAt: [0.02, deskY + 0.34, -0.14],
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
    subtitle: '2009 年夏至秋 · 邓力的工作桌：数月后邓力补读神经语音论文并提议再办研讨会，Hinton 随即寄来 Mohamed 与 Dahl 的论文初稿——声称约 3 小时语音即追平最佳系统。邓力不敢相信，索要了原始测试数据，点击左侧牛皮纸封套拆封核查。'
  };
  const baseDeskPoolIntensity = rig.deskPool.intensity;

  // Pure diegetic 2009 Toronto postal manila envelope (ZERO "[点击拆封]" printed on physical paper!)
  const envTex = createWorldTextTexture(THREE, [
    '',
    'FROM: U. OF TORONTO',
    '多伦多实验资料封套',
    'Hinton · Mohamed · Dahl'
  ], { typeRole: 'type.body_print', era, width: 460, height: 260, bg: '#E3D7BC', fg: '#100D0A', accent: '#100D0A', fontSize: 31, padding: 20 });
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

  // Pure diegetic data sheet front & back (NO "点击翻面" UI text printed on paper!)
  const frontTex = createWorldTextTexture(THREE, [
    '多伦多原始测试记录（正面）',
    '任务：实验室语音识别测试',
    '摘要：与领先系统表现相近'
  ], { typeRole: 'type.typewriter', era, width: 480, height: 300, bg: '#EFEBE0', fg: '#100D0A', fontSize: 30, padding: 22 });
  const backTex = createWorldTextTexture(THREE, [
    '背面 · 采样条件记录',
    '■ 约 3 小时实验室录音',
    '■ 计量单位：音素 (PER)',
    '□ 日常录音：［ 空白 ］',
    '备注：真实日常语音待检验'
  ], { typeRole: 'type.typewriter', era, width: 480, height: 300, bg: '#EAE3D0', fg: '#100D0A', accent: '#6E1E17', fontSize: 29, padding: 20 });
  const cardMat = createRoleMaterial(THREE, 'paper.card.matte', era, { map: frontTex });
  const cardShell = buildAngledCardStand(THREE, {
    id: 's1.result_card', era, width: 0.42, depth: 0.26, tilt: 0.42,
    cardMat, baseRole: 'wood.varnished'
  });
  cardShell.position.set(0.11, deskY, 0.05);
  cardShell.visible = false;
  root.add(cardShell);

  const slotTex = createWorldTextTexture(THREE, ['日常口语归档槽', '［ 尚无记录 ］'], {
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

  // Pure diegetic November 2009 Redmond visitor itinerary slip (NO "点击进入工位二 →" button text on paper!)
  const ticketTex = createWorldTextTexture(THREE, [
    '2009-11 · 受邀访问日程笺',
    '微软研究院 · 雷德蒙德 99 号楼'
  ], { typeRole: 'type.body_print', era, width: 420, height: 140, bg: '#E3D7BC', fg: '#100D0A', accent: '#1C3C61', fontSize: 27, padding: 16 });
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
    name: '多伦多实验资料封套',
    label: '拆开牛皮纸封套，核验邓力索要来的多伦多原始测试数据（p.62）',
    onActivate: () => {
      state.opened = true;
      cardShell.visible = true;
      envShell.position.x = -0.36;
      engine.audio.playCue('paper_flip');
      engine.emit('followup.envelope_opened', {});
      state.subtitle = '初读多伦多论文初稿时，邓力觉得表述晦涩不够规范、“简直不敢相信他们拿到了和我一样的结果”（p.62），因此直接索要原始数据。点击桌中记录表翻到背面核查采样条件。';
    }
  });

  engine.registerInteractable(cardShell, {
    id: 'followup.flip_card',
    name: '多伦多原始测试记录表',
    label: '将记录表翻到背面，核查采样时长、音素单位（PER）与“日常录音”空槽',
    onActivate: () => {
      if (!state.opened) return;
      state.flipped = true;
      cardMat.map = backTex;
      cardMat.needsUpdate = true;
      slotShell.visible = true;
      ticketShell.visible = true;
      engine.audio.playCue('tile_snap');
      engine.emit('followup.sampling_verified', { unit: 'PER', hours: 3, dailyEmpty: true });
      state.subtitle = '亲查原始数据后邓力终于信服：它在约 3 小时实验室音素（PER）库上确实追平最佳系统，但“日常录音”栏仍为空白（p.62）。他当即决定邀请 Hinton 赴微软雷德蒙德用真实语音一验真章——点击右侧日程笺前往。';
    }
  });

  engine.registerInteractable(ticketShell, {
    id: 'followup.next_redmond',
    name: '2009 年 11 月受邀访问日程笺',
    label: '前往下一幕：雷德蒙德 99 号楼（工位二）',
    onActivate: () => {
      if (!state.flipped) return;
      engine.switchScene('redmond');
    }
  });

  engine.registerInteractable(slotShell, {
    id: 'followup.empty_slot',
    name: '日常口语归档槽',
    label: '核查此槽为何仍为空白（约 3 小时实验室录音边界）',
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
      name: '墨绿银行家台灯',
      label: '按动台灯开关，切换书桌暖光照明',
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
    name: '书桌咖啡杯',
    label: '查看 2009 年夏天邓力从怀疑转向邀约的心理转折（p.61–62）',
    onActivate: () => {
      state.mugPulse = 1.0;
      state.interactions++;
      engine.audio.playCue('ceramic_clink');
      state.subtitle = '2009 年夏的权衡（p.61–62）：邓力起初怀疑被全球语音学界系统忽视的技术走不远，直到亲手翻看原始数据才被说服，随即发出雷德蒙德邀请——殊不知 Hinton 赴美竟要先跨过严重背伤难关。';
    }
  });

  engine.registerInteractable(studyNotesGroup, {
    id: 'followup.study_notebook',
    name: '深色研究笔记与黄铜钢笔',
    label: '翻阅音素错误率（PER）与词错率（WER）口径差异笔记',
    onActivate: () => {
      state.penPulse = 1.0;
      state.interactions++;
      engine.audio.playCue('pen_tap');
      state.subtitle = '口径笔记（p.62, 69）：许多算法在简单实验室测试集上表现不错；多伦多按音素（PER）评估，而后续 Google Android 按词错率（WER）评估，计量单位不同不可混比。';
    }
  });

  if (refs.bookshelf) {
    engine.registerInteractable(refs.bookshelf, {
      id: 'followup.bookshelf',
      name: '右侧语音识别文献架',
      label: '浏览传统语音学界主流立场与微软研究院 1991 年积累背景',
      onActivate: () => {
        state.interactions++;
        engine.audio.playCue('book_thump');
        state.subtitle = '传统语音识别文献架（p.61–63）：微软自 1991 年设立研究院起便高薪网罗语音顶尖人才，学界与工业界长期依靠手工特征与 HMM，神经网络几乎被全球语音界系统性忽视。';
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
        l2: '出处：《Genius Makers》（Cade Metz，Dutton，2021）第 61–62 页。保留对实验室音素结果能否推广到真实日常语音的质疑理由；为遵守派生宪法 S10（不伪造电邮收件箱界面），原书 p.62 的电子邮件附件在本幕重构为桌面牛皮纸资料封套。'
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
