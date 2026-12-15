// app/src/chapter/scenes/travel-cutscenes.mjs — Genuine 3D WebGL archival travel cutscenes (designed by Neon)
import {
  createLightRig,
  createRoleMaterial,
  createSemanticShell,
  createWorldTextTexture
} from '../../../vendor/book-style-kit/index.mjs';
import { buildCaliforniaPrinterAndGpu, buildCoffeeCup, buildModelTransferDrive } from '../props.mjs';
import {
  buildCaliforniaCorridorShell,
  CALIFORNIA_PRINTER_POS,
  CALIFORNIA_DRIVE_POS,
  CALIFORNIA_DRIVE_ROT_Y,
  CALIFORNIA_CORRIDOR_SHOT_3D
} from './california-corridor.mjs';

export const TRAVEL_CUTSCENE_META = {
  time_lapse: {
    eyebrow: '2008-12 惠斯勒 → 数月后 · 雷德蒙德书桌',
    caption: '数月时光流转，多伦多论文初稿寄抵书桌……',
    durationSec: 2.2,
    audioCue: 'paper_flip'
  },
  train: {
    eyebrow: '多伦多经水牛城 ── 近三天火车 ──▶ 西雅图 / 99 号楼',
    caption: 'Hinton 因背伤无法开车或乘机，乘近三天火车横跨北美赴约……',
    durationSec: 2.7,
    audioCue: 'train_rail'
  },
  flight_walk: {
    eyebrow: '北加州 Google 办公走廊 · 寻找隐藏 GPU',
    caption: 'Jaitly 短访加州，穿行走廊走向打印机后嗡鸣的机器……',
    durationSec: 2.5,
    audioCue: 'footsteps'
  },
  remote_link: {
    eyebrow: '签证受限赴蒙特利尔 ⇄ 深夜远程连线加州 GPU',
    caption: '无法取得赴美工作签证，深夜自蒙特利尔跨城连线加州打印机后的主机……',
    durationSec: 2.5,
    audioCue: 'rack_hum'
  },
  handoff: {
    eyebrow: '蒙特利尔远程封版 · 18% 语音模型交接山景城',
    caption: '18% 词错率模型交付 Vanhoucke 团队，直面在线实时门槛……',
    durationSec: 2.2,
    audioCue: 'tile_snap'
  }
};

