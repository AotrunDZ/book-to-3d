// app/src/runtime/first-person-hands.mjs — True-scale 3D surface-anchored archival first-person hands & tailored protagonist cuffs
// Unified armGroup -> handGroup hierarchy (zero broken-wrist kinks!) + world-up horizontal desk alignment + exact fingertip contact.
// Strictly uses book-style-kit material roles & derived roles (C14); zero hardcoded scene colors or glossy skin textures.
import { createRoleMaterial } from '../../vendor/book-style-kit/index.mjs';

export const PROTAGONIST_PROFILES = {
  deng: {
    id: 'deng',
    name: 'Li Deng',
    era: 'C',
    skinIndex: 1,
    sleeveRole: 'fabric.suit',
    cuffRole: 'fabric.shirt',
    watchRole: 'metal.brass'
  },
  dahl: {
    id: 'dahl',
    name: 'George Dahl',
    era: 'D',
    skinIndex: 0,
    sleeveRole: 'fabric.casual.dahl_navy',
    cuffRole: 'fabric.casual.dahl_cuff',
    watchRole: null
  },
  jaitly: {
    id: 'jaitly',
    name: 'Navdeep Jaitly',
    era: 'D',
    skinIndex: 2,
    sleeveRole: 'fabric.casual.jaitly_olive',
    cuffRole: 'fabric.shirt',
    watchRole: 'rubber.black'
  },
  vanhoucke: {
    id: 'vanhoucke',
    name: 'Vincent Vanhoucke',
    era: 'D',
    skinIndex: 1, // Warm sunlit skin tone clearly distinct from crisp white shirt cuff!
    sleeveRole: 'fabric.casual.vanhoucke_slate',
    cuffRole: 'fabric.shirt',
    watchRole: 'metal.chrome'
  }
};

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

function easeOutCubic(t) {
  const u = 1 - clamp(t, 0, 1);
  return 1 - u * u * u;
}

function easeInOutQuad(t) {
  const x = clamp(t, 0, 1);
  return x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
}