function createTwilightSkyTexture(THREE) {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0.0, '#121B29');
  g.addColorStop(0.45, '#223349');
  g.addColorStop(0.74, '#4F5D6B');
  g.addColorStop(0.90, '#8E6D52');
  g.addColorStop(1.0, '#5A4336');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 256);
  // Soft distant dusk mountain ridge silhouettes
  ctx.fillStyle = '#1B2533';
  ctx.beginPath();
  ctx.moveTo(0, 256);
  ctx.lineTo(0, 198);
  ctx.quadraticCurveTo(95, 162, 190, 190);
  ctx.quadraticCurveTo(300, 150, 410, 186);
  ctx.quadraticCurveTo(470, 174, 512, 188);
  ctx.lineTo(512, 256);
  ctx.closePath();
  ctx.fill();
  // Tiny subtle warm stars & far town lights along horizon
  ctx.fillStyle = 'rgba(240, 224, 190, 0.45)';
  for (const [sx, sy, r] of [[72, 42, 1.3], [164, 28, 1.1], [290, 52, 1.4], [385, 34, 1.2], [452, 60, 1.0]]) {
    ctx.beginPath();
    ctx.arc(sx, sy, r, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  if ('colorSpace' in tex && THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * 1. Real 3D Train Carriage Interior (Act II -> Act III):
 *    Wooden carriage wall & window frame, brass luggage rail, warm tungsten ceiling lamp,
 *    scrolling 3D pine silhouettes, telegraph poles + wires & gradient twilight sky outside, rhythmic rail sway!
 */
function buildTrainCutscene(THREE, era = 'C') {
  const root = createSemanticShell(THREE, 'cutscene.train_3d', { era });
  const bg = new THREE.Color('#141A24');

  const woodMat = createRoleMaterial(THREE, 'wood.varnished', era, { variant: 'dark' });
  const fabricMat = createRoleMaterial(THREE, 'fabric.upholstery', era);
  const brassMat = createRoleMaterial(THREE, 'metal.brass', era);
  const darkMetal = createRoleMaterial(THREE, 'metal.painted_steel', era);
  const bulbMat = createRoleMaterial(THREE, 'light.bulb_tungsten', era, { emissiveIntensity: 2.0 });
  const pineMat = createRoleMaterial(THREE, 'plastic.matte_black.phone_body', era, { noProcedural: true }).clone();
  pineMat.color.set('#182421');
  const hillMat = pineMat.clone();
  hillMat.color.set('#1A222C');
  const skyTex = createTwilightSkyTexture(THREE);
  const skyMat = new THREE.MeshBasicMaterial(skyTex ? { map: skyTex } : { color: '#27354A' });

  // Warm interior carriage key + cool blue dusk exterior fill
  const hemi = new THREE.HemisphereLight('#C9B08A', '#1B222E', 1.25);
  const cabinLamp = new THREE.PointLight('#FFBD66', 4.6, 5.2, 1.45);
  cabinLamp.position.set(0.15, 2.05, 0.35);
  const duskDir = new THREE.DirectionalLight('#6A8BB0', 0.95);
  duskDir.position.set(-2.2, 2.5, -3.5);
  root.add(hemi, cabinLamp, duskDir);

  // Smooth gradient twilight backdrop + grounded dark terrain
  const skyBack = new THREE.Mesh(new THREE.PlaneGeometry(26, 9.5), skyMat);
  skyBack.position.set(0, 2.0, -6.2);
  root.add(skyBack);
  const groundPlane = new THREE.Mesh(new THREE.PlaneGeometry(26, 7), hillMat);
  groundPlane.rotation.x = -Math.PI / 2;
  groundPlane.position.set(0, -0.45, -3.4);
  root.add(groundPlane);

  // Scrolling exterior world: telegraph poles + layered 3-tier pine trees passing at varied distances!
  const exteriorLoop = new THREE.Group();
  root.add(exteriorLoop);
  const scrollItems = [];
  const poleGeo = new THREE.CylinderGeometry(0.028, 0.038, 3.6, 8);
  const crossGeo = new THREE.BoxGeometry(0.52, 0.036, 0.036);
  const trunkGeo = new THREE.CylinderGeometry(0.045, 0.07, 0.65, 7);
  const coneGeo1 = new THREE.ConeGeometry(0.42, 1.05, 7);
  const coneGeo2 = new THREE.ConeGeometry(0.34, 0.95, 7);
  const coneGeo3 = new THREE.ConeGeometry(0.24, 0.85, 7);

  for (let i = 0; i < 16; i++) {
    const xPos = -12 + i * 1.65;
    const tree = new THREE.Group();
    const trunk = new THREE.Mesh(trunkGeo, woodMat);
    trunk.position.y = -0.05;
    const c1 = new THREE.Mesh(coneGeo1, pineMat);
    c1.position.y = 0.55;
    const c2 = new THREE.Mesh(coneGeo2, pineMat);
    c2.position.y = 1.12;
    const c3 = new THREE.Mesh(coneGeo3, pineMat);
    c3.position.y = 1.64;
    tree.add(trunk, c1, c2, c3);
    const scale = 0.72 + ((i * 37) % 10) * 0.055;
    tree.scale.setScalar(scale);
    tree.position.set(xPos, -0.30, -3.8 - (i % 3) * 0.75);
    exteriorLoop.add(tree);
    scrollItems.push({ obj: tree, speed: 4.8, span: 26.4 });

    if (i % 4 === 0) {
      const pole = new THREE.Group();
      const post = new THREE.Mesh(poleGeo, darkMetal);
      post.position.y = 1.05;
      const cross = new THREE.Mesh(crossGeo, darkMetal);
      cross.position.y = 2.48;
      pole.add(post, cross);
      pole.position.set(xPos + 0.5, -0.35, -2.05);
      exteriorLoop.add(pole);
      scrollItems.push({ obj: pole, speed: 8.4, span: 26.4 });
    }
  }

  // Carriage interior wall framing a wide recessed window + folding wood tray table with warm coffee cup & rail pass!
  const cabin = new THREE.Group();
  root.add(cabin);
  const wallLower = new THREE.Mesh(new THREE.BoxGeometry(5.0, 0.96, 0.14), woodMat);
  wallLower.position.set(0, 0.30, -0.82);
  const wallUpper = new THREE.Mesh(new THREE.BoxGeometry(5.0, 0.82, 0.14), woodMat);
  wallUpper.position.set(0, 2.25, -0.82);
  const pillarL = new THREE.Mesh(new THREE.BoxGeometry(1.18, 1.16, 0.16), woodMat);
  pillarL.position.set(-1.74, 1.32, -0.82);
  const pillarR = new THREE.Mesh(new THREE.BoxGeometry(1.18, 1.16, 0.16), woodMat);
  pillarR.position.set(1.74, 1.32, -0.82);
  const divider = new THREE.Mesh(new THREE.BoxGeometry(0.055, 1.08, 0.08), darkMetal);
  divider.position.set(0.0, 1.31, -0.82);
  const sill = new THREE.Mesh(new THREE.BoxGeometry(2.50, 0.045, 0.28), woodMat);
  sill.position.set(0, 0.77, -0.74);
  const trayTable = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.032, 0.52), woodMat);
  trayTable.position.set(0.18, 0.72, -0.38);
  const brassRail = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 2.38, 12), brassMat);
  brassRail.rotation.z = Math.PI / 2;
  brassRail.position.set(0, 0.88, -0.69);
  const seatBack = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.88, 0.16), fabricMat);
  seatBack.position.set(-1.12, 0.90, -0.05);
  seatBack.rotation.y = 0.24;
  const ceiling = new THREE.Mesh(new THREE.BoxGeometry(5.0, 0.08, 3.0), woodMat);
  ceiling.position.set(0, 2.46, 0.45);
  const lampShade = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.14, 0.09, 18), brassMat);
  lampShade.position.set(0.15, 2.36, 0.15);
  const lampBulb = new THREE.Mesh(new THREE.SphereGeometry(0.045, 14, 12), bulbMat);
  lampBulb.position.set(0.15, 2.29, 0.15);
  cabin.add(wallLower, wallUpper, pillarL, pillarR, divider, sill, trayTable, brassRail, seatBack, ceiling, lampShade, lampBulb);

  const trainCup = buildCoffeeCup(THREE, era);
  trainCup.position.set(-0.08, 0.736, -0.44);
  cabin.add(trainCup);

  // Small 3D rail ticket plaque resting on the compartment tray table!
  const ticketTex = createWorldTextTexture(THREE, ['RAIL PASS · TORONTO → SEATTLE', 'VIA BUFFALO · ~3 DAYS'], {
    typeRole: 'type.typewriter', era, width: 420, height: 112, bg: '#EFE6D2', fg: '#1A1612', accent: '#7A2018', fontSize: 22, padding: 12, align: 'center'
  });
  const ticketMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.28, 0.004, 0.085),
    createRoleMaterial(THREE, 'paper.card.matte', era, { map: ticketTex })
  );
  ticketMesh.position.set(0.32, 0.742, -0.38);
  ticketMesh.rotation.y = -0.14;
  cabin.add(ticketMesh);

  return {
    root,
    bg,
    update(camera, t, elapsed, dt) {
      for (const item of scrollItems) {
        item.obj.position.x -= dt * item.speed;
        if (item.obj.position.x < -13.0) item.obj.position.x += item.span;
      }
      // Subtle rhythmic rail carriage sway & warm compartment framing looking out at passing dusk pines
      const swayY = Math.sin(elapsed * 8.2) * 0.011 + Math.sin(elapsed * 16.4) * 0.004;
      const swayX = Math.cos(elapsed * 3.1) * 0.014;
      camera.fov = 47;
      camera.updateProjectionMatrix();
      camera.position.set(0.14 - t * 0.16 + swayX, 1.28 + swayY, 1.18 - t * 0.18);
      camera.lookAt(-0.06 + t * 0.10, 1.16 + swayY * 0.4, -1.6);
    }
  };
}

/**
 * 2. Real 3D First-Person Walking Corridor (Act III 3C -> 3D):
 *    Uses the EXACT SAME shared `buildCaliforniaCorridorShell` + `lab_machine_room` light rig +
 *    Printer #4 + transfer drive + hidden GPU tower as Shot 3D, gliding smoothly straight into
 *    the exact Shot 3D camera pose with zero spatial or lighting discontinuity!
 */
function buildFlightWalkCutscene(THREE, era = 'D') {
  const root = createSemanticShell(THREE, 'cutscene.walk_3d', { era });
  const bg = new THREE.Color('#2A2825');
  createLightRig(THREE, root, 'lab_machine_room', era);

  const corridorShell = buildCaliforniaCorridorShell(THREE, era);
  root.add(corridorShell);

  // Authentic Blender-modeled Printer #4 & roaring hidden GPU tower at exact Shot 3D coordinates!
  const corridorRig = buildCaliforniaPrinterAndGpu(THREE, era);
  corridorRig.position.set(...CALIFORNIA_PRINTER_POS);
  root.add(corridorRig);

  // Exact same external transfer drive resting on Printer #4's lid pad (amber standby LED)
  const corridorDrive = buildModelTransferDrive(THREE, {
    id: 's2.corridor_drive',
    era,
    title: 'CA → MONTREAL',
    subtitle: '2011 · SPEECH'
  });
  corridorDrive.position.set(...CALIFORNIA_DRIVE_POS);
  corridorDrive.rotation.y = CALIFORNIA_DRIVE_ROT_Y;
  if (corridorDrive.userData.statusLed?.material) {
    corridorDrive.userData.statusLed.material.color.set('#F5A431');
    corridorDrive.userData.statusLed.material.emissive.set('#F5A431');
    corridorDrive.userData.statusLed.material.emissiveIntensity = 0.75;
  }
  root.add(corridorDrive);

  const startPos = [0.22, 1.38, 5.74];
  const startLook = [0.12, 0.78, -0.36];
  const startFov = 44;
  const endPos = CALIFORNIA_CORRIDOR_SHOT_3D.pos;
  const endLook = CALIFORNIA_CORRIDOR_SHOT_3D.lookAt;
  const endFov = CALIFORNIA_CORRIDOR_SHOT_3D.fov;

  return {
    root,
    bg,
    update(camera, t, elapsed, dt) {
      if (corridorRig.userData.fans) {
        for (const fan of corridorRig.userData.fans) fan.rotation.z -= dt * 11.5;
      }
      // Smooth ease-out walk down the shared office corridor, gently curving into exact Shot 3D framing!
      const clampedT = Math.max(0, Math.min(1, t));
      const u = 1 - Math.pow(1 - clampedT, 1.6);
      const curveX = u * u;
      // Natural footstep bob while walking, cleanly damped to 0 before settling onto Shot 3D!
      const bobEnv = Math.max(0, 1 - Math.max(0, (clampedT - 0.72) / 0.28));
      const walkBobY = Math.abs(Math.sin(elapsed * 5.6)) * 0.030 * bobEnv;
      const walkSwayX = Math.sin(elapsed * 2.8) * 0.018 * bobEnv;

      const camX = startPos[0] + (endPos[0] - startPos[0]) * curveX + walkSwayX;
      const camY = startPos[1] + (endPos[1] - startPos[1]) * u + walkBobY;
      const camZ = startPos[2] + (endPos[2] - startPos[2]) * u;
      const lookX = startLook[0] + (endLook[0] - startLook[0]) * u;
      const lookY = startLook[1] + (endLook[1] - startLook[1]) * u + walkBobY * 0.22;
      const lookZ = startLook[2] + (endLook[2] - startLook[2]) * u;

      camera.fov = startFov + (endFov - startFov) * u;
      camera.updateProjectionMatrix();
      camera.position.set(camX, camY, camZ);
      camera.lookAt(lookX, lookY, lookZ);
    }
  };
}