function buildLoftedRingMesh(THREE, rings, segs, flipWinding = false) {
  const positions = [];
  const indices = [];
  for (let r = 0; r < rings.length; r++) {
    const ring = rings[r];
    for (let s = 0; s < segs; s++) {
      const p = ring[s];
      positions.push(p[0], p[1], p[2]);
    }
  }
  for (let r = 0; r < rings.length - 1; r++) {
    const rowA = r * segs;
    const rowB = (r + 1) * segs;
    for (let s = 0; s < segs; s++) {
      const sNext = (s + 1) % segs;
      const a = rowA + s;
      const b = rowB + s;
      const c = rowB + sNext;
      const d = rowA + sNext;
      if (flipWinding) {
        indices.push(a, d, b, b, d, c);
      } else {
        indices.push(a, b, d, b, c, d);
      }
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

export function createAnatomicalPalmGeometry(THREE, innerSign = 1) {
  const segs = 28;
  // Stylized wooden-peg cushion palm: smooth, plump, lathe-clean silhouette matching peg-doll figures
  // (zero bony knuckle ridges, zero deep hollows — warm minimalist geometric craft!).
  const stations = [
    { t: 0.00, zOffset: 0.0060, scaleR: 0.05 },
    { t: 0.00, zOffset: 0.0042, scaleR: 0.56 },
    { t: 0.00, zOffset: 0.0018, scaleR: 0.86 },
    { t: 0.00, zOffset: 0.0000, scaleR: 1.00 },
    { t: 0.14, zOffset: 0.0000, scaleR: 1.00 },
    { t: 0.32, zOffset: 0.0000, scaleR: 1.00 },
    { t: 0.52, zOffset: 0.0000, scaleR: 1.00 },
    { t: 0.72, zOffset: 0.0000, scaleR: 1.00 },
    { t: 0.88, zOffset: 0.0000, scaleR: 1.00 },
    { t: 0.98, zOffset: 0.0000, scaleR: 0.96 },
    { t: 1.00, zOffset: -0.0020, scaleR: 0.78 },
    { t: 1.00, zOffset: -0.0038, scaleR: 0.48 },
    { t: 1.00, zOffset: -0.0050, scaleR: 0.05 }
  ];

  const rings = stations.map(st => {
    const t = st.t;
    const widen = Math.sin(Math.min(1, t * 1.08) * Math.PI * 0.5);
    const halfW = (0.0245 + 0.0145 * widen - 0.0018 * Math.pow(t, 3)) * st.scaleR;
    const halfH = (0.0142 + 0.0016 * Math.sin(t * Math.PI) - 0.0014 * t) * st.scaleR;
    const cx = 0.0022 * Math.sin(t * Math.PI) * (1 - t * 0.6);
    const cy = -0.0008;

    const ring = [];
    for (let s = 0; s < segs; s++) {
      const theta = (s / segs) * Math.PI * 2;
      const ux = Math.cos(theta);
      const uy = Math.sin(theta);

      // Soft pill-cushion superellipse
      const sx = Math.sign(ux) * Math.pow(Math.abs(ux), 0.86);
      const sy = Math.sign(uy) * Math.pow(Math.abs(uy), 0.88);

      const localX = cx + halfW * sx;
      const y = cy + halfH * sy;

      // Gentle rounded distal edge where capsule fingers emerge
      const knuckleCurve = -0.0024 + 0.0068 * Math.pow(ux - 0.18, 2);
      const z = 0.008 - t * 0.080 + knuckleCurve * Math.pow(t, 1.6) + st.zOffset;

      ring.push([innerSign * localX, y, z]);
    }
    return ring;
  });

  return buildLoftedRingMesh(THREE, rings, segs, innerSign < 0);
}

export function createTaperedPhalanxGeometry(THREE, rBase, rTip, len, isDistal = false) {
  // Stylized peg-doll rounded capsule finger segment: friendly plump cylinder + full hemispherical dome
  // (zero bony pinch or flat fingernail depression — visually unified with peg-doll Hinton!).
  const segs = 20;
  const r0 = rBase * 1.12;
  const r1 = (isDistal ? rTip * 1.16 : rTip * 1.12);
  const capProx = r0 * 0.88;
  const capDist = isDistal ? r1 * 1.08 : r1 * 0.88;

  const profile = [];
  for (const [zFrac, rFrac] of [[1.0, 0.05], [0.84, 0.55], [0.46, 0.89]]) {
    profile.push({ z: len * 0.5 + capProx * zFrac, r: r0 * rFrac });
  }
  const shaftSteps = 4;
  for (let i = 0; i <= shaftSteps; i++) {
    const s = i / shaftSteps;
    const z = len * (0.5 - s);
    const r = r0 + (r1 - r0) * s;
    profile.push({ z, r });
  }
  const distSteps = isDistal
    ? [[0.34, 0.92], [0.66, 0.74], [0.88, 0.44], [1.0, 0.05]]
    : [[0.46, 0.88], [0.84, 0.54], [1.0, 0.05]];
  for (const [zFrac, rFrac] of distSteps) {
    profile.push({ z: -len * 0.5 - capDist * zFrac, r: r1 * rFrac });
  }

  const rings = profile.map(st => {
    const ring = [];
    for (let s = 0; s < segs; s++) {
      const theta = (s / segs) * Math.PI * 2;
      const ux = Math.cos(theta);
      const uy = Math.sin(theta);
      const x = st.r * 0.98 * ux;
      const y = st.r * 0.92 * uy;
      ring.push([x, y, st.z]);
    }
    return ring;
  });

  return buildLoftedRingMesh(THREE, rings, segs, false);
}

export class FirstPersonHandsRig {
  constructor(THREE, camera, { reducedMotion = false } = {}) {
    this.THREE = THREE;
    this.camera = camera;
    this.reducedMotion = reducedMotion;

    this.root = new THREE.Group();
    this.root.name = 'fp.hands_root';
    this.root.userData = { semanticId: 'fp.hands_rig' };
    this.camera.add(this.root);

    this.profile = null;
    this.shotKind = 'work';
    this.surfaceMode = 'desk'; // 'desk' | 'standing'
    this.time = 0;
    this.cameraKickY = 0;
    this.cameraKickPitch = 0;
    this.cameraKickZ = 0;

    this._tmpTargetPos = new THREE.Vector3();
    this._tmpTargetShoulder = new THREE.Vector3();
    this._tmpWorldAnchor = new THREE.Vector3();
    this._tmpWorldUp = new THREE.Vector3();
    this._tmpQuat = new THREE.Quaternion();
    this._tmpZ = new THREE.Vector3();
    this._tmpX = new THREE.Vector3();
    this._tmpY = new THREE.Vector3();
    this._tmpRefUp = new THREE.Vector3();
    this._tmpMat4 = new THREE.Matrix4();

    this.hands = {
      left: this._buildHand(-1),
      right: this._buildHand(1)
    };
    // Unified rig: handGroup is parented directly inside armGroup (zero disconnected wrist kinks!)
    this.root.add(this.hands.left.armGroup, this.hands.right.armGroup);

    this.hoverSide = null;
    this.hoverOffset = { left: new THREE.Vector3(), right: new THREE.Vector3() };

    this.action = {
      active: false,
      side: 'right',
      gesture: 'press',
      elapsed: 0,
      startedAt: 0,
      duration: 0.84,
      targetObj: null,
      worldAnchor: new THREE.Vector3(),
      peakTargetLeft: new THREE.Vector3(),
      peakTargetRight: new THREE.Vector3(),
      peakShoulderLeft: new THREE.Vector3(),
      peakShoulderRight: new THREE.Vector3(),
      arcLift: 0.044,
      lastGesture: null,
      actionCount: 0,
      leftKeyPress: null,
      rightKeyPress: null
    };

    this.setProtagonist('deng');
    this._snapToRest();
  }

  _buildHand(side) {
    // side: -1 = left, +1 = right.
    // Unified hierarchy anchored at wrist joint (0,0,0):
    //  - armGroup:  local +Z runs wrist -> shoulder (organic tapered jacket sleeve, +3.4cm tailored cuff, seated watch)
    //  - handGroup: child of armGroup at (0,0,0); local -Z runs wrist -> fingertips with bounded natural wrist flexion!
    const { THREE } = this;
    const innerSign = -side; // +1 for left hand (toward center), -1 for right hand (toward center)

    const dummyMat = new THREE.MeshStandardMaterial({ roughness: 0.82 });
    const parts = { skin: [], sleeve: [], cuff: [], watch: [], dial: [], shadowHem: [] };

    const armGroup = new THREE.Group();
    armGroup.name = side < 0 ? 'fp.arm_left' : 'fp.arm_right';

    // Clean lathe-rounded wrist bridging seamlessly from cuff into stylized peg palm
    const wristGeo = new THREE.CylinderGeometry(0.0246, 0.0226, 0.032, 20);
    wristGeo.rotateX(Math.PI / 2);
    const wrist = new THREE.Mesh(wristGeo, dummyMat);
    wrist.scale.set(1.04, 0.74, 1.0);
    wrist.position.set(0, -0.001, 0.004);
    wrist.receiveShadow = true;
    armGroup.add(wrist);
    parts.skin.push(wrist);

    // Crisp turned-cylinder shirt cuff protruding cleanly ahead of jacket sleeve hem
    const cuffGeo = new THREE.CylinderGeometry(0.0282, 0.0262, 0.042, 24);
    cuffGeo.rotateX(Math.PI / 2);
    const cuff = new THREE.Mesh(cuffGeo, dummyMat);
    cuff.scale.set(1.05, 0.80, 1.0);
    cuff.position.set(0, -0.001, 0.031);
    cuff.receiveShadow = true;
    armGroup.add(cuff);
    parts.cuff.push(cuff);

    // Subtle dark recessed sleeve-hem shadow collar for crisp tailored separation
    const hemGeo = new THREE.CylinderGeometry(0.0304, 0.0296, 0.007, 24);
    hemGeo.rotateX(Math.PI / 2);
    const hem = new THREE.Mesh(hemGeo, dummyMat);
    hem.scale.set(1.06, 0.82, 1.0);
    hem.position.set(0, -0.001, 0.048);
    armGroup.add(hem);
    parts.shadowHem.push(hem);

    // Clean lathe-turned jacket sleeve matching the peg-doll craft silhouette
    const sleevePts = [
      new THREE.Vector2(0.0300, 0.046),
      new THREE.Vector2(0.0350, 0.125),
      new THREE.Vector2(0.0430, 0.250),
      new THREE.Vector2(0.0505, 0.440),
      new THREE.Vector2(0.0565, 0.700),
      new THREE.Vector2(0.0600, 1.080)
    ];
    const sleeveGeo = new THREE.LatheGeometry(sleevePts, 28);
    sleeveGeo.rotateX(Math.PI / 2);
    const sleeve = new THREE.Mesh(sleeveGeo, dummyMat);
    sleeve.scale.set(1.06, 0.84, 1.0);
    sleeve.position.set(0, -0.001, 0);
    sleeve.castShadow = true;
    sleeve.receiveShadow = true;
    armGroup.add(sleeve);
    parts.sleeve.push(sleeve);

    // Minimalist round wristwatch seated cleanly on left wrist right at cuff edge
    let watchGroup = null;
    if (side < 0) {
      watchGroup = new THREE.Group();
      watchGroup.position.set(0, 0.000, 0.008);
      const strapGeo = new THREE.CylinderGeometry(0.0262, 0.0256, 0.012, 20);
      strapGeo.rotateX(Math.PI / 2);
      const strap = new THREE.Mesh(strapGeo, dummyMat);
      strap.scale.set(1.05, 0.76, 1.0);
      watchGroup.add(strap);
      const bezel = new THREE.Mesh(new THREE.CylinderGeometry(0.0138, 0.0142, 0.0052, 20), dummyMat);
      bezel.position.set(-0.001, 0.0205, 0);
      watchGroup.add(bezel);
      const dial = new THREE.Mesh(new THREE.CylinderGeometry(0.0114, 0.0114, 0.0058, 18), dummyMat);
      dial.position.set(-0.001, 0.0208, 0);
      watchGroup.add(dial);
      armGroup.add(watchGroup);
      parts.watch.push(strap, bezel);
      parts.dial.push(dial);
    }

    // === 2. HAND GROUP (Child of armGroup at wrist origin (0,0,0); local -Z -> fingertips!) ===
    const handGroup = new THREE.Group();
    handGroup.name = side < 0 ? 'fp.hand_left' : 'fp.hand_right';
    armGroup.add(handGroup);

    // Single continuous lofted anatomical palm (wrist -> arched dorsum + sculpted thenar pad + hollow + curved MCP ridge)
    const palm = new THREE.Mesh(createAnatomicalPalmGeometry(THREE, innerSign), dummyMat);
    palm.castShadow = true;
    palm.receiveShadow = true;
    handGroup.add(palm);
    parts.skin.push(palm);

    // Articulated 2-segment Index Finger (tip at local (innerSign * 0.024, -0.001, -0.1297))
    const indexProxPivot = new THREE.Group();
    indexProxPivot.position.set(innerSign * 0.024, -0.001, -0.072);
    const indexProx = new THREE.Mesh(createTaperedPhalanxGeometry(THREE, 0.0080, 0.0072, 0.025, false), dummyMat);
    indexProx.position.set(0, 0, -0.0135);
    indexProx.castShadow = true;
    indexProxPivot.add(indexProx);

    const indexDistPivot = new THREE.Group();
    indexDistPivot.position.set(0, 0, -0.026);
    const indexDist = new THREE.Mesh(createTaperedPhalanxGeometry(THREE, 0.0072, 0.0058, 0.022, true), dummyMat);
    indexDist.position.set(0, 0, -0.0146);
    indexDist.castShadow = true;
    indexDistPivot.add(indexDist);
    indexProxPivot.add(indexDistPivot);
    handGroup.add(indexProxPivot);
    parts.skin.push(indexProx, indexDist);

    // Articulated 2-segment Middle, Ring & Pinky Fingers (individual anatomical pivots & progressive cascade)
    const fingerProxGeo = createTaperedPhalanxGeometry(THREE, 0.0080, 0.0071, 0.025, false);
    const fingerDistGeo = createTaperedPhalanxGeometry(THREE, 0.0071, 0.0056, 0.022, true);
    const fingerSpecs = [
      { name: 'middle', x: innerSign * 0.0075, y: -0.0008, z: -0.074, len: 1.06, rad: 0.98, splay: innerSign * -0.018, cascade: 0.08 },
      { name: 'ring', x: innerSign * -0.0095, y: -0.0018, z: -0.071, len: 0.96, rad: 0.92, splay: innerSign * -0.042, cascade: 0.22 },
      { name: 'pinky', x: innerSign * -0.0255, y: -0.0032, z: -0.066, len: 0.81, rad: 0.84, splay: innerSign * -0.072, cascade: 0.36 }
    ];
    const fingerPivots = [];
    for (const f of fingerSpecs) {
      const proxPivot = new THREE.Group();
      proxPivot.position.set(f.x, f.y, f.z);
      proxPivot.rotation.y = f.splay;
      const proxMesh = new THREE.Mesh(fingerProxGeo, dummyMat);
      proxMesh.scale.set(f.rad, f.rad, f.len);
      proxMesh.position.set(0, 0, -0.0135 * f.len);
      proxMesh.castShadow = true;
      proxPivot.add(proxMesh);

      const distPivot = new THREE.Group();
      distPivot.position.set(0, 0, -0.026 * f.len);
      const distMesh = new THREE.Mesh(fingerDistGeo, dummyMat);
      distMesh.scale.set(f.rad, f.rad, f.len);
      distMesh.position.set(0, 0, -0.0144 * f.len);
      distMesh.castShadow = true;
      distPivot.add(distMesh);
      proxPivot.add(distPivot);
      handGroup.add(proxPivot);
      parts.skin.push(proxMesh, distMesh);
      fingerPivots.push({ name: f.name, proxPivot, distPivot, cascade: f.cascade });
    }

    // Articulated 2-segment Opposable Thumb (emerging smoothly from thenar pad)
    const thumbProxPivot = new THREE.Group();
    thumbProxPivot.position.set(innerSign * 0.032, -0.005, -0.028);
    const thumbProx = new THREE.Mesh(createTaperedPhalanxGeometry(THREE, 0.0092, 0.0080, 0.022, false), dummyMat);
    thumbProx.rotation.set(-0.08, innerSign * -0.32, 0);
    thumbProx.position.set(innerSign * 0.007, -0.002, -0.014);
    thumbProx.castShadow = true;
    thumbProxPivot.add(thumbProx);

    const thumbDistPivot = new THREE.Group();
    thumbDistPivot.position.set(innerSign * 0.015, -0.004, -0.029);
    const thumbDist = new THREE.Mesh(createTaperedPhalanxGeometry(THREE, 0.0080, 0.0064, 0.018, true), dummyMat);
    thumbDist.rotation.set(-0.10, innerSign * -0.14, 0);
    thumbDist.position.set(innerSign * 0.003, -0.001, -0.012);
    thumbDist.castShadow = true;
    thumbDistPivot.add(thumbDist);
    thumbProxPivot.add(thumbDistPivot);
    handGroup.add(thumbProxPivot);
    parts.skin.push(thumbProx, thumbDist);

    return {
      side,
      handGroup,
      armGroup,
      watchGroup,
      parts,
      indexProxPivot,
      indexDistPivot,
      fingerPivots,
      thumbProxPivot,
      thumbDistPivot,
      curPos: new THREE.Vector3(),
      curShoulder: new THREE.Vector3(),
      curWristFlex: new THREE.Euler(),
      curScale: 0.84,
      curIndexCurl: side < 0 ? 0.22 : 0.19,
      curFingerCurl: side < 0 ? 0.34 : 0.30,
      curThumbPinch: side < 0 ? 0.18 : 0.16
    };
  }

  setProtagonist(profileId) {
    const prof = PROTAGONIST_PROFILES[profileId] || PROTAGONIST_PROFILES.deng;
    if (this.profile?.id === prof.id) return;
    this.profile = prof;

    const { THREE } = this;
    const skinMat = createRoleMaterial(THREE, 'figure.skin', prof.era, { paletteIndex: prof.skinIndex, noProcedural: true });
    const sleeveMat = createRoleMaterial(THREE, prof.sleeveRole, prof.era);
    const cuffMat = createRoleMaterial(THREE, prof.cuffRole, prof.era, { noProcedural: true });
    const shadowHemMat = createRoleMaterial(THREE, 'rubber.black', prof.era, { noProcedural: true });
    const dialMat = createRoleMaterial(THREE, 'paper.card', prof.era, { noProcedural: true });
    const watchMat = prof.watchRole
      ? createRoleMaterial(THREE, prof.watchRole, prof.era, { noProcedural: true })
      : null;

    for (const h of [this.hands.left, this.hands.right]) {
      for (const m of h.parts.skin) m.material = skinMat;
      for (const m of h.parts.sleeve) m.material = sleeveMat;
      for (const m of h.parts.cuff) m.material = cuffMat;
      for (const m of h.parts.shadowHem) m.material = shadowHemMat;
      for (const m of h.parts.dial) m.material = dialMat;
      if (h.watchGroup) {
        h.watchGroup.visible = Boolean(watchMat);
        if (watchMat) {
          for (const m of h.parts.watch) m.material = watchMat;
        }
      }
    }
  }

  setShotKind(kind = 'work') {
    this.shotKind = kind;
  }

  setSurfaceMode(mode = 'desk') {
    this.surfaceMode = mode === 'standing' ? 'standing' : 'desk';
  }

  setReducedMotion(flag) {
    this.reducedMotion = Boolean(flag);
    if (this.reducedMotion) {
      this.cameraKickY = 0;
      this.cameraKickPitch = 0;
      this.cameraKickZ = 0;
    }
  }

  cancelAction() {
    this.action.active = false;
    this.action.elapsed = 0;
    this.action.targetObj = null;
    this.action.leftKeyPress = null;
    this.action.rightKeyPress = null;
    this.cameraKickY = 0;
    this.cameraKickPitch = 0;
    this.cameraKickZ = 0;
  }

  resetForScene() {
    this.cancelAction();
    this.hoverSide = null;
    this.hoverOffset.left.set(0, 0, 0);
    this.hoverOffset.right.set(0, 0, 0);
    this.cameraKickY = 0;
    this.cameraKickPitch = 0;
    this.cameraKickZ = 0;
    this._snapToRest();
  }

  _isRetractedAtRest() {
    // Retract resting hands cleanly below viewport in standing corridor (no desk) and in close-up inserts (no sliced off-hand stubs!)
    return this.surfaceMode === 'standing' || this.shotKind === 'insert';
  }

  _getWorldUpInCam(out) {
    this.camera.updateMatrixWorld();
    this.camera.getWorldQuaternion(this._tmpQuat);
    this._tmpQuat.invert();
    return out.set(0, 1, 0).applyQuaternion(this._tmpQuat).normalize();
  }

  _restPose(side) {
    if (this._isRetractedAtRest()) {
      return {
        pos: new this.THREE.Vector3(side * 0.34, -0.49, -0.52),
        shoulder: new this.THREE.Vector3(side * 0.48, -0.66, -0.06),
        wristFlex: new this.THREE.Euler(-0.08, side * 0.04, side * -0.06),
        scale: 0.88
      };
    }
    // Wide desk shot: natural relaxed adult shoulder-width (~42 cm) resting stance with subtle asymmetry,
    // leaving bottom center free for desktop props while keeping watch & tailored cuff visible.
    if (side < 0) {
      return {
        pos: new this.THREE.Vector3(-0.215, -0.195, -0.585),
        shoulder: new this.THREE.Vector3(-0.39, -0.36, -0.05),
        wristFlex: new this.THREE.Euler(-0.09, -0.05, 0.075),
        scale: 0.84
      };
    }
    return {
      pos: new this.THREE.Vector3(0.228, -0.198, -0.600),
      shoulder: new this.THREE.Vector3(0.40, -0.36, -0.05),
      wristFlex: new this.THREE.Euler(-0.07, 0.05, -0.06),
      scale: 0.84
    };
  }

  _computeArmBasis(wristPos, shoulderPos, sideNum, outX, outY, outZ) {
    // +Z points wrist -> shoulder (so -Z points shoulder -> wrist -> fingertips!)
    outZ.copy(shoulderPos).sub(wristPos);
    if (outZ.lengthSq() < 1e-6) outZ.set(0, 0, 1);
    else outZ.normalize();

    const worldUp = this._getWorldUpInCam(this._tmpWorldUp);
    this._tmpRefUp.copy(worldUp);
    // Subtle natural forearm pronation tilt toward desk center
    this._tmpRefUp.x += sideNum * -0.10;
    this._tmpRefUp.normalize();

    if (Math.abs(this._tmpRefUp.dot(outZ)) > 0.94) {
      this._tmpRefUp.set(sideNum * -0.12, 1, 0).normalize();
    }
    outX.crossVectors(this._tmpRefUp, outZ).normalize();
    outY.crossVectors(outZ, outX).normalize();
  }

  _applyJointPoses(h) {
    h.armGroup.position.copy(h.curPos);
    h.armGroup.scale.setScalar(h.curScale);

    this._computeArmBasis(h.curPos, h.curShoulder, h.side, this._tmpX, this._tmpY, this._tmpZ);
    this._tmpMat4.makeBasis(this._tmpX, this._tmpY, this._tmpZ);
    h.armGroup.quaternion.setFromRotationMatrix(this._tmpMat4);

    // Strictly bounded organic local wrist flexion inside armGroup (70-degree broken wrists are mathematically impossible!)
    h.handGroup.rotation.set(
      clamp(h.curWristFlex.x, -0.22, 0.12),
      clamp(h.curWristFlex.y, -0.14, 0.14),
      clamp(h.curWristFlex.z, -0.34, 0.34)
    );

    // Graceful organic 2-segment finger arch with progressive anatomical cascade (middle -> ring -> pinky)
    h.indexProxPivot.rotation.x = -h.curIndexCurl * 0.38;
    h.indexDistPivot.rotation.x = -h.curIndexCurl * 0.42;
    for (const fp of h.fingerPivots) {
      const fingerCurl = h.curFingerCurl + fp.cascade * 0.55;
      fp.proxPivot.rotation.x = -fingerCurl * 0.44;
      fp.distPivot.rotation.x = -fingerCurl * 0.46;
    }

    // Corrected right-handed inward thumb opposition (-h.side tucks thumb cleanly toward index finger instead of splaying outward!)
    h.thumbProxPivot.rotation.y = -h.side * h.curThumbPinch * 0.30;
    h.thumbProxPivot.rotation.x = -h.curThumbPinch * 0.16;
    h.thumbDistPivot.rotation.y = -h.side * h.curThumbPinch * 0.18;
    h.thumbDistPivot.rotation.x = -h.curThumbPinch * 0.18;
  }

  _snapToRest() {
    for (const [key, side] of [['left', -1], ['right', 1]]) {
      const h = this.hands[key];
      const r = this._restPose(side);
      h.curPos.copy(r.pos);
      h.curShoulder.copy(r.shoulder);
      h.curWristFlex.copy(r.wristFlex);
      h.curScale = r.scale;
      h.curIndexCurl = side < 0 ? 0.22 : 0.19;
      h.curFingerCurl = side < 0 ? 0.34 : 0.30;
      h.curThumbPinch = side < 0 ? 0.18 : 0.16;
      this._applyJointPoses(h);
    }
  }

  _resolveWorldContactPoint(objOrPos) {
    const { THREE } = this;
    if (objOrPos?.isVector3) return objOrPos.clone();
    if (!objOrPos?.isObject3D) return new THREE.Vector3(0, 0.85, 0);

    objOrPos.updateWorldMatrix(true, true);
    const anchorObj = objOrPos.userData?.handAnchorObj;
    if (anchorObj?.isObject3D) {
      anchorObj.updateWorldMatrix(true, true);
      const box = new THREE.Box3().setFromObject(anchorObj);
      if (!box.isEmpty()) {
        const c = box.getCenter(new THREE.Vector3());
        return new THREE.Vector3(c.x, box.max.y, c.z);
      }
      return anchorObj.getWorldPosition(new THREE.Vector3());
    }
    const anchorLocal = objOrPos.userData?.handAnchorLocal;
    if (anchorLocal?.isVector3) {
      return anchorLocal.clone().applyMatrix4(objOrPos.matrixWorld);
    }
    const box = new THREE.Box3().setFromObject(objOrPos);
    if (box.isEmpty()) return objOrPos.getWorldPosition(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    const size = box.getSize(new THREE.Vector3());
    return new THREE.Vector3(center.x, box.max.y, center.z + Math.min(0.032, size.z * 0.14));
  }

  setHoverTarget(obj, gesture = 'press', { side = 'auto' } = {}) {
    if (!obj || gesture === 'none' || gesture === 'inspect' || this._isRetractedAtRest()) {
      this.hoverSide = null;
      this.hoverOffset.left.set(0, 0, 0);
      this.hoverOffset.right.set(0, 0, 0);
      return;
    }
    const worldPt = this._resolveWorldContactPoint(obj);
    this.camera.updateMatrixWorld();
    const local = this.camera.worldToLocal(worldPt);
    if (local.z >= -0.14 || local.y > 0.16 || local.z < -1.25) {
      this.hoverSide = null;
      this.hoverOffset.left.set(0, 0, 0);
      this.hoverOffset.right.set(0, 0, 0);
      return;
    }
    const both = gesture === 'cotype' || gesture === 'type';
    const chosenSide = both
      ? 'both'
      : (side !== 'auto' ? side : (gesture === 'mouse_click' ? 'right' : (local.x < -0.02 ? 'left' : 'right')));
    this.hoverSide = chosenSide;
    const targetShift = new this.THREE.Vector3(
      clamp(local.x * 0.055, -0.022, 0.022),
      0.015,
      -0.024
    );
    if (chosenSide === 'both') {
      this.hoverOffset.left.set(0.016, 0.016, -0.026);
      this.hoverOffset.right.set(-0.016, 0.016, -0.026);
    } else if (chosenSide === 'left') {
      this.hoverOffset.left.copy(targetShift);
      this.hoverOffset.right.set(0, 0, 0);
    } else {
      this.hoverOffset.right.copy(targetShift);
      this.hoverOffset.left.set(0, 0, 0);
    }
  }

  _computeContactRigPose(contactWorld, sideNum, gesture) {
    const { THREE } = this;
    const isInsert = this.shotKind === 'insert';

    // 1. Add TRUE WORLD +Y surface clearance BEFORE camera projection so fingertips rest ON TOP OF props at ANY camera pitch!
    const worldLift = {
      press: 0.011,
      mouse_click: 0.014,
      place: 0.015,
      flip: 0.016,
      open: 0.016,
      type: 0.016,
      cotype: 0.016,
      pull: 0.018,
      pickup: 0.018
    }[gesture] ?? 0.014;

    const liftedWorld = this._tmpWorldAnchor.copy(contactWorld);
    liftedWorld.y += worldLift;
    this.camera.updateMatrixWorld();
    const contactLocal = this.camera.worldToLocal(liftedWorld.clone());
    // Physical reach anti-clipping guardrail: prevent arms flying up into monitors or stretching through desks
    if (contactLocal.z >= -0.14 || contactLocal.y > 0.16 || contactLocal.z < -1.58) return null;

    const worldUp = this._getWorldUpInCam(this._tmpWorldUp);

    // 2. Ergonomic shoulder entry off bottom-side viewport edge, gently elevated along worldUp so forearm clears raised desk/tray rims!
    const shoulder = new THREE.Vector3(
      clamp(contactLocal.x + sideNum * (isInsert ? 0.22 : 0.28), -0.62, 0.62),
      clamp(contactLocal.y - (isInsert ? 0.22 : 0.30), -0.52, -0.22),
      clamp(contactLocal.z + (isInsert ? 0.44 : 0.54), -0.24, -0.04)
    );
    // Lift shoulder slightly along worldUp in inserts so wrist/cuff arches cleanly ABOVE raised wooden rims (05b) and card edges (02)!
    shoulder.addScaledVector(worldUp, isInsert ? 0.055 : 0.025);

    // 3. Exact orthonormal arm frame pointing straight from shoulder -> contactLocal
    const xAxis = new THREE.Vector3();
    const yAxis = new THREE.Vector3();
    const zAxis = new THREE.Vector3();
    this._computeArmBasis(contactLocal, shoulder, sideNum, xAxis, yAxis, zAxis);

    // 4. Offset wrist backward by the EXACT local position of the active fingertip so fingertip lands dead-on contactLocal (0.000mm error)!
    const innerSign = -sideNum;
    const pressFlexX = -0.135;
    const pressTipLen = 0.1297;
    const pressTipY = -0.0031 * Math.cos(pressFlexX) - (-pressTipLen) * Math.sin(pressFlexX);
    const pressTipDist = -(-0.0031 * Math.sin(pressFlexX) + (-pressTipLen) * Math.cos(pressFlexX));
    const tipSpec = {
      press:       { x: innerSign * 0.025, y: pressTipY, dist: pressTipDist },
      mouse_click: { x: innerSign * 0.018, y: -0.012, dist: 0.112 },
      place:       { x: innerSign * 0.022, y: -0.008, dist: 0.122 },
      flip:        { x: innerSign * 0.022, y: -0.008, dist: 0.122 },
      open:        { x: innerSign * 0.022, y: -0.008, dist: 0.122 },
      type:        { x: innerSign * 0.004, y: -0.010, dist: 0.116 },
      cotype:      { x: innerSign * 0.004, y: -0.010, dist: 0.116 },
      pull:        { x: innerSign * 0.014, y: -0.008, dist: 0.104 },
      pickup:      { x: innerSign * 0.012, y: -0.008, dist: 0.106 }
    }[gesture] || { x: innerSign * 0.024, y: -0.008, dist: 0.122 };

    // Shift shoulder laterally by the same offset as wrist so wrist -> shoulder stays parallel to contactLocal -> origShoulder,
    // then run a 2-pass basis refinement around (wrist, shoulder) so _applyJointPoses hits contactLocal with zero lateral drift.
    shoulder.addScaledVector(xAxis, -tipSpec.x);
    shoulder.x = clamp(shoulder.x, -0.65, 0.65);

    const wrist = contactLocal.clone()
      .addScaledVector(zAxis, tipSpec.dist)
      .addScaledVector(xAxis, -tipSpec.x)
      .addScaledVector(yAxis, -tipSpec.y);
    wrist.z = Math.min(-0.24, wrist.z);

    for (let pass = 0; pass < 2; pass++) {
      this._computeArmBasis(wrist, shoulder, sideNum, xAxis, yAxis, zAxis);
      wrist.copy(contactLocal)
        .addScaledVector(zAxis, tipSpec.dist)
        .addScaledVector(xAxis, -tipSpec.x)
        .addScaledVector(yAxis, -tipSpec.y);
      wrist.z = Math.min(-0.24, wrist.z);
    }

    return { wrist, shoulder };
  }

  _isInActiveScene(obj) {
    let cur = obj;
    while (cur) {
      if (cur.visible === false) return false;
      if (cur.isScene) return true;
      cur = cur.parent;
    }
    return false;
  }

  _applyInspectNod() {
    this.action.active = false;
    this.action.side = 'none';
    this.action.gesture = 'inspect';
    this.action.elapsed = 0;
    this.action.targetObj = null;
    this.action.lastGesture = 'inspect';
    this.action.actionCount++;
    if (!this.reducedMotion) {
      this.cameraKickY = -0.0045;
      this.cameraKickPitch = -0.0065;
      this.cameraKickZ = 0.008;
    }
  }

  _updateLivePeaks() {
    if (this.action.targetObj && this._isInActiveScene(this.action.targetObj)) {
      this.action.worldAnchor.copy(this._resolveWorldContactPoint(this.action.targetObj));
    }
    const gesture = this.action.gesture;
    const chosenSide = this.action.side;
    const restL = this._restPose(-1);
    const restR = this._restPose(1);

    if (chosenSide === 'both') {
      let leftWorld = null;
      let rightWorld = null;
      this.action.leftKeyPress = null;
      this.action.rightKeyPress = null;

      if ((gesture === 'type' || gesture === 'cotype') && typeof this.action.targetObj?.userData?.getTypingTargets === 'function') {
        const targets = this.action.targetObj.userData.getTypingTargets(this.time, gesture === 'cotype' ? 'right' : 'all');
        if (targets?.leftWorld) leftWorld = targets.leftWorld;
        if (targets?.rightWorld) rightWorld = targets.rightWorld;
        if (typeof targets?.leftPress === 'number') this.action.leftKeyPress = clamp(targets.leftPress, 0, 1);
        if (typeof targets?.rightPress === 'number') this.action.rightKeyPress = clamp(targets.rightPress, 0, 1);
      }

      if (!leftWorld || !rightWorld) {
        // Fallback: spread two hands cleanly across shared keyboard along camera-right axis in world space
        const camRightWorld = new this.THREE.Vector3(1, 0, 0).applyQuaternion(this.camera.getWorldQuaternion(this._tmpQuat)).normalize();
        camRightWorld.y = 0;
        if (camRightWorld.lengthSq() > 1e-4) camRightWorld.normalize();
        if (!leftWorld) leftWorld = this.action.worldAnchor.clone().addScaledVector(camRightWorld, -0.056);
        if (!rightWorld) rightWorld = this.action.worldAnchor.clone().addScaledVector(camRightWorld, 0.056);
      }

      const leftPose = this._computeContactRigPose(leftWorld, -1, gesture);
      const rightPose = this._computeContactRigPose(rightWorld, 1, gesture);
      if (!leftPose || !rightPose) return false;
      this.action.peakTargetLeft.copy(leftPose.wrist);
      this.action.peakShoulderLeft.copy(leftPose.shoulder);
      this.action.peakTargetRight.copy(rightPose.wrist);
      this.action.peakShoulderRight.copy(rightPose.shoulder);
      return true;
    } else if (chosenSide === 'left') {
      const leftPose = this._computeContactRigPose(this.action.worldAnchor, -1, gesture);
      if (!leftPose) return false;
      this.action.peakTargetLeft.copy(leftPose.wrist);
      this.action.peakShoulderLeft.copy(leftPose.shoulder);
      this.action.peakTargetRight.copy(restR.pos);
      this.action.peakShoulderRight.copy(restR.shoulder);
      return true;
    } else {
      const rightPose = this._computeContactRigPose(this.action.worldAnchor, 1, gesture);
      if (!rightPose) return false;
      this.action.peakTargetRight.copy(rightPose.wrist);
      this.action.peakShoulderRight.copy(rightPose.shoulder);
      this.action.peakTargetLeft.copy(restL.pos);
      this.action.peakShoulderLeft.copy(restL.shoulder);
      return true;
    }
  }

  triggerAction(objOrPos, gesture = 'press', { side = 'auto' } = {}) {
    if (gesture === 'none') return;
    if (gesture === 'inspect') {
      this._applyInspectNod();
      return;
    }

    const worldPt = this._resolveWorldContactPoint(objOrPos);
    this.camera.updateMatrixWorld();
    const contactLocal = this.camera.worldToLocal(worldPt.clone());

    const chosenSide = gesture === 'cotype' || gesture === 'type'
      ? 'both'
      : (side === 'auto'
          ? (gesture === 'mouse_click' ? 'right' : (contactLocal.x < -0.02 ? 'left' : 'right'))
          : side);

    this.action.active = true;
    this.action.side = chosenSide;
    this.action.gesture = gesture;
    this.action.elapsed = 0;
    this.action.startedAt = typeof performance !== 'undefined' ? performance.now() : 0;
    this.action.duration = gesture === 'cotype'
      ? 1.05
      : (gesture === 'pull' ? 0.30 : (gesture === 'mouse_click' ? 0.58 : 0.84));
    this.action.arcLift = this.shotKind === 'insert' ? 0.036 : 0.044;
    this.action.targetObj = objOrPos?.isObject3D ? objOrPos : null;
    this.action.worldAnchor.copy(worldPt);
    this.action.leftKeyPress = null;
    this.action.rightKeyPress = null;
    this.action.lastGesture = gesture;
    this.action.actionCount++;

    if (!this._updateLivePeaks()) {
      // Out-of-reach hardware: undo actionCount increment inside _applyInspectNod? No, _applyInspectNod counts as the single triggered action!
      this.action.actionCount--;
      this._applyInspectNod();
      return;
    }

    if (!this.reducedMotion) {
      this.cameraKickY = gesture === 'pull' ? -0.0030 : (gesture === 'mouse_click' ? -0.0010 : -0.0016);
      this.cameraKickPitch = gesture === 'pull' ? -0.0034 : (gesture === 'mouse_click' ? -0.0010 : -0.0016);
      this.cameraKickZ = 0;
    }
  }

  update(dt) {
    this.time += dt;

    let reachAmt = 0;
    let strikePhase = 0;
    let arcWeight = 0;
    if (this.action.active) {
      if (!this._updateLivePeaks()) {
        this.action.active = false;
      } else {
        this.action.elapsed = this.action.startedAt > 0 && typeof performance !== 'undefined'
          ? (performance.now() - this.action.startedAt) / 1000
          : (this.action.elapsed + dt);
        const u = this.action.elapsed / this.action.duration;
        const holdEnd = this.action.gesture === 'pull' ? 0.56 : 0.68;
        if (u >= 1) {
          this.action.active = false;
          reachAmt = 0;
        } else if (u < 0.18) {
          reachAmt = easeOutCubic(u / 0.18);
          arcWeight = Math.sin((u / 0.18) * Math.PI);
        } else if (u < holdEnd) {
          reachAmt = 1.0;
          strikePhase = (u - 0.18) / (holdEnd - 0.18);
          arcWeight = 0;
        } else {
          const retU = (u - holdEnd) / (1 - holdEnd);
          reachAmt = 1.0 - easeInOutQuad(retU);
          arcWeight = Math.sin(retU * Math.PI) * 0.42;
        }
      }
    }

    const breathY = this.reducedMotion ? 0 : Math.sin(this.time * 1.75) * 0.0014;
    const breathX = this.reducedMotion ? 0 : Math.cos(this.time * 0.95) * 0.0009;
    this.cameraKickY += (0 - this.cameraKickY) * Math.min(1, dt * 10);
    this.cameraKickPitch += (0 - this.cameraKickPitch) * Math.min(1, dt * 10);
    this.cameraKickZ += (0 - this.cameraKickZ) * Math.min(1, dt * 10);

    for (const [key, side] of [['left', -1], ['right', 1]]) {
      const h = this.hands[key];
      const rest = this._restPose(side);
      const isActing = this.action.active && (this.action.side === 'both' || this.action.side === key);
      const peak = key === 'left' ? this.action.peakTargetLeft : this.action.peakTargetRight;
      const peakSh = key === 'left' ? this.action.peakShoulderLeft : this.action.peakShoulderRight;

      const targetPos = this._tmpTargetPos.copy(rest.pos);
      const targetShoulder = this._tmpTargetShoulder.copy(rest.shoulder);
      if (!this._isRetractedAtRest()) {
        targetPos.x += side * breathX;
        targetPos.y += breathY;
      }

      if (!isActing && (this.hoverSide === key || this.hoverSide === 'both')) {
        targetPos.add(this.hoverOffset[key]);
      }

      let targetScale = rest.scale;
      let flexX = rest.wristFlex.x;
      let flexY = rest.wristFlex.y;
      let flexZ = rest.wristFlex.z;
      let targetIndexCurl = side < 0 ? 0.22 : 0.19;
      let targetFingerCurl = side < 0 ? 0.34 : 0.30;
      let targetThumbPinch = side < 0 ? 0.18 : 0.16;

      if (isActing) {
        targetPos.lerp(peak, reachAmt);
        targetShoulder.lerp(peakSh, reachAmt);
        targetPos.y += arcWeight * this.action.arcLift;
        targetScale = rest.scale + (1.0 - rest.scale) * reachAmt;

        const g = this.action.gesture;
        if (g === 'press') {
          flexX = -0.10 - Math.sin(strikePhase * Math.PI) * 0.05;
          flexY = 0;
          flexZ = side * -0.05;
          targetPos.y -= Math.sin(strikePhase * Math.PI) * 0.007;
          targetIndexCurl = 0.06;
          targetFingerCurl = 0.62;
          targetThumbPinch = 0.38;
        } else if (g === 'mouse_click') {
          flexX = -0.08;
          flexY = 0;
          flexZ = side * -0.06;
          targetPos.x += Math.sin(strikePhase * Math.PI) * 0.008;
          targetIndexCurl = 0.24 + Math.sin(strikePhase * Math.PI) * 0.28;
          targetFingerCurl = 0.44;
          targetThumbPinch = 0.34;
        } else if (g === 'pull') {
          // Corrected right-handed inward palm wrap (thumb up, palm cradling chrome lever!)
          flexX = -0.04 + strikePhase * 0.08;
          flexY = 0;
          flexZ = side * -0.26;
          targetPos.z += strikePhase * 0.016;
          targetIndexCurl = 0.72;
          targetFingerCurl = 0.80;
          targetThumbPinch = 0.72;
        } else if (g === 'flip' || g === 'open') {
          flexX = -0.10;
          flexY = 0;
          flexZ = side * (-0.08 + Math.sin(strikePhase * Math.PI) * 0.12);
          targetPos.y -= Math.sin(strikePhase * Math.PI) * 0.005;
          targetIndexCurl = 0.14;
          targetFingerCurl = 0.46;
          targetThumbPinch = 0.42;
        } else if (g === 'type' || g === 'cotype') {
          const tap = this.reducedMotion ? 0 : Math.sin(this.time * Math.PI * 14 + (side > 0 ? Math.PI : 0));
          const fallbackSin = Math.max(0, tap);
          const rawPress = key === 'left' ? this.action.leftKeyPress : this.action.rightKeyPress;
          const pressAmt = this.reducedMotion ? 0 : (rawPress ?? fallbackSin);
          if (rawPress == null && !this.reducedMotion) {
            targetPos.x += Math.sin(this.time * 5.2 + side) * 0.008;
          }
          targetPos.y -= pressAmt * 0.009 * reachAmt;
          flexX = -0.12 + (rawPress == null ? tap * 0.03 : -pressAmt * 0.04);
          flexY = 0;
          flexZ = side * -0.04;
          targetIndexCurl = 0.22 + pressAmt * 0.34;
          targetFingerCurl = 0.40 + (rawPress == null ? Math.max(0, -tap) * 0.12 : pressAmt * 0.14);
          targetThumbPinch = 0.20;
        } else if (g === 'place') {
          flexX = -0.10;
          flexY = 0;
          flexZ = side * -0.05;
          targetPos.y -= Math.sin(strikePhase * Math.PI) * 0.005;
          targetIndexCurl = 0.12;
          targetFingerCurl = 0.48;
          targetThumbPinch = 0.44;
        } else if (g === 'pickup') {
          flexX = -0.06;
          flexY = 0;
          flexZ = side * -0.22;
          targetPos.y += Math.sin(strikePhase * Math.PI) * 0.014;
          targetIndexCurl = 1.10;
          targetFingerCurl = 1.12;
          targetThumbPinch = 0.72;
        }
      }

      const lerpAlpha = this.reducedMotion ? 1.0 : Math.min(1, dt * 24);
      h.curPos.lerp(targetPos, lerpAlpha);
      h.curShoulder.lerp(targetShoulder, lerpAlpha);
      h.curScale += (targetScale - h.curScale) * lerpAlpha;
      h.curWristFlex.x += (flexX - h.curWristFlex.x) * lerpAlpha;
      h.curWristFlex.y += (flexY - h.curWristFlex.y) * lerpAlpha;
      h.curWristFlex.z += (flexZ - h.curWristFlex.z) * lerpAlpha;
      h.curIndexCurl += (targetIndexCurl - h.curIndexCurl) * lerpAlpha;
      h.curFingerCurl += (targetFingerCurl - h.curFingerCurl) * lerpAlpha;
      h.curThumbPinch += (targetThumbPinch - h.curThumbPinch) * lerpAlpha;

      this._applyJointPoses(h);
    }

    this.root.position.y = this.cameraKickY;
    this.root.position.z = this.cameraKickZ;
    this.root.rotation.x = this.cameraKickPitch;
  }

  getState() {
    return {
      visible: this.root.visible,
      protagonist: this.profile?.id || null,
      protagonistName: this.profile?.name || null,
      shotKind: this.shotKind,
      surfaceMode: this.surfaceMode,
      actionActive: this.action.active,
      activeSide: this.action.side,
      lastGesture: this.action.lastGesture,
      actionCount: this.action.actionCount,
      leftPos: this.hands.left.armGroup.position.toArray().map(n => Number(n.toFixed(3))),
      rightPos: this.hands.right.armGroup.position.toArray().map(n => Number(n.toFixed(3)))
    };
  }
}