/**
 * 3. Real 3D Time-Lapse Light & Calendar Turn (Act I -> Act II):
 *    3D archival desk corner where warm Dec 2008 Whistler light sweeps into cool study dawn
 *    while a 3D desk calendar flips months forward!
 */
function buildTimeLapseCutscene(THREE, era = 'C') {
  const root = createSemanticShell(THREE, 'cutscene.timelapse_3d', { era });
  const bg = new THREE.Color('#202226');

  const deskMat = createRoleMaterial(THREE, 'wood.varnished.ash_cool', era);
  const darkMat = createRoleMaterial(THREE, 'metal.painted_steel', era);
  const brassMat = createRoleMaterial(THREE, 'metal.brass', era);

  const hemi = new THREE.HemisphereLight('#EBD9B7', '#262C36', 1.0);
  const sunDir = new THREE.DirectionalLight('#FFD299', 2.4);
  sunDir.position.set(-2.4, 2.2, 1.4);
  root.add(hemi, sunDir);

  const desk = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.06, 1.6), deskMat);
  desk.position.set(0, 0.73, 0);
  root.add(desk);

  // 3D standing archival flip-calendar
  const calStand = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.26, 0.14), darkMat);
  calStand.position.set(0, 0.89, -0.08);
  root.add(calStand);
  for (const rx of [-0.14, 0.14]) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.022, 0.005, 8, 16), brassMat);
    ring.position.set(rx, 1.03, -0.04);
    ring.rotation.y = Math.PI / 2;
    root.add(ring);
  }

  const pageTex1 = createWorldTextTexture(THREE, ['DEC 2008', 'WHISTLER · 惠斯勒'], {
    typeRole: 'type.typewriter', era, width: 380, height: 220, bg: '#F2EBDC', fg: '#1A1612', accent: '#6E1E17', fontSize: 34, padding: 18, align: 'center'
  });
  const pageTex2 = createWorldTextTexture(THREE, ['SPRING 2009', '数月后 · 论文初稿寄抵'], {
    typeRole: 'type.typewriter', era, width: 380, height: 220, bg: '#EAEFF2', fg: '#141B22', accent: '#1C3C61', fontSize: 32, padding: 18, align: 'center'
  });
  const backPage = new THREE.Mesh(
    new THREE.PlaneGeometry(0.40, 0.22),
    createRoleMaterial(THREE, 'paper.card.matte', era, { map: pageTex2 })
  );
  backPage.position.set(0, 0.89, -0.006);
  root.add(backPage);

  const flipPivot = new THREE.Group();
  flipPivot.position.set(0, 1.02, -0.002);
  const frontPage = new THREE.Mesh(
    new THREE.BoxGeometry(0.40, 0.22, 0.004),
    createRoleMaterial(THREE, 'paper.card.matte', era, { map: pageTex1 })
  );
  frontPage.position.set(0, -0.13, 0);
  flipPivot.add(frontPage);
  root.add(flipPivot);

  const warmColor = new THREE.Color('#FFD299');
  const coolColor = new THREE.Color('#BBD6EE');

  return {
    root,
    bg,
    update(camera, t) {
      // Smooth calendar page flip over the middle of the cutscene + warm -> cool daylight sweep!
      const flipU = Math.max(0, Math.min(1, (t - 0.22) / 0.52));
      const eased = flipU * flipU * (3 - 2 * flipU);
      flipPivot.rotation.x = -eased * Math.PI * 0.94;
      sunDir.color.copy(warmColor).lerp(coolColor, t);
      sunDir.position.set(-2.4 + t * 4.8, 2.2, 1.4 - t * 0.6);
      camera.fov = 38;
      camera.updateProjectionMatrix();
      camera.position.set(-0.22 + t * 0.44, 1.24, 0.96 - t * 0.14);
      camera.lookAt(0, 0.90, -0.04);
    }
  };
}

/**
 * 4. Real 3D Cross-Border Remote Link Diorama (Act III 3D -> Act IV & Act IV -> Act V):
 *    Dark archival map tabletop slab with 3D glowing fiber arc & traveling data pulse nodes
 *    connecting Montreal <-> Mountain View!
 */
function buildNetworkArcCutscene(THREE, era = 'D', { reverse = false } = {}) {
  const root = createSemanticShell(THREE, reverse ? 'cutscene.handoff_3d' : 'cutscene.remote_3d', { era });
  const bg = new THREE.Color('#13191F');

  const slabMat = createRoleMaterial(THREE, 'metal.painted_steel', era);
  const nodeMat = createRoleMaterial(THREE, 'metal.brushed.machined', era);
  const ledGold = createRoleMaterial(THREE, 'light.indicator', era, { paletteIndex: 0, emissiveIntensity: 1.7 });
  const ledGreen = createRoleMaterial(THREE, 'light.indicator', era, { paletteIndex: 2, emissiveIntensity: 1.9 });

  const hemi = new THREE.HemisphereLight('#9BB6CC', '#182028', 1.1);
  const key = new THREE.DirectionalLight('#DCE8F2', 1.5);
  key.position.set(1.8, 3.2, 2.0);
  root.add(hemi, key);

  // Dark archival tabletop telemetry board with grid etching
  const board = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.06, 1.4), slabMat);
  board.position.set(0, 0.72, 0);
  root.add(board);

  // Two 3D city terminals: West = Mountain View (CA GPU), East = Montreal (Jaitly)
  const caPos = new THREE.Vector3(-0.78, 0.80, 0.10);
  const mtlPos = new THREE.Vector3(0.78, 0.80, -0.10);
  for (const [pos, lbl, isTarget] of [
    [caPos, ['MOUNTAIN VIEW', 'CA · PRINTER GPU'], reverse],
    [mtlPos, ['MONTREAL', 'JAITLY · SSH'], !reverse]
  ]) {
    const tower = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.16, 0.18), nodeMat);
    tower.position.copy(pos);
    const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.024, 14, 12), isTarget ? ledGreen : ledGold);
    beacon.position.set(pos.x, pos.y + 0.11, pos.z);
    const tagTex = createWorldTextTexture(THREE, lbl, {
      typeRole: 'type.typewriter', era, width: 260, height: 84, bg: '#162028', fg: '#E8F2EC', accent: '#7CE6A2', fontSize: 22, padding: 10, align: 'center'
    });
    const tag = new THREE.Mesh(
      new THREE.PlaneGeometry(0.42, 0.13),
      createRoleMaterial(THREE, 'paper.card.matte', era, { map: tagTex })
    );
    tag.rotation.x = -Math.PI / 2;
    tag.position.set(pos.x, 0.754, pos.z + 0.24);
    root.add(tower, beacon, tag);
  }

  // Elevated 3D fiber-optic parabolic arc between Montreal and Mountain View
  const startPt = reverse ? mtlPos.clone().setY(0.90) : mtlPos.clone().setY(0.90);
  const endPt = caPos.clone().setY(0.90);
  const midPt = new THREE.Vector3(0, 1.38, 0);
  const curve = new THREE.QuadraticBezierCurve3(startPt, midPt, endPt);
  const arcTube = new THREE.Mesh(
    new THREE.TubeGeometry(curve, 44, 0.0085, 10, false),
    new THREE.MeshStandardMaterial({ color: '#4E8C57', emissive: '#5CE08C', emissiveIntensity: 0.9, roughness: 0.3 })
  );
  root.add(arcTube);

  // Glowing 3D signal packets gliding smoothly along the fiber arc
  const packets = [];
  for (let i = 0; i < 3; i++) {
    const pkt = new THREE.Mesh(new THREE.SphereGeometry(0.028, 14, 12), reverse ? ledGreen : ledGold);
    root.add(pkt);
    packets.push(pkt);
  }

  return {
    root,
    bg,
    update(camera, t) {
      packets.forEach((pkt, idx) => {
        const u = (t * 1.45 + idx * 0.28) % 1;
        curve.getPoint(u, pkt.position);
      });
      camera.fov = 40;
      camera.updateProjectionMatrix();
      const camX = reverse ? (0.48 - t * 0.96) : (-0.42 + t * 0.84);
      camera.position.set(camX, 1.66 - t * 0.12, 1.52 - t * 0.18);
      camera.lookAt(camX * 0.25, 0.92, 0);
    }
  };
}

export function buildTravelCutscene3D(THREE, type) {
  if (type === 'train') return buildTrainCutscene(THREE, 'C');
  if (type === 'flight_walk') return buildFlightWalkCutscene(THREE, 'D');
  if (type === 'remote_link') return buildNetworkArcCutscene(THREE, 'D', { reverse: false });
  if (type === 'handoff') return buildNetworkArcCutscene(THREE, 'D', { reverse: true });
  return buildTimeLapseCutscene(THREE, 'C');
}
