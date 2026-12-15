// app/src/chapter/props.mjs — High-craft archival props (3mm paper, real handles, printed keycaps, coiled desk cord)
import {
  createArchivalFigure,
  createRoleMaterial,
  createSemanticShell,
  createWorldTextTexture,
  createContactShadow
} from '../../vendor/book-style-kit/index.mjs';
import { instantiateRoleModel } from '../runtime/gltf-role-loader.mjs';

/**
 * Classic articulated architect desk lamp with glowing inner tungsten bulb, warm spotlight cone, and feathered circular shadow.
 */
export function buildArticulatedDeskLamp(THREE, era = 'C', { shadeRole = 'metal.painted_steel', scale = 1.0, cordDropDist = 0.44, lampRotY = 0 } = {}) {
  const lamp = createSemanticShell(THREE, 'room.desk_lamp', { era });
  const brassMat = createRoleMaterial(THREE, 'metal.brass', era);
  const shadeInnerMat = createRoleMaterial(THREE, 'light.bulb_tungsten', era, { emissiveIntensity: 1.25 });
  const bulbMat = createRoleMaterial(THREE, 'light.bulb_tungsten', era, { emissiveIntensity: 2.25 });
  const cordMat = createRoleMaterial(THREE, 'rubber.black', era);

  const glb = instantiateRoleModel(THREE, 'architect-desk-lamp', era, { roleOverrides: { 'lamp.shade': shadeRole } });

  const bellPts = [
    new THREE.Vector2(0.116, -0.124),
    new THREE.Vector2(0.112, -0.118),
    new THREE.Vector2(0.102, -0.088),
    new THREE.Vector2(0.078, -0.044),
    new THREE.Vector2(0.044, -0.012),
    new THREE.Vector2(0.024, 0.000)
  ];

  const powerBtn = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.010, 0.010, 12), brassMat);
  powerBtn.position.set(0.048, 0.025, 0.030);
  lamp.add(powerBtn);

  const armBase = new THREE.Group();
  armBase.position.set(0, 0.040, 0);
  const lowerPivot = new THREE.Group();
  lowerPivot.rotation.z = 0.24;
  lowerPivot.rotation.x = -0.06;
  armBase.add(lowerPivot);

  const elbow = new THREE.Group();
  elbow.position.set(0, 0.24, 0);
  lowerPivot.add(elbow);

  const upperPivot = new THREE.Group();
  upperPivot.rotation.z = -1.16;
  upperPivot.rotation.x = 0.22;
  elbow.add(upperPivot);

  const shadeAssembly = new THREE.Group();
  shadeAssembly.position.set(0, 0.22, 0);
  shadeAssembly.rotation.z = 0.52;
  shadeAssembly.rotation.x = 0.20;

  if (glb) {
    lamp.add(glb.root);
  } else {
    const baseMat = createRoleMaterial(THREE, shadeRole, era);
    const chromeMat = createRoleMaterial(THREE, 'metal.chrome', era);
    const shadeOuterMat = createRoleMaterial(THREE, shadeRole, era);

    const basePts = [
      new THREE.Vector2(0.001, 0),
      new THREE.Vector2(0.092, 0),
      new THREE.Vector2(0.092, 0.012),
      new THREE.Vector2(0.082, 0.020),
      new THREE.Vector2(0.064, 0.024),
      new THREE.Vector2(0.028, 0.032),
      new THREE.Vector2(0.020, 0.044),
      new THREE.Vector2(0.001, 0.044)
    ];
    const base = new THREE.Mesh(new THREE.LatheGeometry(basePts, 28), baseMat);
    base.castShadow = true;
    base.receiveShadow = true;
    lamp.add(base);

    for (const offset of [-0.011, 0.011]) {
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.0042, 0.0042, 0.24, 10), chromeMat);
      rod.position.set(offset, 0.12, 0);
      rod.castShadow = true;
      lowerPivot.add(rod);
    }

    const elbowBlock = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.013, 0.034, 16), brassMat);
    elbowBlock.rotation.z = Math.PI / 2;
    elbow.add(elbowBlock);
    const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.010, 0.010, 0.012, 12), brassMat);
    knob.rotation.z = Math.PI / 2;
    knob.position.set(0.022, 0, 0);
    elbow.add(knob);

    const upperRod = new THREE.Mesh(new THREE.CylinderGeometry(0.0055, 0.0055, 0.22, 10), chromeMat);
    upperRod.position.set(0, 0.11, 0);
    upperRod.castShadow = true;
    upperPivot.add(upperRod);

    const neckCap = new THREE.Mesh(new THREE.CylinderGeometry(0.020, 0.026, 0.042, 18), brassMat);
    neckCap.position.set(0, 0.012, 0);
    shadeAssembly.add(neckCap);

    const outerBell = new THREE.Mesh(new THREE.LatheGeometry(bellPts, 32), shadeOuterMat);
    outerBell.castShadow = true;
    shadeAssembly.add(outerBell);
  }

  const innerMat = shadeInnerMat.clone();
  innerMat.side = THREE.BackSide;
  const innerBell = new THREE.Mesh(
    new THREE.LatheGeometry(bellPts.map(p => new THREE.Vector2(p.x * 0.94, p.y + 0.003)), 28),
    innerMat
  );
  shadeAssembly.add(innerBell);

  // Glowing frosted tungsten bulb peeking cleanly at the open bell mouth (matches ref-montreal-work.png warm bulb core!)
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.036, 18, 16), bulbMat);
  bulb.scale.set(0.96, 1.22, 0.96);
  bulb.position.set(0, -0.116, 0.010);
  shadeAssembly.add(bulb);

  // Restrained warm tungsten local glow inside the bell (rich amber warmth without white-out glare beneath base!)
  const warmGlow = new THREE.PointLight('#FFB347', 3.4, 2.9, 1.55);
  warmGlow.position.set(0, -0.15, 0.04);
  shadeAssembly.add(warmGlow);

  upperPivot.add(shadeAssembly);
  lamp.add(armBase);

  // Grounded flat desktop power cord exiting cleanly out the back toward world -Z (compensated for lampRotY) and draping over rear desk lip!
  const d = Math.max(0.20, Math.min(0.85, cordDropDist));
  const backX = Math.sin(lampRotY);
  const backZ = -Math.cos(lampRotY);
  const cordPts = [
    new THREE.Vector3(backX * 0.088, 0.0032, backZ * 0.088),
    new THREE.Vector3(backX * (d * 0.48), 0.0030, backZ * (d * 0.48)),
    new THREE.Vector3(backX * (d * 0.82), 0.0029, backZ * (d * 0.82)),
    new THREE.Vector3(backX * (d + 0.006), 0.0028, backZ * (d + 0.006)),
    new THREE.Vector3(backX * (d + 0.022), -0.018, backZ * (d + 0.022)),
    new THREE.Vector3(backX * (d + 0.026), -0.32, backZ * (d + 0.026))
  ];
  const cordCurve = new THREE.CatmullRomCurve3(cordPts, false, 'centripetal');
  const cordMesh = new THREE.Mesh(new THREE.TubeGeometry(cordCurve, 28, 0.0032, 8, false), cordMat);
  cordMesh.castShadow = true;
  lamp.add(cordMesh);
  // Subtle dark contact shadow strip along flat desktop segment so cord visually glues to tabletop
  const cordFlatShadowPts = cordPts.slice(0, 4).map(p => new THREE.Vector3(p.x, 0.0009, p.z));
  const cordShadowMat = new THREE.MeshBasicMaterial({ color: '#1F1B17', transparent: true, opacity: 0.24, depthWrite: false });
  const cordFlatShadow = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(cordFlatShadowPts, false, 'centripetal'), 16, 0.0048, 6, false), cordShadowMat);
  cordFlatShadow.scale.y = 0.15;
  lamp.add(cordFlatShadow);
  lamp.add(createContactShadow(THREE, 0.21, 0.21, 0.36));
  if (scale !== 1.0) lamp.scale.setScalar(scale);

  // Interactive brass power button toggle: physically switches tungsten bulb, inner shade & warm pool ON/OFF!
  lamp.userData.isOn = true;
  lamp.userData.toggle = () => {
    lamp.userData.isOn = !lamp.userData.isOn;
    const on = lamp.userData.isOn;
    powerBtn.position.y = on ? 0.025 : 0.0215;
    bulbMat.emissiveIntensity = on ? 2.25 : 0.06;
    innerMat.emissiveIntensity = on ? 1.25 : 0.03;
    warmGlow.intensity = on ? 3.4 : 0.0;
    return on;
  };
  lamp.userData.handAnchorLocal = new THREE.Vector3(0.048, 0.030, 0.030);
  return lamp;
}

/**
 * Warm stoneware ceramic conference coffee cup with sculpted recessed saucer well, dark coffee liquid & curved handle.
 */
export function buildCoffeeCup(THREE, era = 'C') {
  const group = createSemanticShell(THREE, 'prop.coffee_cup', { era });
  const ceramic = createRoleMaterial(THREE, 'ceramic.white.stoneware', era);
  const coffee = createRoleMaterial(THREE, 'plastic.matte_black.phone_handset', era, { noProcedural: true });

  // Sculpted recessed stoneware saucer with raised lip (never blows out pure white!)
  const saucerPts = [
    new THREE.Vector2(0.001, 0.000),
    new THREE.Vector2(0.042, 0.000),
    new THREE.Vector2(0.068, 0.011),
    new THREE.Vector2(0.070, 0.015),
    new THREE.Vector2(0.063, 0.015),
    new THREE.Vector2(0.040, 0.006),
    new THREE.Vector2(0.032, 0.004),
    new THREE.Vector2(0.001, 0.004)
  ];
  const saucer = new THREE.Mesh(new THREE.LatheGeometry(saucerPts, 28), ceramic);
  saucer.castShadow = true;
  saucer.receiveShadow = true;
  group.add(saucer);

  const cupBody = new THREE.Group();
  const outerPts = [
    new THREE.Vector2(0.001, 0.005),
    new THREE.Vector2(0.030, 0.005),
    new THREE.Vector2(0.038, 0.076),
    new THREE.Vector2(0.033, 0.076),
    new THREE.Vector2(0.027, 0.018),
    new THREE.Vector2(0.001, 0.018)
  ];
  const cup = new THREE.Mesh(new THREE.LatheGeometry(outerPts, 24), ceramic);
  cup.castShadow = true;
  cupBody.add(cup);

  const liquid = new THREE.Mesh(new THREE.CircleGeometry(0.033, 20), coffee);
  liquid.rotation.x = -Math.PI / 2;
  liquid.position.y = 0.066;
  cupBody.add(liquid);

  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.019, 0.0045, 10, 18, Math.PI * 1.25), ceramic);
  handle.position.set(0.035, 0.043, 0);
  handle.rotation.z = -Math.PI * 0.62;
  cupBody.add(handle);
  group.add(cupBody);

  group.add(createContactShadow(THREE, 0.145, 0.145, 0.34));
  group.userData.cupBody = cupBody;
  return group;
}

/**
 * Precision-machined slotted mechanical lever with generous front nameplate apron (zero bevel clipping!).
 */
export function buildSlottedLever(THREE, { id, era = 'D', handleRole = 'metal.chrome', label = 'RUN' } = {}) {
  const shell = createSemanticShell(THREE, id, { era });
  const plateMat = createRoleMaterial(THREE, 'metal.brushed.machined', era);
  const darkSlotMat = createRoleMaterial(THREE, 'plastic.matte_black', era);
  const chromeMat = createRoleMaterial(THREE, 'metal.chrome', era);
  const gripMat = createRoleMaterial(THREE, handleRole, era);

  const plate = new THREE.Mesh(new THREE.BoxGeometry(0.118, 0.016, 0.194), plateMat);
  plate.position.set(0, 0.008, 0.014);
  plate.castShadow = true;
  plate.receiveShadow = true;
  shell.add(plate);

  for (const sx of [-1, 1]) {
    for (const sz of [-0.070, 0.096]) {
      const screw = new THREE.Mesh(new THREE.CylinderGeometry(0.0052, 0.0052, 0.005, 10), chromeMat);
      screw.position.set(sx * 0.046, 0.018, sz);
      shell.add(screw);
    }
  }

  const cheekShape = new THREE.Shape();
  cheekShape.moveTo(-0.060, 0);
  cheekShape.lineTo(0.060, 0);
  cheekShape.quadraticCurveTo(0.052, 0.045, 0, 0.050);
  cheekShape.quadraticCurveTo(-0.052, 0.045, -0.060, 0);
  const cheekGeo = new THREE.ExtrudeGeometry(cheekShape, { depth: 0.014, bevelEnabled: true, bevelThickness: 0.002, bevelSize: 0.002, bevelSegments: 2 });
  cheekGeo.rotateY(Math.PI / 2);

  for (const sx of [-1, 1]) {
    const cheek = new THREE.Mesh(cheekGeo, plateMat);
    cheek.position.set(sx * 0.018 - 0.007, 0.015, -0.004);
    cheek.castShadow = true;
    shell.add(cheek);
  }

  const slot = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.040, 0.108), darkSlotMat);
  slot.position.set(0, 0.032, -0.004);
  shell.add(slot);

  // Angled 32-deg machined front nameplate bezel facing the camera (ensures >= 16px crisp legibility!)
  const bezelWedge = new THREE.Mesh(new THREE.BoxGeometry(0.106, 0.018, 0.044), plateMat);
  bezelWedge.position.set(0, 0.014, 0.088);
  bezelWedge.rotation.x = 0.56;
  bezelWedge.castShadow = true;
  shell.add(bezelWedge);
  const lblTex = createWorldTextTexture(THREE, [label], {
    typeRole: 'type.modern_sans', era, width: 240, height: 84, bg: '#ECEEEB', fg: '#100E0C', fontSize: 42, padding: 6, align: 'center', border: false
  });
  const lblMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.098, 0.036), createRoleMaterial(THREE, 'paper.card.matte', era, { map: lblTex }));
  lblMesh.position.set(0, 0.0235, 0.093);
  lblMesh.rotation.x = -Math.PI / 2 + 0.56;
  shell.add(lblMesh);

  const pivot = new THREE.Group();
  pivot.position.set(0, 0.026, -0.004);
  pivot.rotation.x = -0.34;

  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.0065, 0.0085, 0.105, 14), chromeMat);
  shaft.position.y = 0.052;
  shaft.castShadow = true;
  pivot.add(shaft);

  const gripPts = [
    new THREE.Vector2(0.0065, 0.000),
    new THREE.Vector2(0.0115, 0.006),
    new THREE.Vector2(0.0155, 0.022),
    new THREE.Vector2(0.0170, 0.046),
    new THREE.Vector2(0.0140, 0.062),
    new THREE.Vector2(0.006, 0.068),
    new THREE.Vector2(0.001, 0.070)
  ];
  const grip = new THREE.Mesh(new THREE.LatheGeometry(gripPts, 20), gripMat);
  grip.position.y = 0.095;
  grip.castShadow = true;
  pivot.add(grip);

  shell.add(pivot);
  shell.add(createContactShadow(THREE, 0.16, 0.24, 0.48));
  shell.userData.pivot = pivot;
  shell.userData.handAnchorObj = grip;
  return shell;
}

/**
 * Industrial bat-handle toggle switch box with bold high-contrast labels cleanly separated from toggle nut.
 */
export function buildToggleSwitch(THREE, { id, era = 'D', labelTop = 'A', labelBottom = 'B', housingRole = 'metal.brushed.machined' } = {}) {
  const shell = createSemanticShell(THREE, id, { era });
  const bodyMat = createRoleMaterial(THREE, housingRole === 'metal.brushed' ? 'metal.brushed.machined' : housingRole, era);
  const chromeMat = createRoleMaterial(THREE, 'metal.chrome', era);
  const bezelMat = createRoleMaterial(THREE, 'metal.painted_steel', era);

  // Sloped 26-deg machined lab switch console so top/bottom labels stay large & razor-sharp (>= 16px!)
  const consoleShape = new THREE.Shape();
  consoleShape.moveTo(-0.072, 0);
  consoleShape.lineTo(0.072, 0);
  consoleShape.lineTo(0.072, 0.014);
  consoleShape.lineTo(-0.072, 0.056);
  consoleShape.closePath();
  const cGeo = new THREE.ExtrudeGeometry(consoleShape, { depth: 0.194, bevelEnabled: true, bevelThickness: 0.0025, bevelSize: 0.0025, bevelSegments: 2 });
  cGeo.rotateY(-Math.PI / 2);
  cGeo.translate(0.097, 0.002, 0);
  const housing = new THREE.Mesh(cGeo, bodyMat);
  housing.castShadow = true;
  housing.receiveShadow = true;
  shell.add(housing);

  const slopeAngle = 0.285;
  const slopeGroup = new THREE.Group();
  slopeGroup.position.set(0, 0.0415, 0);
  slopeGroup.rotation.x = slopeAngle;

  // Satin brushed-aluminum faceplate with generous top/bottom/right margins clear of bezel & toggle nut!
  const faceTex = createWorldTextTexture(THREE, [labelTop, '', labelBottom], {
    typeRole: 'type.modern_sans', era, width: 340, height: 196, bg: '#D6DCE1', fg: '#0B0908', fontSize: 29, padding: 22, border: false
  });
  const faceMat = createRoleMaterial(THREE, 'metal.brushed', era, { map: faceTex });
  faceMat.metalness = 0.20;
  faceMat.roughness = 0.42;
  const face = new THREE.Mesh(new THREE.PlaneGeometry(0.180, 0.128), faceMat);
  face.rotation.x = -Math.PI / 2;
  face.position.y = 0.002;
  slopeGroup.add(face);
  const screwGeo = new THREE.CylinderGeometry(0.0036, 0.0036, 0.003, 10);
  const screwInst = new THREE.InstancedMesh(screwGeo, chromeMat, 4);
  const sDummy = new THREE.Object3D();
  let sIdx = 0;
  for (const sx of [-0.080, 0.080]) {
    for (const sz of [-0.054, 0.054]) {
      sDummy.position.set(sx, 0.0032, sz);
      sDummy.updateMatrix();
      screwInst.setMatrixAt(sIdx++, sDummy.matrix);
    }
  }
  screwInst.instanceMatrix.needsUpdate = true;
  slopeGroup.add(screwInst);

  const nut = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.013, 0.011, 6), chromeMat);
  nut.position.set(0.054, 0.006, 0);
  slopeGroup.add(nut);

  const pivot = new THREE.Group();
  pivot.position.set(0.054, 0.007, 0);
  pivot.rotation.x = -0.72;
  const batPts = [
    new THREE.Vector2(0.0038, 0),
    new THREE.Vector2(0.0052, 0.018),
    new THREE.Vector2(0.0088, 0.048),
    new THREE.Vector2(0.0070, 0.056),
    new THREE.Vector2(0.001, 0.058)
  ];
  const bat = new THREE.Mesh(new THREE.LatheGeometry(batPts, 16), chromeMat);
  bat.castShadow = true;
  pivot.add(bat);
  slopeGroup.add(pivot);

  const ledA = new THREE.Mesh(new THREE.SphereGeometry(0.0052, 10, 10), createRoleMaterial(THREE, 'light.indicator', era, { paletteIndex: 0, emissiveIntensity: 1.05 }));
  ledA.position.set(0.076, 0.004, -0.038);
  const ledBMat = createRoleMaterial(THREE, 'light.indicator', era, { paletteIndex: 2, emissiveIntensity: 0.02 }).clone();
  ledBMat.color.set('#2B3A2E');
  const ledB = new THREE.Mesh(new THREE.SphereGeometry(0.0052, 10, 10), ledBMat);
  ledB.position.set(0.076, 0.004, 0.038);
  const collarGeo = new THREE.CylinderGeometry(0.0078, 0.0084, 0.004, 14);
  const collarInst = new THREE.InstancedMesh(collarGeo, bezelMat, 2);
  [-0.038, 0.038].forEach((lz, i) => {
    sDummy.position.set(0.076, 0.003, lz);
    sDummy.updateMatrix();
    collarInst.setMatrixAt(i, sDummy.matrix);
  });
  collarInst.instanceMatrix.needsUpdate = true;
  slopeGroup.add(collarInst);
  slopeGroup.add(ledA, ledB);
  shell.add(slopeGroup);
  shell.add(createContactShadow(THREE, 0.24, 0.18, 0.48));

  shell.userData.pivot = pivot;
  shell.userData.handAnchorObj = bat;
  shell.userData.setAlt = isAlt => {
    // Tilt decisively forward/down (+1.16) toward active lower label, or back/up (-0.72) toward active upper label
    pivot.rotation.x = isAlt ? 1.16 : -0.72;
    ledA.material.color.set(isAlt ? '#3D362A' : '#F5A431');
    ledA.material.emissiveIntensity = isAlt ? 0.02 : 1.05;
    ledB.material.color.set(isAlt ? '#4E8C57' : '#2B3A2E');
    ledB.material.emissiveIntensity = isAlt ? 1.05 : 0.02;
  };
  return shell;
}

/**
 * Precision machined brushed-aluminum twin-rail dispatch track + muted terracotta DEADLINE GATE!
 */
export function buildDispatchTrack(THREE, era = 'D') {
  const group = createSemanticShell(THREE, 's4.track_strip', { era });
  const alumMat = createRoleMaterial(THREE, 'metal.brushed.machined', era);
  const bedMat = createRoleMaterial(THREE, 'metal.brushed.track_bed', era);

  const bed = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.010, 0.64), bedMat);
  bed.position.y = 0.005;
  bed.receiveShadow = true;
  group.add(bed);

  for (const rx of [-0.082, 0.082]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.022, 0.64), alumMat);
    rail.position.set(rx, 0.011, 0);
    rail.castShadow = true;
    group.add(rail);
  }
  for (const rx of [-0.032, 0.032]) {
    const innerRail = new THREE.Mesh(new THREE.BoxGeometry(0.007, 0.015, 0.62), alumMat);
    innerRail.position.set(rx, 0.0075, 0);
    group.add(innerRail);
  }
  for (const rz of [-0.316, 0.316]) {
    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.184, 0.024, 0.012), alumMat);
    cap.position.set(0, 0.012, rz);
    group.add(cap);
  }

  const gateGroup = createSemanticShell(THREE, 's4.deadline_gate', { era });
  for (const gx of [-0.104, 0.104]) {
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.072, 0.036), alumMat);
    pillar.position.set(gx, 0.036, 0);
    pillar.castShadow = true;
    gateGroup.add(pillar);
  }
  const headerMat = createRoleMaterial(THREE, 'plastic.colored.deadline_gate', era, { noProcedural: true }).clone();
  const headerBody = new THREE.Mesh(
    new THREE.BoxGeometry(0.242, 0.056, 0.030),
    headerMat
  );
  headerBody.position.set(0, 0.064, 0);
  headerBody.castShadow = true;
  gateGroup.add(headerBody);

  const gateTex = createWorldTextTexture(THREE, ['DEADLINE GATE', '红线截止闸 · 0.5s (演示)'], {
    typeRole: 'type.modern_sans', era, width: 360, height: 108, bg: '#8B4439', fg: '#F4F0E6', accent: '#F4F0E6', fontSize: 22, padding: 12, align: 'center', border: false
  });
  const headerFront = new THREE.Mesh(
    new THREE.PlaneGeometry(0.234, 0.052),
    createRoleMaterial(THREE, 'paper.card.matte', era, { map: gateTex })
  );
  headerFront.position.set(0, 0.064, 0.016);
  gateGroup.add(headerFront);
  group.add(gateGroup);
  group.add(createContactShadow(THREE, 0.24, 0.70, 0.48));
  group.userData.gateGroup = gateGroup;
  group.userData.headerMat = headerMat;

  return group;
}

/**
 * Standing angled brushed-steel receipt easel with top metallic spring binder clip & 3mm crisp slip.
 */
export function buildReceiptClipboard(THREE, { id, era = 'D', paperMat, scale = 1.0 } = {}) {
  const shell = createSemanticShell(THREE, id, { era });
  const steelMat = createRoleMaterial(THREE, 'metal.brushed.machined', era);
  const chromeMat = createRoleMaterial(THREE, 'metal.chrome', era);
  const clipDark = createRoleMaterial(THREE, 'plastic.matte_black.phone_handset', era);

  const foot = new THREE.Mesh(new THREE.BoxGeometry(0.23, 0.009, 0.11), steelMat);
  foot.position.set(0, 0.0045, 0.01);
  foot.castShadow = true;
  shell.add(foot);

  const boardGroup = new THREE.Group();
  boardGroup.position.set(0, 0.145, -0.015);
  boardGroup.rotation.x = -0.18;

  const backplate = new THREE.Mesh(new THREE.BoxGeometry(0.228, 0.275, 0.007), steelMat);
  backplate.castShadow = true;
  boardGroup.add(backplate);

  const slip = new THREE.Mesh(new THREE.BoxGeometry(0.205, 0.244, 0.003), paperMat);
  slip.position.set(0, -0.008, 0.005);
  boardGroup.add(slip);

  // Sculpted pressed-chrome bulldog binder clip (beveled clamp jaw + twin rolled spring-wire lever loops + dark under-shadow!)
  const clipShadowLip = new THREE.Mesh(new THREE.BoxGeometry(0.106, 0.006, 0.018), clipDark);
  clipShadowLip.position.set(0, 0.110, 0.009);
  boardGroup.add(clipShadowLip);
  const clipJaw = new THREE.Mesh(new THREE.BoxGeometry(0.102, 0.024, 0.018), chromeMat);
  clipJaw.position.set(0, 0.123, 0.011);
  clipJaw.castShadow = true;
  boardGroup.add(clipJaw);
  for (const rx of [-0.036, 0.036]) {
    const rivet = new THREE.Mesh(new THREE.CylinderGeometry(0.0048, 0.0048, 0.006, 10), steelMat);
    rivet.rotation.x = Math.PI / 2;
    rivet.position.set(rx, 0.123, 0.020);
    boardGroup.add(rivet);
  }
  const clipHinge = new THREE.Mesh(new THREE.CylinderGeometry(0.0078, 0.0078, 0.076, 14), steelMat);
  clipHinge.rotation.z = Math.PI / 2;
  clipHinge.position.set(0, 0.137, 0.011);
  boardGroup.add(clipHinge);
  // Twin curved chrome bulldog spring-wire grip loops arching cleanly above the hinge!
  for (const [dz, hOff] of [[0.003, 0.025], [-0.004, 0.021]]) {
    const loopCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.022, 0.136, 0.010 + dz),
      new THREE.Vector3(-0.027, 0.136 + hOff * 0.85, 0.008 + dz),
      new THREE.Vector3(0.000, 0.136 + hOff, 0.007 + dz),
      new THREE.Vector3(0.027, 0.136 + hOff * 0.85, 0.008 + dz),
      new THREE.Vector3(0.022, 0.136, 0.010 + dz)
    ]);
    boardGroup.add(new THREE.Mesh(new THREE.TubeGeometry(loopCurve, 20, 0.0036, 10, false), chromeMat));
  }

  shell.add(boardGroup);
  shell.add(createContactShadow(THREE, 0.26, 0.15, 0.46));
  shell.userData.boardGroup = boardGroup;
  if (scale !== 1.0) shell.scale.setScalar(scale);
  return shell;
}

/**
 * Sculpted 2010s unbranded VoIP office telephone: clear charcoal/handset separation, printed 0-9 keypad, grounded coiled cord!
 */
export function buildOfficeTelephone(THREE, era = 'D') {
  const shell = createSemanticShell(THREE, 's4.desk_phone', { era });
  const glb = instantiateRoleModel(THREE, 'voip-telephone', era);
  let handsetNode;
  let cordOn;
  let cordOff;
  let hookPlunger;

  if (glb) {
    shell.add(glb.root);
    handsetNode = glb.parts.handset || glb.root.getObjectByName('handset');
    cordOn = glb.parts.phone_cord_onhook;
    cordOff = glb.parts.phone_cord_offhook;
    hookPlunger = glb.parts.hook_plunger;
    if (cordOn) cordOn.visible = true;
    if (cordOff) cordOff.visible = false;
  } else {
    const bodyMat = createRoleMaterial(THREE, 'plastic.matte_black.phone_body', era);
    const handsetMat = createRoleMaterial(THREE, 'plastic.matte_black.phone_handset', era);
    const cradleMat = createRoleMaterial(THREE, 'metal.painted_steel', era);
    const cordMat = createRoleMaterial(THREE, 'rubber.black', era);

    const wedge = new THREE.Shape();
    wedge.moveTo(-0.115, 0);
    wedge.lineTo(0.115, 0);
    wedge.lineTo(0.115, 0.036);
    wedge.lineTo(-0.085, 0.095);
    wedge.lineTo(-0.115, 0.095);
    wedge.closePath();
    const bodyGeo = new THREE.ExtrudeGeometry(wedge, { depth: 0.21, bevelEnabled: true, bevelThickness: 0.005, bevelSize: 0.005, bevelSegments: 2 });
    bodyGeo.rotateY(-Math.PI / 2);
    bodyGeo.translate(0.105, 0.004, 0);
    const body = new THREE.Mesh(bodyGeo, bodyMat);
    body.castShadow = true;
    body.receiveShadow = true;
    shell.add(body);

    // Subtle recessed cradle strip under handset for crisp silhouette separation
    const cradleWell = new THREE.Mesh(new THREE.BoxGeometry(0.062, 0.008, 0.18), cradleMat);
    cradleWell.position.set(-0.065, 0.072, 0.004);
    cradleWell.rotation.x = 0.28;
    shell.add(cradleWell);

    const handsetGroup = new THREE.Group();
    handsetGroup.position.set(-0.065, 0.095, 0.005);
    // Sleeker Era-D contoured VoIP handset bridge + beveled ergonomic ear/mouthpiece cups
    const arcCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, -0.006, -0.088),
      new THREE.Vector3(0, 0.017, -0.042),
      new THREE.Vector3(0, 0.019, 0.000),
      new THREE.Vector3(0, 0.017, 0.042),
      new THREE.Vector3(0, -0.006, 0.088)
    ]);
    const gripTube = new THREE.Mesh(new THREE.TubeGeometry(arcCurve, 24, 0.0125, 14, false), handsetMat);
    gripTube.scale.set(1.22, 0.68, 1.0);
    gripTube.castShadow = true;
    handsetGroup.add(gripTube);
    const cupPts = [
      new THREE.Vector2(0.001, -0.014),
      new THREE.Vector2(0.018, -0.014),
      new THREE.Vector2(0.022, -0.006),
      new THREE.Vector2(0.020, 0.008),
      new THREE.Vector2(0.013, 0.014),
      new THREE.Vector2(0.001, 0.014)
    ];
    const cupGeo = new THREE.LatheGeometry(cupPts, 20);
    for (const hz of [-0.086, 0.086]) {
      const cup = new THREE.Mesh(cupGeo, handsetMat);
      cup.scale.set(0.95, 1.0, 1.18);
      cup.position.set(0, -0.006, hz);
      cup.rotation.x = hz < 0 ? 0.14 : -0.14;
      cup.castShadow = true;
      handsetGroup.add(cup);
    }
    shell.add(handsetGroup);
    handsetNode = handsetGroup;

    // Fuller sweeping coiled handset cord entering phone's LEFT SIDEWALL cleanly (ZERO top-shell bleed!)
    const cordCenterline = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.109, 0.024, 0.082),
      new THREE.Vector3(-0.132, 0.008, 0.118),
      new THREE.Vector3(-0.176, 0.0048, 0.112),
      new THREE.Vector3(-0.200, 0.0048, 0.050),
      new THREE.Vector3(-0.172, 0.0048, -0.014),
      new THREE.Vector3(-0.112, 0.018, -0.022)
    ]);
    const coilPts = [];
    for (let i = 0; i <= 116; i++) {
      const t = i / 116;
      const p = cordCenterline.getPoint(t);
      const amp = Math.sin(t * Math.PI) * 0.0054;
      const angle = t * Math.PI * 30;
      coilPts.push(new THREE.Vector3(p.x + Math.cos(angle) * amp, Math.max(0.0034, p.y + Math.sin(angle) * amp * 0.55), p.z));
    }
    const coilMesh = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(coilPts), 140, 0.0031, 8, false), cordMat);
    coilMesh.castShadow = true;
    shell.add(coilMesh);
  }

  const slopeY = z => 0.098 - (z + 0.085) * 0.295;
  const lcdTex = createWorldTextTexture(THREE, ['LINE 1 · READY', '10:42 AM'], {
    typeRole: 'type.typewriter', era, width: 240, height: 96, bg: '#95ABA0', fg: '#161C19', fontSize: 19, padding: 14, border: false
  });
  const lcdZ = -0.052;
  const lcdMat = createRoleMaterial(THREE, 'screen.lcd', era, { map: lcdTex, emissiveIntensity: 0.18 });
  const lcd = new THREE.Mesh(new THREE.PlaneGeometry(0.084, 0.043), lcdMat);
  lcd.position.set(0.030, slopeY(lcdZ) + 0.007, lcdZ);
  lcd.rotation.x = -Math.PI / 2 + 0.285;
  shell.add(lcd);
  shell.userData.lcdMat = lcdMat;

  const digits = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'];
  const keySideMat = createRoleMaterial(THREE, 'plastic.matte_black.phone_handset', era, { noProcedural: true });
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 3; c++) {
      const d = digits[r * 3 + c];
      const kTex = createWorldTextTexture(THREE, [d], {
        typeRole: 'type.modern_sans', era, width: 64, height: 48, bg: '#4A4E54', fg: '#F2EFE7', fontSize: 26, padding: 8, align: 'center', border: false
      });
      const keyTopMat = createRoleMaterial(THREE, 'plastic.matte_black.phone_body', era, { map: kTex });
      const bz = 0.005 + r * 0.024;
      const btn = new THREE.Mesh(
        new THREE.BoxGeometry(0.021, 0.009, 0.016),
        [keySideMat, keySideMat, keyTopMat, keySideMat, keySideMat, keySideMat]
      );
      btn.position.set(0.006 + c * 0.029, slopeY(bz) + 0.008, bz);
      btn.rotation.x = 0.285;
      shell.add(btn);
    }
  }

  const cordShadow = createContactShadow(THREE, 0.19, 0.18, 0.48);
  cordShadow.position.set(-0.145, 0.0014, 0.055);
  shell.add(cordShadow);

  const ringLedMat = createRoleMaterial(THREE, 'light.indicator', era, { paletteIndex: 0, emissiveIntensity: 0.0 }).clone();
  ringLedMat.color.set('#3A332B');
  ringLedMat.emissiveIntensity = 0.0;
  const ringLed = new THREE.Mesh(new THREE.SphereGeometry(0.0044, 10, 10), ringLedMat);
  ringLed.scale.set(1, 0.65, 1);
  ringLed.position.set(0.091, slopeY(-0.062) + 0.0065, -0.062);
  shell.add(ringLed);

  // Synchronized millimeter-exact constants from assets/blender/voip_telephone.py
  const ONHOOK_POS = [-0.065, 0.095, 0.005];
  const ONHOOK_ROT = [0.0, 0.0, 0.0];
  const OFFHOOK_POS = [-0.172, 0.0232, -0.010];
  const OFFHOOK_ROT = [0.0, 0.16, 0.0];
  const LIFT_POS = [-0.095, 0.225, 0.085];
  const LIFT_ROT = [0.24, 0.14, -0.22];

  const handsetRestShadow = createContactShadow(THREE, 0.074, 0.218, 0.56);
  handsetRestShadow.position.set(OFFHOOK_POS[0], 0.0014, OFFHOOK_POS[2]);
  handsetRestShadow.rotation.y = OFFHOOK_ROT[1];
  handsetRestShadow.visible = false;
  shell.add(handsetRestShadow);

  const hookPlungerBaseY = hookPlunger ? hookPlunger.position.y : 0.069;
  shell.userData.handset = handsetNode;
  shell.userData.cordOnhook = cordOn;
  shell.userData.cordOffhook = cordOff;
  shell.userData.hookPlunger = hookPlunger;
  shell.userData.hookPlungerBaseY = hookPlungerBaseY;
  shell.userData.handsetRestShadow = handsetRestShadow;
  shell.userData.ringLed = ringLed;
  shell.userData.handAnchorObj = handsetNode;
  shell.userData.ONHOOK_POS = ONHOOK_POS;
  shell.userData.ONHOOK_ROT = ONHOOK_ROT;
  shell.userData.OFFHOOK_POS = OFFHOOK_POS;
  shell.userData.OFFHOOK_ROT = OFFHOOK_ROT;
  shell.userData.setOffHook = isOffHook => {
    const pos = isOffHook ? OFFHOOK_POS : ONHOOK_POS;
    const rot = isOffHook ? OFFHOOK_ROT : ONHOOK_ROT;
    if (handsetNode) {
      handsetNode.position.set(pos[0], pos[1], pos[2]);
      handsetNode.rotation.set(rot[0], rot[1], rot[2]);
    }
    if (cordOn) cordOn.visible = !isOffHook;
    if (cordOff) cordOff.visible = isOffHook;
    if (hookPlunger) hookPlunger.position.y = hookPlungerBaseY + (isOffHook ? 0.009 : 0.0);
    handsetRestShadow.visible = isOffHook;
  };
  const smoothstep01 = x => {
    const c = Math.max(0, Math.min(1, x));
    return c * c * (3 - 2 * c);
  };
  const lerpVec3 = (a, b, k) => [
    a[0] + (b[0] - a[0]) * k,
    a[1] + (b[1] - a[1]) * k,
    a[2] + (b[2] - a[2]) * k
  ];
  shell.userData.setHandsetPickupProgress = t => {
    if (t <= 0) {
      shell.userData.setOffHook(false);
      return;
    }
    if (t >= 1) {
      shell.userData.setOffHook(true);
      return;
    }
    if (cordOn) cordOn.visible = false;
    if (cordOff) cordOff.visible = true;
    if (hookPlunger) hookPlunger.position.y = hookPlungerBaseY + 0.009;
    if (t <= 0.55) {
      const u = smoothstep01(t / 0.55);
      const pos = lerpVec3(ONHOOK_POS, LIFT_POS, u);
      const rot = lerpVec3(ONHOOK_ROT, LIFT_ROT, u);
      if (handsetNode) {
        handsetNode.position.set(pos[0], pos[1], pos[2]);
        handsetNode.rotation.set(rot[0], rot[1], rot[2]);
      }
      handsetRestShadow.visible = false;
    } else {
      const v = smoothstep01((t - 0.55) / 0.45);
      const pos = lerpVec3(LIFT_POS, OFFHOOK_POS, v);
      const rot = lerpVec3(LIFT_ROT, OFFHOOK_ROT, v);
      if (handsetNode) {
        handsetNode.position.set(pos[0], pos[1], pos[2]);
        handsetNode.rotation.set(rot[0], rot[1], rot[2]);
      }
      handsetRestShadow.visible = v > 0.85;
    }
  };
  const EAR_POS = [-0.105, 0.255, 0.135];
  const EAR_ROT = [0.34, 0.20, -0.26];
  shell.userData.setHandsetToEarProgress = t => {
    if (t <= 0) {
      shell.userData.setOffHook(false);
      return;
    }
    if (cordOn) cordOn.visible = false;
    if (cordOff) cordOff.visible = true;
    if (hookPlunger) hookPlunger.position.y = hookPlungerBaseY + 0.009;
    handsetRestShadow.visible = false;
    const u = smoothstep01(t);
    const pos = lerpVec3(ONHOOK_POS, EAR_POS, u);
    const rot = lerpVec3(ONHOOK_ROT, EAR_ROT, u);
    if (handsetNode) {
      handsetNode.position.set(pos[0], pos[1], pos[2]);
      handsetNode.rotation.set(rot[0], rot[1], rot[2]);
    }
  };
  shell.userData.setRinging = (isRinging, pulseIntensity = 1.9) => {
    if (isRinging) {
      ringLed.material.color.set('#F5A431');
      ringLed.material.emissiveIntensity = pulseIntensity;
    } else {
      ringLed.material.color.set('#3A332B');
      ringLed.material.emissiveIntensity = 0.0;
    }
  };
  shell.add(createContactShadow(THREE, 0.30, 0.30, 0.48));
  return shell;
}

/**
 * Standalone Era C/D desktop optical/scroll mouse with independent shell highlighting & subtle click/glide animation.
 */
export function buildDesktopMouse(THREE, era = 'C') {
  const shell = createSemanticShell(THREE, 'prop.desktop_mouse', { era });
  const bodyMat = createRoleMaterial(THREE, 'plastic.matte_black.phone_handset', era);
  const wheelMat = createRoleMaterial(THREE, 'metal.chrome', era);
  const seamMat = createRoleMaterial(THREE, 'plastic.matte_black.phone_handset', era);

  const glideGroup = new THREE.Group();
  const clickGroup = new THREE.Group();

  const body = new THREE.Mesh(new THREE.SphereGeometry(0.044, 20, 16), bodyMat);
  body.scale.set(0.76, 0.44, 1.32);
  body.position.y = 0.014;
  body.castShadow = true;
  clickGroup.add(body);

  const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.0065, 0.0065, 0.006, 14), wheelMat);
  wheel.rotation.z = Math.PI / 2;
  wheel.position.set(0, 0.029, -0.020);
  clickGroup.add(wheel);

  const seamCenter = new THREE.Mesh(new THREE.BoxGeometry(0.0022, 0.0025, 0.024), seamMat);
  seamCenter.position.set(0, 0.0305, -0.018);
  clickGroup.add(seamCenter);

  const seamAcross = new THREE.Mesh(new THREE.BoxGeometry(0.056, 0.0022, 0.0022), seamMat);
  seamAcross.position.set(0, 0.031, -0.004);
  clickGroup.add(seamAcross);

  glideGroup.add(clickGroup);
  glideGroup.add(createContactShadow(THREE, 0.10, 0.14, 0.54));
  shell.add(glideGroup);

  shell.userData.handAnchorLocal = new THREE.Vector3(-0.012, 0.022, -0.015);
  shell.userData.animateClick = (pulse) => {
    const p = Math.max(0, Math.min(1, Number(pulse) || 0));
    if (p > 0.01) {
      const glide = Math.sin(p * Math.PI) * 0.004;
      const settle = Math.sin(p * Math.PI * 2) * 0.0015;
      glideGroup.position.set(glide * 0.5, 0, -glide);
      clickGroup.position.y = -Math.max(0, settle);
    } else {
      glideGroup.position.set(0, 0, 0);
      clickGroup.position.y = 0;
    }
  };
  return shell;
}

/**
 * Full-proportion Era C/D charcoal mechanical keyboard with sculpted 3D keycaps & rear-edge draped USB cord.
 */
export function buildMechanicalKeyboard(THREE, era = 'C', { withMouse = false, noCord = false, sideCord = false } = {}) {
  const shell = createSemanticShell(THREE, 's2.shared_keyboard', { era });
  const bodyMat = createRoleMaterial(THREE, 'plastic.matte_black.phone_handset', era);
  const ivoryKeyMat = createRoleMaterial(THREE, 'plastic.keycap_ivory', era, { noProcedural: true });
  const modKeyMat = createRoleMaterial(THREE, 'metal.painted_steel', era, { noProcedural: true });
  const cordMat = createRoleMaterial(THREE, 'rubber.black', era);

  const wedge = new THREE.Shape();
  wedge.moveTo(-0.088, 0);
  wedge.lineTo(0.088, 0);
  wedge.lineTo(0.088, 0.013);
  wedge.lineTo(-0.088, 0.028);
  wedge.closePath();
  const geo = new THREE.ExtrudeGeometry(wedge, { depth: 0.46, bevelEnabled: true, bevelThickness: 0.003, bevelSize: 0.003, bevelSegments: 2 });
  geo.rotateY(-Math.PI / 2);
  geo.translate(0.23, 0.002, 0);
  const base = new THREE.Mesh(geo, bodyMat);
  base.castShadow = true;
  base.receiveShadow = true;
  shell.add(base);

  // InstancedMesh for all 56 sculpted 3D keycaps (1 draw call instead of 56, per LOOP.md §11!)
  const capGeo = new THREE.BoxGeometry(0.022, 0.009, 0.020);
  const keysInst = new THREE.InstancedMesh(capGeo, ivoryKeyMat, 56);
  const dummy = new THREE.Object3D();
  const keySpecs = [];
  let idx = 0;
  for (let r = 0; r < 4; r++) {
    const z = -0.058 + r * 0.028;
    const y = 0.029 - r * 0.0024;
    for (let k = 0; k < 14; k++) {
      const x = -0.194 + k * 0.0298;
      keySpecs.push({ x, y, z, col: k, row: r });
      dummy.position.set(x, y, z);
      dummy.rotation.set(0.085, 0, 0);
      dummy.updateMatrix();
      keysInst.setMatrixAt(idx++, dummy.matrix);
    }
  }
  keysInst.castShadow = true;
  keysInst.instanceMatrix.needsUpdate = true;
  const baseKeyColor = new THREE.Color('#FFFFFF');
  const pressedKeyColor = new THREE.Color('#666057');
  const tmpColor = new THREE.Color();
  for (let i = 0; i < 56; i++) {
    keysInst.setColorAt(i, baseKeyColor);
  }
  keysInst.instanceColor.needsUpdate = true;
  shell.add(keysInst);
  const space = new THREE.Mesh(new THREE.BoxGeometry(0.165, 0.009, 0.020), ivoryKeyMat);
  space.position.set(-0.02, 0.0195, 0.054);
  space.rotation.x = 0.085;
  shell.add(space);
  for (const sx of [-0.162, 0.120, 0.184]) {
    const mod = new THREE.Mesh(new THREE.BoxGeometry(0.050, 0.009, 0.020), modKeyMat);
    mod.position.set(sx, 0.0195, 0.054);
    mod.rotation.x = 0.085;
    shell.add(mod);
  }

  if (!noCord && !sideCord) {
    // Runs dead-flat along the desktop curving slightly right so it clears the standing figure's resting right hand cleanly!
    const usbPts = [
      new THREE.Vector3(0.04, 0.007, -0.088),
      new THREE.Vector3(0.08, 0.0032, -0.24),
      new THREE.Vector3(0.09, 0.0032, -0.52),
      new THREE.Vector3(0.07, 0.0032, -0.78),
      new THREE.Vector3(0.07, 0.0020, -0.82),
      new THREE.Vector3(0.07, -0.09, -0.85)
    ];
    const usb = new THREE.CatmullRomCurve3(usbPts);
    const usbMesh = new THREE.Mesh(new THREE.TubeGeometry(usb, 32, 0.0032, 8, false), cordMat);
    usbMesh.castShadow = true;
    shell.add(usbMesh);
    // Faint dark AO contact strip directly underneath the flat segment so it reads 100% glued to the grey desk!
    const usbShadowPts = usbPts.slice(0, 4).map(p => new THREE.Vector3(p.x + 0.004, 0.0012, p.z + 0.003));
    const usbShadowMat = new THREE.MeshBasicMaterial({ color: '#1F1B17', transparent: true, opacity: 0.24, depthWrite: false });
    const usbShadow = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(usbShadowPts), 24, 0.0046, 6, false), usbShadowMat);
    usbShadow.scale.y = 0.15;
    shell.add(usbShadow);
  } else if (sideCord) {
    // Routes cleanly between wooden tray's left edge and monitor stand (NEVER crosses or clips the tilted left card!)
    const kbSide = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.14, 0.008, -0.088),
      new THREE.Vector3(-0.30, 0.0035, -0.11),
      new THREE.Vector3(-0.36, 0.0035, -0.26),
      new THREE.Vector3(-0.38, 0.0035, -0.58)
    ]);
    const kbSideMesh = new THREE.Mesh(new THREE.TubeGeometry(kbSide, 22, 0.0030, 8, false), cordMat);
    kbSideMesh.castShadow = true;
    shell.add(kbSideMesh);
  }

  if (withMouse) {
    const mouseGroup = buildDesktopMouse(THREE, era);
    mouseGroup.position.set(0.32, 0, 0.01);
    shell.add(mouseGroup);
    shell.userData.mouseGroup = mouseGroup;
  }

  const TYPING_SEQUENCES = {
    left: {
      left: [15, 29, 16, 30],
      right: [17, 31, 18, 32]
    },
    right: {
      left: [21, 35, 22, 36],
      right: [24, 38, 25, 37]
    },
    all: {
      left: [16, 30, 17, 31, 18],
      right: [22, 36, 23, 37, 21]
    }
  };
  const SPACE_BASE_Y = 0.0195;
  let wasActive = false;
  const depressions = new Float32Array(56);
  const pitches = new Float32Array(56);
  const pressFactors = new Float32Array(56);
  let spaceDrop = 0;

  const sampleTypingCadence = (time, region = 'all') => {
    const seqs = TYPING_SEQUENCES[region] || TYPING_SEQUENCES.all;
    const phase = Math.max(0, time) * 7.5;
    const beat = Math.floor(phase);
    const frac = phase - beat;
    const press = Math.sin(frac * Math.PI);
    const leftTurn = beat % 2 === 0;
    const leftStep = Math.floor((beat + 1) / 2);
    const rightStep = Math.floor(beat / 2);
    const leftIdx = seqs.left[leftStep % seqs.left.length];
    const rightIdx = seqs.right[rightStep % seqs.right.length];
    const leftPress = leftTurn ? press : 0;
    const rightPress = leftTurn ? 0 : press;
    return { beat, press, leftIdx, rightIdx, leftPress, rightPress };
  };

  const applyLayerDepressions = (layerTime, layerIntensity, layerRegion) => {
    if (layerIntensity <= 0.01) return;
    const scale = Math.min(1, layerIntensity);
    const { beat, press, leftIdx, rightIdx, leftPress, rightPress } = sampleTypingCadence(layerTime, layerRegion);

    if (leftPress > 0) {
      const lp = leftPress * scale;
      depressions[leftIdx] = Math.max(depressions[leftIdx], 0.0055 * lp);
      pitches[leftIdx] = Math.max(pitches[leftIdx], 0.05 * lp);
      pressFactors[leftIdx] = Math.max(pressFactors[leftIdx], lp);
    }
    if (rightPress > 0) {
      const rp = rightPress * scale;
      depressions[rightIdx] = Math.max(depressions[rightIdx], 0.0055 * rp);
      pitches[rightIdx] = Math.max(pitches[rightIdx], 0.05 * rp);
      pressFactors[rightIdx] = Math.max(pressFactors[rightIdx], rp);
    }

    if (beat % 5 === 4 && layerIntensity > 0.35) {
      spaceDrop = Math.max(spaceDrop, 0.0045 * press * scale);
    }
  };

  shell.add(createContactShadow(THREE, 0.51, 0.23, 0.54));
  shell.userData.keysInst = keysInst;
  shell.userData.keySpecs = keySpecs;
  shell.userData.spaceMesh = space;
  shell.userData.handAnchorLocal = new THREE.Vector3(0.0, 0.036, 0.012);
  shell.userData.getTypingTargets = (time, region = 'all') => {
    const { leftIdx, rightIdx, leftPress, rightPress } = sampleTypingCadence(time, region);
    const ls = keySpecs[leftIdx];
    const rs = keySpecs[rightIdx];
    shell.updateMatrixWorld?.();
    const leftWorld = shell.localToWorld(new THREE.Vector3(ls.x, ls.y + 0.005, ls.z));
    const rightWorld = shell.localToWorld(new THREE.Vector3(rs.x, rs.y + 0.005, rs.z));
    return { leftIdx, rightIdx, leftPress, rightPress, leftWorld, rightWorld };
  };
  shell.userData.animateTyping = (time, intensity, region = 'all', extraLayer = null) => {
    const hasPrimary = intensity > 0.01;
    const hasExtra = Boolean(extraLayer && extraLayer.intensity > 0.01);
    if (!hasPrimary && !hasExtra) {
      if (!wasActive) return;
      for (let i = 0; i < 56; i++) {
        const spec = keySpecs[i];
        dummy.position.set(spec.x, spec.y, spec.z);
        dummy.rotation.set(0.085, 0, 0);
        dummy.updateMatrix();
        keysInst.setMatrixAt(i, dummy.matrix);
        keysInst.setColorAt(i, baseKeyColor);
      }
      keysInst.instanceMatrix.needsUpdate = true;
      keysInst.instanceColor.needsUpdate = true;
      space.position.y = SPACE_BASE_Y;
      wasActive = false;
      return;
    }

    depressions.fill(0);
    pitches.fill(0);
    pressFactors.fill(0);
    spaceDrop = 0;
    if (hasPrimary) applyLayerDepressions(time, intensity, region);
    if (hasExtra) applyLayerDepressions(extraLayer.time, extraLayer.intensity, extraLayer.region || 'all');

    for (let i = 0; i < 56; i++) {
      const spec = keySpecs[i];
      dummy.position.set(spec.x, spec.y - depressions[i], spec.z);
      dummy.rotation.set(0.085 + pitches[i], 0, 0);
      dummy.updateMatrix();
      keysInst.setMatrixAt(i, dummy.matrix);
      if (pressFactors[i] > 0) {
        tmpColor.copy(baseKeyColor).lerp(pressedKeyColor, pressFactors[i]);
        keysInst.setColorAt(i, tmpColor);
      } else {
        keysInst.setColorAt(i, baseKeyColor);
      }
    }
    keysInst.instanceMatrix.needsUpdate = true;
    keysInst.instanceColor.needsUpdate = true;
    space.position.y = SPACE_BASE_Y - spaceDrop;
    wasActive = true;
  };
  return shell;
}

/**
 * Low-profile angled archival tabletop card easel (tilts cards 20-26 deg toward camera for crisp anti-glare reading!).
 */
export function buildAngledCardStand(THREE, { id, era = 'D', width = 0.34, depth = 0.18, cardMat, tilt = 0.38, baseRole = 'metal.painted_steel' } = {}) {
  const shell = createSemanticShell(THREE, id, { era });
  const standMat = createRoleMaterial(THREE, baseRole, era, { noProcedural: true });
  const hBack = Math.sin(tilt) * depth;

  // Recessed dark low wedge riser tucked strictly inside card footprint (NEVER protrudes past card edge from 3/4 POV!)
  const riserMat = createRoleMaterial(THREE, baseRole === 'wood.varnished' ? 'wood.varnished' : baseRole, era, { variant: 'dark', noProcedural: true });
  const riser = new THREE.Mesh(new THREE.BoxGeometry(width * 0.66, Math.max(0.008, hBack * 0.62), 0.015), riserMat);
  riser.position.set(0, Math.max(0.004, hBack * 0.31), -depth * 0.30);
  riser.castShadow = true;
  shell.add(riser);

  // Slim dark retaining lip inset cleanly inside card width
  const lip = new THREE.Mesh(new THREE.BoxGeometry(width * 0.86, 0.005, 0.009), riserMat);
  lip.position.set(0, 0.0025, depth * 0.47 * Math.cos(tilt));
  shell.add(lip);

  const card = new THREE.Mesh(new THREE.BoxGeometry(width, 0.004, depth), cardMat);
  card.position.set(0, hBack * 0.50 + 0.004, 0);
  card.rotation.x = tilt;
  card.castShadow = true;
  card.receiveShadow = true;
  shell.add(card);

  shell.add(createContactShadow(THREE, width * 1.08, depth * 1.06, 0.46));
  shell.userData.cardMesh = card;
  return shell;
}

function configureCanvasTexture(THREE, tex) {
  if (!tex || !tex.isTexture) return tex;
  tex.anisotropy = 16;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  if ('colorSpace' in tex && THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Brushed-aluminum timeline ruler texture with crisp etched scale graduation ticks (0..10) & highlighted t=9 cutoff!
 */
export function createTimelineRulerTexture(THREE, era = 'D', { run1xTotal = null, run4xTotal = null } = {}) {
  if (typeof document === 'undefined') return null;
  const w = 600;
  const h = 160;
  const scale = 2;
  const c = document.createElement('canvas');
  c.width = w * scale;
  c.height = h * scale;
  const ctx = c.getContext('2d');
  ctx.scale(scale, scale);

  ctx.fillStyle = '#D8DCE0';
  ctx.fillRect(0, 0, w, h);

  // Subtle top graduation tick strip (t = 0 .. 10) with crimson t = 9 cutoff marker
  const startX = 26;
  const endX = w - 26;
  const span = endX - startX;
  for (let i = 0; i <= 20; i++) {
    const x = startX + (span * i) / 20;
    const isMajor = i % 2 === 0;
    const tVal = i / 2;
    const isNine = tVal === 9;
    ctx.strokeStyle = isNine ? '#8B261C' : '#25221E';
    ctx.lineWidth = isNine ? 3.5 : isMajor ? 2.2 : 1.3;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, isMajor ? 18 : 10);
    ctx.stroke();
    if (isMajor && (tVal % 3 === 0 || tVal === 9)) {
      ctx.fillStyle = isNine ? '#8B261C' : '#181614';
      ctx.font = '700 20px "Noto Sans SC", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(String(tVal), x, 39);
    }
  }
  // Persistent 1x vs 4x visual progress strips with bold high-contrast end numerals
  if (run1xTotal != null || run4xTotal != null) {
    if (run1xTotal != null) {
      const w1 = span * Math.min(1, run1xTotal / 10);
      ctx.fillStyle = '#9E2B20';
      ctx.fillRect(startX, 47, w1, 28);
      if (w1 >= 160) {
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '700 22px "Noto Sans SC", system-ui, sans-serif';
        ctx.textAlign = 'right';
        ctx.fillText(`1x:${run1xTotal} (超窗)`, startX + w1 - 10, 69);
      } else {
        ctx.fillStyle = '#6E2017';
        ctx.font = '700 22px "Noto Sans SC", system-ui, sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText(`1x:${run1xTotal}`, startX + w1 + 10, 69);
      }
    }
    if (run4xTotal != null) {
      const w4 = span * Math.min(1, run4xTotal / 10);
      ctx.fillStyle = '#1E5A38';
      ctx.fillRect(startX, 82, w4, 24);
      ctx.fillStyle = '#0E3620';
      ctx.font = '700 25px "Noto Sans SC", system-ui, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(`4x:${run4xTotal}`, startX + w4 + 12, 102);
    }
  }
  ctx.fillStyle = '#141210';
  ctx.font = '700 22px "Noto Sans SC", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('多日训练时间窗刻线 · 截止线 t = 9（模拟）', w * 0.5, 142, w - 32);

  return configureCanvasTexture(THREE, new THREE.CanvasTexture(c));
}

/**
 * Crisp 2008 dark-slate backlit PC speech dictation screen (560x360 hi-DPI) with live VU meter, word-by-word tokens & 2005 vs 2008 bars.
 */
export function createDictationScreenTexture(THREE, lines, opts = {}) {
  if (typeof document === 'undefined') return null;
  const w = 560;
  const h = 360;
  const scale = 2;
  const c = document.createElement('canvas');
  c.width = w * scale;
  c.height = h * scale;
  const ctx = c.getContext('2d');
  ctx.scale(scale, scale);

  const mode = Number(opts.mode || 0);
  const pageLabel = opts.pageLabel || 'STANDBY 0/2';
  const titleText = (Array.isArray(lines) && lines[0]) ? lines[0] : '2008 PC 听写机（演示）';

  // High-contrast dark-slate backlit LCD background
  ctx.fillStyle = '#141C21';
  ctx.fillRect(0, 0, w, h);

  // Top header bar (height 54px)
  ctx.fillStyle = '#1F2A33';
  ctx.fillRect(0, 0, w, 54);

  // Right page pill badge with 26px right margin
  ctx.font = '700 16px "Noto Sans SC", system-ui, sans-serif';
  const pillPadX = 14;
  const pillW = Math.ceil(ctx.measureText(pageLabel).width) + pillPadX * 2;
  const pillH = 30;
  const pillX = w - pillW - 26;
  const pillY = 12;
  const pillBg = mode === 1 ? '#E9B96E' : mode === 2 ? '#7CE6A2' : '#3C4C57';
  const pillFg = mode === 0 ? '#E8F0EE' : mode === 2 ? '#102418' : '#14171A';
  ctx.fillStyle = pillBg;
  ctx.beginPath();
  ctx.roundRect(pillX, pillY, pillW, pillH, 15);
  ctx.fill();
  ctx.fillStyle = pillFg;
  ctx.textAlign = 'center';
  ctx.fillText(pageLabel, pillX + pillW * 0.5, pillY + 20);

  // Left header title
  ctx.fillStyle = '#F2F7F5';
  ctx.font = '700 22px "Noto Sans SC", system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(titleText, 26, 35, pillX - 36);

  // Slim live mic VU meter bar (y=62..72)
  ctx.fillStyle = '#0D1418';
  ctx.fillRect(26, 62, w - 52, 10);
  ctx.strokeStyle = '#263842';
  ctx.lineWidth = 1;
  ctx.strokeRect(26, 62, w - 52, 10);
  const vuSegs = 26;
  const segW = (w - 60) / vuSegs;
  const activeVu = mode === 0 ? 0 : mode === 1 ? 19 : 21;
  for (let i = 0; i < vuSegs; i++) {
    const sx = 30 + i * segW;
    if (i < activeVu) {
      ctx.fillStyle = i < 16 ? '#4EBA78' : i < 22 ? '#E8B25D' : '#E0523C';
    } else {
      ctx.fillStyle = '#1B272E';
    }
    ctx.fillRect(sx, 64, Math.max(4, segW - 3), 6);
  }

  // Transcript box (#0D1418, y=80..186)
  const boxX = 26;
  const boxY = 80;
  const boxW = w - 52;
  const boxH = 106;
  ctx.fillStyle = '#0D1418';
  ctx.fillRect(boxX, boxY, boxW, boxH);
  ctx.strokeStyle = '#2B3F4C';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(boxX, boxY, boxW, boxH);

  const drawTokenPill = (text, x, y, bg, fg) => {
    ctx.font = '700 17px "Consolas", "Noto Sans SC", monospace';
    const tw = ctx.measureText(text).width;
    const padX = 6;
    const pw = tw + padX * 2;
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.roundRect(x, y - 16, pw, 22, 5);
    ctx.fill();
    ctx.fillStyle = fg;
    ctx.textAlign = 'left';
    ctx.fillText(text, x + padX, y);
    return pw + 6;
  };

  const WRONG_2005 = new Set(['try', 'bill', 'deck', 'under', 'clear', 'noise']);

  if (mode === 0) {
    ctx.fillStyle = '#DCE8E2';
    ctx.font = '700 23px "Noto Sans SC", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('麦克风待机 · 对比 2005 vs 2008', w * 0.5, boxY + 61, boxW - 24);
  } else if (mode === 1) {
    const tokens = ['we', 'try', 'to', 'bill', 'office', 'deck', 'that', 'under', 'spoke', 'words', 'clear', 'across', 'noise', '...'];
    const revealCount = opts.revealCount !== undefined ? Math.max(1, Math.min(tokens.length, Number(opts.revealCount))) : tokens.length;
    const shown = tokens.slice(0, revealCount);
    let curX = boxX + 14;
    let curY = boxY + 38;
    const maxX = boxX + boxW - 14;
    for (const tok of shown) {
      ctx.font = '700 17px "Consolas", "Noto Sans SC", monospace';
      const isWrong = WRONG_2005.has(tok);
      const tokenW = ctx.measureText(tok).width + (isWrong ? 18 : 8);
      if (curX + tokenW > maxX) {
        curX = boxX + 14;
        curY += 38;
      }
      if (isWrong) {
        curX += drawTokenPill(tok, curX, curY, '#5C1F1A', '#FF9E91');
      } else {
        ctx.fillStyle = '#DCE8E2';
        ctx.textAlign = 'left';
        ctx.fillText(tok, curX, curY);
        curX += ctx.measureText(tok).width + 8;
      }
    }
  } else if (mode === 2) {
    const row1Tokens = ['we', 'try', 'to', 'bill', 'office', 'deck', '...'];
    const row2Tokens = ['we', 'try', 'to', 'bill', 'office', 'dictation', '...'];
    const revealCount = opts.revealCount !== undefined ? Math.max(1, Math.min(row2Tokens.length, Number(opts.revealCount))) : row2Tokens.length;

    const drawTranscriptRow = (prefix, toks, y, highlightDictation) => {
      let cx = boxX + 14;
      ctx.font = '700 17px "Consolas", "Noto Sans SC", monospace';
      ctx.fillStyle = highlightDictation ? '#7CE6A2' : '#9EB0BA';
      ctx.textAlign = 'left';
      ctx.fillText(prefix, cx, y);
      cx += ctx.measureText(prefix).width + 10;
      for (const tok of toks) {
        if (tok === 'dictation' && highlightDictation) {
          cx += drawTokenPill(tok, cx, y, '#1C5C38', '#7CE6A2');
        } else if (WRONG_2005.has(tok)) {
          cx += drawTokenPill(tok, cx, y, '#5C1F1A', '#FF9E91');
        } else {
          ctx.fillStyle = '#DCE8E2';
          ctx.textAlign = 'left';
          ctx.fillText(tok, cx, y);
          cx += ctx.measureText(tok).width + 8;
        }
      }
    };
    drawTranscriptRow('2005:', row1Tokens, boxY + 38, false);
    drawTranscriptRow('2008:', row2Tokens.slice(0, revealCount), boxY + 78, true);
  }

  // Bottom accuracy bars (y=200..346)
  if (mode === 1) {
    ctx.fillStyle = '#FF9C8A';
    ctx.font = '700 22px "Noto Sans SC", system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('2005 词准率：45%（错词多过对词）', 26, 228, w - 52);

    const barX = 26;
    const barY = 246;
    const barW = w - 52;
    const barH = 34;
    ctx.fillStyle = '#1B262C';
    ctx.fillRect(barX, barY, barW, barH);
    ctx.fillStyle = '#E0624F';
    ctx.fillRect(barX, barY, barW * 0.45, barH);
    ctx.strokeStyle = '#384D59';
    ctx.lineWidth = 1.8;
    ctx.strokeRect(barX, barY, barW, barH);

    // 50% dashed white midline marker
    const midX = barX + barW * 0.5;
    ctx.save();
    ctx.setLineDash([7, 5]);
    ctx.strokeStyle = '#F2F7F5';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(midX, barY - 8);
    ctx.lineTo(midX, barY + barH + 8);
    ctx.stroke();
    ctx.restore();
    ctx.fillStyle = '#F2F7F5';
    ctx.font = '700 15px "Noto Sans SC", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('50%', midX, barY + barH + 24);

    ctx.fillStyle = '#B8C9D1';
    ctx.font = '600 18px "Noto Sans SC", system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('错词仍多于对词（“dictation” 误识为 “deck”）', 26, 334, w - 52);
  } else if (mode === 2) {
    const barX = 98;
    const barW = 266;
    const barH = 30;
    const row1Y = 208;
    const row2Y = 254;

    // Row 1: 2005 (45%)
    ctx.fillStyle = '#DCE8E2';
    ctx.font = '700 22px "Noto Sans SC", system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('2005', 26, row1Y + 23);
    ctx.fillStyle = '#1B262C';
    ctx.fillRect(barX, row1Y, barW, barH);
    ctx.fillStyle = '#D96857';
    ctx.fillRect(barX, row1Y, barW * 0.45, barH);
    ctx.strokeStyle = '#384D59';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(barX, row1Y, barW, barH);
    ctx.fillStyle = '#FF9C8A';
    ctx.font = '700 21px "Noto Sans SC", system-ui, sans-serif';
    ctx.fillText('45%', barX + barW + 14, row1Y + 22);

    // Row 2: 2008 (50%, +5% badge)
    ctx.fillStyle = '#DCE8E2';
    ctx.font = '700 22px "Noto Sans SC", system-ui, sans-serif';
    ctx.fillText('2008', 26, row2Y + 23);
    ctx.fillStyle = '#1B262C';
    ctx.fillRect(barX, row2Y, barW, barH);
    ctx.fillStyle = '#5CE08C';
    ctx.fillRect(barX, row2Y, barW * 0.50, barH);
    ctx.strokeStyle = '#2C6E48';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(barX, row2Y, barW, barH);

    // 50% white dashed reference line across both rows
    const refX = barX + barW * 0.50;
    ctx.save();
    ctx.setLineDash([6, 4]);
    ctx.strokeStyle = '#F2F7F5';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(refX, row1Y - 6);
    ctx.lineTo(refX, row2Y + barH + 8);
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = '#7CE6A2';
    ctx.font = '700 21px "Noto Sans SC", system-ui, sans-serif';
    ctx.fillText('50%', barX + barW + 14, row2Y + 22);

    // Bold +5% callout badge in #1E6A40 with generous right margin
    const badgeX = barX + barW + 74;
    const badgeY = row2Y;
    ctx.fillStyle = '#1E6A40';
    ctx.beginPath();
    ctx.roundRect(badgeX, badgeY, 64, 30, 8);
    ctx.fill();
    ctx.fillStyle = '#F2F7F5';
    ctx.font = '700 19px "Noto Sans SC", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('+5%', badgeX + 32, badgeY + 22);

    ctx.fillStyle = '#DCE8E2';
    ctx.font = '700 22px "Noto Sans SC", "Consolas", monospace';
    ctx.textAlign = 'left';
    ctx.fillText('三年仅修对 “dictation”（+5个百分点）', 26, 330, w - 52);
  } else {
    ctx.fillStyle = '#8DA3AE';
    ctx.font = '700 21px "Noto Sans SC", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('待试测：2005 基线 vs 2008 传统听写', w * 0.5, 256, w - 56);
    ctx.fillStyle = '#6A7F8A';
    ctx.font = '600 18px "Noto Sans SC", system-ui, sans-serif';
    ctx.fillText('词准率 · 音频直连就绪', w * 0.5, 296, w - 56);
  }

  return configureCanvasTexture(THREE, new THREE.CanvasTexture(c));
}

/**
 * Authentic 2009 MATLAB R2009b IDE texture (640x430 hi-DPI) with syntax-highlighted code, author gutter ticks & Command Window.
 */
export function createMatlabIdeTexture(THREE, opts = {}) {
  if (typeof document === 'undefined') return null;
  const w = 640;
  const h = 430;
  const scale = 2;
  const c = document.createElement('canvas');
  c.width = w * scale;
  c.height = h * scale;
  const ctx = c.getContext('2d');
  ctx.scale(scale, scale);

  const pages = opts.pages ?? 2;
  const authorTag = opts.authorTag || '✎ Hinton 执笔中';
  const visibleLines = Array.isArray(opts.visibleLines) ? opts.visibleLines : [];
  const done = Boolean(opts.done);

  // Outer IDE window background
  ctx.fillStyle = '#141B20';
  ctx.fillRect(0, 0, w, h);

  // Top window title bar (#2A343D, height 34px)
  ctx.fillStyle = '#2A343D';
  ctx.fillRect(0, 0, w, 34);
  ctx.fillStyle = '#E6F0EC';
  ctx.font = '700 16px "Consolas", "Noto Sans SC", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('MATLAB R2009b — bldg99_speech.m', 14, 22);

  const pagesText = done ? `${pages} pages (≤10) ✓` : `Pages: ${pages} / 10`;
  ctx.font = '700 14px "Consolas", "Noto Sans SC", sans-serif';
  const pBadgeW = Math.ceil(ctx.measureText(pagesText).width) + 22;
  const pBadgeX = w - pBadgeW - 14;
  ctx.fillStyle = done ? '#1E5A38' : '#3B4A57';
  ctx.beginPath();
  ctx.roundRect(pBadgeX, 6, pBadgeW, 22, 11);
  ctx.fill();
  ctx.fillStyle = done ? '#7CE6A2' : '#EED096';
  ctx.textAlign = 'center';
  ctx.fillText(pagesText, pBadgeX + pBadgeW * 0.5, 21);

  // Editor tab bar (#1F272E, y=34..58)
  ctx.fillStyle = '#1F272E';
  ctx.fillRect(0, 34, w, 24);
  ctx.fillStyle = '#141B20';
  ctx.fillRect(10, 37, 152, 21);
  ctx.fillStyle = '#F2F7F5';
  ctx.font = '700 13px "Consolas", monospace';
  ctx.textAlign = 'left';
  ctx.fillText('bldg99_speech.m', 20, 52);

  // Active author indicator badge
  ctx.font = '700 13px "Noto Sans SC", system-ui, sans-serif';
  const tagW = Math.ceil(ctx.measureText(authorTag).width) + 20;
  const tagX = w - tagW - 14;
  const isDengTag = authorTag.includes('Deng');
  ctx.fillStyle = done ? '#1C5C38' : isDengTag ? '#4E391D' : '#1E3C54';
  ctx.beginPath();
  ctx.roundRect(tagX, 37, tagW, 18, 9);
  ctx.fill();
  ctx.fillStyle = done ? '#7CE6A2' : isDengTag ? '#F5C470' : '#7EC8F2';
  ctx.textAlign = 'center';
  ctx.fillText(authorTag, tagX + tagW * 0.5, 50);

  // Code editor pane (y=58..288)
  ctx.fillStyle = '#141B20';
  ctx.fillRect(0, 58, w, 230);
  // Line number gutter (#1A232A)
  ctx.fillStyle = '#1A232A';
  ctx.fillRect(0, 58, 48, 230);
  ctx.strokeStyle = '#25323C';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(48, 58);
  ctx.lineTo(48, 288);
  ctx.stroke();

  const KEYWORDS = new Set(['function', 'for', 'end', 'if', 'else', 'return']);
  const drawHighlightedLine = (text, xStart, y) => {
    let curX = xStart;
    ctx.font = '600 15px "Consolas", "Courier New", monospace';
    ctx.textAlign = 'left';

    // Split inline % comment outside quotes
    let commentIdx = -1;
    let inStr = false;
    for (let i = 0; i < text.length; i++) {
      if (text[i] === "'") inStr = !inStr;
      else if (text[i] === '%' && !inStr) {
        commentIdx = i;
        break;
      }
    }
    const codePart = commentIdx >= 0 ? text.slice(0, commentIdx) : text;
    const commentPart = commentIdx >= 0 ? text.slice(commentIdx) : '';

    // Tokenize codePart into strings, words, numbers, and symbols
    const tokenRe = /('[^']*'|[A-Za-z_][A-Za-z0-9_]*|\d+(?:\.\d+)?|[^A-Za-z0-9_']+)/g;
    for (const m of codePart.matchAll(tokenRe)) {
      const tok = m[0];
      if (tok.startsWith("'")) ctx.fillStyle = '#E8C07A';
      else if (KEYWORDS.has(tok)) ctx.fillStyle = '#7FB8F2';
      else if (/^\d/.test(tok)) ctx.fillStyle = '#E8C07A';
      else ctx.fillStyle = '#E6F0EC';
      ctx.fillText(tok, curX, y);
      curX += ctx.measureText(tok).width;
    }
    if (commentPart) {
      ctx.fillStyle = '#6FA87A';
      ctx.fillText(commentPart, curX, y);
      curX += ctx.measureText(commentPart).width;
    }
    return curX;
  };

  let lastLineEndX = 62;
  let lastLineY = 76;
  for (let i = 0; i < 11; i++) {
    const rowY = 76 + i * 20;
    ctx.fillStyle = '#6E828E';
    ctx.font = '600 13px "Consolas", monospace';
    ctx.textAlign = 'right';
    ctx.fillText(String(i + 1).padStart(2, '0'), 36, rowY);

    const line = visibleLines[i];
    if (line) {
      // Subtle warm amber tick for Deng, cool cyan-blue tick for Hinton
      ctx.fillStyle = line.author === 'deng' ? '#E8B25D' : '#66B3E8';
      ctx.fillRect(42, rowY - 11, 4, 14);
      lastLineEndX = drawHighlightedLine(line.text, 58, rowY);
      lastLineY = rowY;
    }
  }

  if (!done && visibleLines.length > 0) {
    const latest = visibleLines[visibleLines.length - 1];
    ctx.fillStyle = latest.author === 'deng' ? '#E8B25D' : '#7FB8F2';
    ctx.fillRect(Math.min(w - 16, lastLineEndX + 4), lastLineY - 12, 8, 15);
  }

  // Bottom Command Window (#0D1317, y=292..424)
  ctx.fillStyle = '#25313B';
  ctx.fillRect(0, 288, w, 4);
  ctx.fillStyle = '#0D1317';
  ctx.fillRect(0, 292, w, 138);
  ctx.fillStyle = '#1A232A';
  ctx.fillRect(0, 292, w, 24);
  ctx.fillStyle = '#9FB5C2';
  ctx.font = '700 13px "Consolas", "Noto Sans SC", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('Command Window', 14, 308);

  if (done) {
    ctx.fillStyle = '#E6F0EC';
    ctx.font = '600 16px "Consolas", monospace';
    ctx.fillText('>> run_ms_speech_proto(net)', 16, 338, w - 32);
    ctx.fillStyle = '#6BE08A';
    ctx.font = '700 18px "Noto Sans SC", sans-serif';
    ctx.fillText('✓ 原型跑通（共9页，Hinton主写）', 16, 370, w - 32);
    ctx.fillStyle = '#EED096';
    ctx.font = '700 17px "Noto Sans SC", sans-serif';
    ctx.fillText('○ 尚不及当前领先商业系统 → 需更大算力与GPU', 16, 402, w - 32);
  } else {
    ctx.fillStyle = '#8CA8B8';
    ctx.font = '600 15px "Consolas", monospace';
    ctx.fillText('>> % Co-editing prototype (Hinton + Deng)...', 16, 342, w - 32);
    ctx.fillStyle = '#EED096';
    ctx.font = '700 17px "Noto Sans SC", sans-serif';
    ctx.fillText(opts.statusLine || `>> 已撰写 ${pages} / 10 页（待合写完整模块后运行）`, 16, 380, w - 32);
  }

  return configureCanvasTexture(THREE, new THREE.CanvasTexture(c));
}

/**
 * 2010 GPU Thermal & Multi-Day Load Telemetry Monitor texture (640x430 hi-DPI).
 */
/**
 * Authentic 2009 Microsoft Building 99 corporate Windows login screen (640x430 hi-DPI, p.63 visiting login beat).
 */
export function createBldg99LoginTexture(THREE, opts = {}) {
  if (typeof document === 'undefined') return null;
  const w = 640;
  const h = 430;
  const scale = 2;
  const c = document.createElement('canvas');
  c.width = w * scale;
  c.height = h * scale;
  const ctx = c.getContext('2d');
  ctx.scale(scale, scale);

  const unlocked = Boolean(opts.unlocked);
  const attempts = Number(opts.attempts || 0);

  // Classic 2009 corporate slate-navy desktop login background
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, '#16273A');
  grad.addColorStop(1, '#0F1B28');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Subtle top corporate domain bar
  ctx.fillStyle = '#20364D';
  ctx.fillRect(0, 0, w, 46);
  ctx.fillStyle = '#E6F0EC';
  ctx.font = '700 17px "Consolas", "Noto Sans SC", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('MICROSOFT RESEARCH · BLDG 99 WORKSTATION', 22, 29);
  ctx.fillStyle = '#8DB3D1';
  ctx.font = '600 14px "Consolas", sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('NOV 2009 · REDMOND', w - 22, 29);

  // Center login dialog card
  const cx = 112;
  const cy = 92;
  const cw = 416;
  const ch = 258;
  ctx.fillStyle = '#1C2A36';
  ctx.beginPath();
  ctx.roundRect(cx, cy, cw, ch, 10);
  ctx.fill();
  ctx.strokeStyle = '#3F5C75';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#F2F7F5';
  ctx.font = '700 21px "Noto Sans SC", system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('99 号楼访客终端登录', cx + 28, cy + 44);

  // User badge field
  ctx.fillStyle = '#9EB5C7';
  ctx.font = '600 14px "Consolas", "Noto Sans SC", sans-serif';
  ctx.fillText('ACCOUNT / 访客账号', cx + 28, cy + 82);
  ctx.fillStyle = '#111A22';
  ctx.fillRect(cx + 28, cy + 90, cw - 56, 36);
  ctx.strokeStyle = '#31495E';
  ctx.strokeRect(cx + 28, cy + 90, cw - 56, 36);
  ctx.fillStyle = '#E6F0EC';
  ctx.font = '700 16px "Consolas", monospace';
  ctx.fillText('REDMOND\\v-ghinton (Visiting)', cx + 40, cy + 114);

  // Password field
  ctx.fillStyle = '#9EB5C7';
  ctx.font = '600 14px "Consolas", "Noto Sans SC", sans-serif';
  ctx.fillText('PASSWORD / 临时访客密码', cx + 28, cy + 154);
  ctx.fillStyle = '#111A22';
  ctx.fillRect(cx + 28, cy + 162, cw - 56, 36);
  ctx.strokeStyle = unlocked ? '#5CE08C' : '#E8B25D';
  ctx.lineWidth = 2;
  ctx.strokeRect(cx + 28, cy + 162, cw - 56, 36);
  ctx.fillStyle = unlocked ? '#7CE6A2' : '#F5D693';
  ctx.font = '700 20px "Consolas", monospace';
  ctx.fillText(unlocked ? '••••••••••••  ✓ OK' : (attempts > 0 ? '•••••••••' : '•••••_'), cx + 40, cy + 187);

  // Bottom status line
  ctx.fillStyle = unlocked ? '#7CE6A2' : '#EED096';
  ctx.font = '700 15px "Noto Sans SC", system-ui, sans-serif';
  ctx.fillText(
    unlocked ? '✓ 登录验证通过，正在启动 MATLAB R2009b…' : '繁琐的企业临时口令验证 · 需核验后方能进入 MATLAB',
    cx + 28,
    cy + 232,
    cw - 56
  );

  return configureCanvasTexture(THREE, new THREE.CanvasTexture(c));
}

export function createThermalTelemetryTexture(THREE, opts = {}) {
  if (typeof document === 'undefined') return null;
  const w = 640;
  const h = 430;
  const scale = 2;
  const c = document.createElement('canvas');
  c.width = w * scale;
  c.height = h * scale;
  const ctx = c.getContext('2d');
  ctx.scale(scale, scale);

  const option = opts.option === 'dedicated' ? 'dedicated' : 'generic';
  const tested = Boolean(opts.tested);
  const fanBoosted = Boolean(opts.fanBoosted);
  const progress = tested ? Math.max(0, Math.min(1, opts.progress !== undefined ? Number(opts.progress) : 1)) : 0;

  ctx.fillStyle = '#141C21';
  ctx.fillRect(0, 0, w, h);

  // Top header bar (#1E2A32)
  ctx.fillStyle = '#1E2A32';
  ctx.fillRect(0, 0, w, 48);
  ctx.fillStyle = '#F2F7F5';
  ctx.font = '700 19px "Noto Sans SC", system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('GPU 热载遥测 · 多日连续负载（教学演示）', 18, 31, 430);

  const badgeText = !tested ? 'STANDBY' : option === 'generic' ? '⚠ 过热告警' : '● 稳定通过';
  const badgeBg = !tested ? '#394852' : option === 'generic' ? '#7A2018' : '#1E6A40';
  const badgeFg = !tested ? '#DCE8E2' : option === 'generic' ? '#FFD0C7' : '#DDFCE7';
  ctx.font = '700 15px "Noto Sans SC", system-ui, sans-serif';
  const badgeW = Math.ceil(ctx.measureText(badgeText).width) + 24;
  const badgeX = w - badgeW - 16;
  ctx.fillStyle = badgeBg;
  ctx.beginPath();
  ctx.roundRect(badgeX, 10, badgeW, 28, 14);
  ctx.fill();
  ctx.fillStyle = badgeFg;
  ctx.textAlign = 'center';
  ctx.fillText(badgeText, badgeX + badgeW * 0.5, 29);

  // Hardware info strip
  ctx.fillStyle = '#19242B';
  ctx.fillRect(0, 48, w, 44);
  ctx.fillStyle = '#E6F0EC';
  ctx.font = '700 17px "Noto Sans SC", system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(option === 'dedicated' ? '方案：专用 GPU 卡 + 服务器' : '方案：Fry’s 廉价通用卡', 20, 76, 300);
  ctx.fillStyle = '#EED096';
  ctx.font = '700 15px "Noto Sans SC", system-ui, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('GPU卡约 $10,000（服务器另计）', w - 20, 76, 290);

  // Oscilloscope-style Temperature Chart (x=46, y=108, w=554, h=196)
  const cx = 46;
  const cy = 108;
  const cw = 554;
  const ch = 196;
  ctx.fillStyle = '#0D1418';
  ctx.fillRect(cx, cy, cw, ch);
  ctx.strokeStyle = '#2E4450';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(cx, cy, cw, ch);

  const tempToY = t => cy + ch - ((t - 40) / 70) * ch;

  // Grid & Y-axis labels (40°C..110°C)
  ctx.font = '600 12px "Consolas", sans-serif';
  for (const tVal of [40, 65, 90, 110]) {
    const ty = tempToY(tVal);
    ctx.strokeStyle = '#1E2D36';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(cx, ty);
    ctx.lineTo(cx + cw, ty);
    ctx.stroke();
    ctx.fillStyle = tVal === 90 ? '#FF9C8A' : '#89A1AD';
    ctx.textAlign = 'right';
    ctx.fillText(`${tVal}°`, cx - 6, ty + 4);
  }

  // X-axis Day 1 / Day 2 / Day 3 vertical grid + labels
  for (let d = 1; d <= 3; d++) {
    const dx = cx + (cw * (d - 0.5)) / 3;
    ctx.strokeStyle = '#1E2D36';
    ctx.beginPath();
    ctx.moveTo(dx, cy);
    ctx.lineTo(dx, cy + ch);
    ctx.stroke();
    ctx.fillStyle = '#89A1AD';
    ctx.font = '600 13px "Consolas", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`Day ${d}`, dx, cy + ch - 8);
  }

  // Dashed red danger threshold line at 90°C
  const dangerY = tempToY(90);
  ctx.save();
  ctx.setLineDash([7, 5]);
  ctx.strokeStyle = '#E0523C';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx, dangerY);
  ctx.lineTo(cx + cw, dangerY);
  ctx.stroke();
  ctx.restore();
  ctx.fillStyle = '#FF9C8A';
  ctx.font = '700 13px "Noto Sans SC", sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('警戒线 90°C', cx + cw - 10, dangerY - 6);

  const sampleTemp = t => {
    if (option === 'generic') {
      let base;
      if (t <= 0.5) {
        const u = t / 0.5;
        base = 42 + (78 - 42) * Math.pow(u, 0.85);
      } else {
        const u = (t - 0.5) / 0.5;
        base = 78 + (98 - 78) * Math.pow(u, 0.78);
      }
      if (fanBoosted && t >= 0.42) {
        // Emergency MAX FAN briefly dips temperature ~6C around Day 2, but generic card STILL breaches 90C -> 96C!
        const bt = (t - 0.42) / 0.58;
        const relief = 6.2 * Math.sin(Math.min(1, bt * 1.45) * Math.PI) * (1 - bt * 0.55) + 2.0 * bt;
        base -= relief;
      }
      return base;
    }
    if (t <= 0.5) {
      const u = t / 0.5;
      return 42 + (64 - 42) * (1 - Math.pow(1 - u, 1.5));
    }
    const u = (t - 0.5) / 0.5;
    return 64 + (68 - 64) * Math.sin(u * Math.PI * 0.5);
  };

  let currentTemp = null;
  if (tested && progress > 0) {
    const steps = 60;
    const maxStep = Math.max(1, Math.round(progress * steps));
    const lineColor = option === 'generic' ? '#FF6B57' : '#5CE08C';
    ctx.strokeStyle = lineColor;
    ctx.lineWidth = 4;
    ctx.beginPath();
    let endX = cx;
    let endY = tempToY(42);
    for (let s = 0; s <= maxStep; s++) {
      const t = s / steps;
      const temp = sampleTemp(t);
      currentTemp = temp;
      const px = cx + 10 + t * (cw - 20);
      const py = tempToY(temp);
      if (s === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
      endX = px;
      endY = py;
    }
    ctx.stroke();

    // Glowing endpoint
    ctx.fillStyle = option === 'generic' ? 'rgba(255, 107, 87, 0.35)' : 'rgba(92, 224, 140, 0.32)';
    ctx.beginPath();
    ctx.arc(endX, endY, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = lineColor;
    ctx.beginPath();
    ctx.arc(endX, endY, 4.5, 0, Math.PI * 2);
    ctx.fill();

    if (option === 'generic' && fanBoosted && progress >= 0.45) {
      const fx = cx + 10 + 0.45 * (cw - 20);
      const fy = tempToY(sampleTemp(0.45));
      ctx.fillStyle = '#7EC8F2';
      ctx.font = '700 13px "Consolas", "Noto Sans SC", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('MAX FAN 100% (仍失控)', fx, Math.min(cy + ch - 26, fy + 24));
    }

    if (progress >= 0.85) {
      const endLabel = option === 'generic'
        ? (fanBoosted ? '96°C 全速散热仍过热!' : '98°C 过热烧毁风险!')
        : '68°C 稳定运行';
      ctx.fillStyle = option === 'generic' ? '#FFD0C7' : '#DDFCE7';
      ctx.font = '700 15px "Noto Sans SC", sans-serif';
      ctx.textAlign = 'right';
      const labelY = option === 'generic' ? Math.max(cy + 20, endY - 12) : endY - 14;
      ctx.fillText(endLabel, Math.min(cx + cw - 10, endX), labelY);
    }
  } else {
    ctx.fillStyle = '#7E949E';
    ctx.font = '700 20px "Noto Sans SC", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('热载遥测待机 · 等待执行多日负载检验', cx + cw * 0.5, cy + ch * 0.5 + 6);
  }

  // Bottom readout bar (y=316..414)
  ctx.fillStyle = '#0E1519';
  ctx.fillRect(20, 316, w - 40, 96);
  ctx.strokeStyle = '#263842';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(20, 316, w - 40, 96);

  const dispTemp = !tested || currentTemp === null ? '--°C' : `${Math.round(currentTemp)}°C`;
  ctx.fillStyle = !tested ? '#9FB5C2' : option === 'generic' ? '#FF6B57' : '#5CE08C';
  ctx.font = '700 40px "Consolas", system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(dispTemp, 36, 368);

  const hours = tested ? `${Math.round(progress * 72)}h` : '0h';
  ctx.fillStyle = '#9FB5C2';
  ctx.font = '700 18px "Consolas", "Noto Sans SC", sans-serif';
  ctx.fillText(`负载时长: ${hours} / 72h`, 188, 356);

  const conclusion = !tested
    ? '通用廉价卡 vs 专用 GPU 卡多日连续温升对照'
    : option === 'generic'
      ? (progress >= 0.9 ? '结论：通用游戏卡难扛数日满载，存在过热烧毁风险' : '连续负载升温中… 逼近 90°C 警戒线')
      : (progress >= 0.9 ? '结论：专用卡稳控 68°C，可支撑多日 Bing 语音训练' : '连续负载升温中… 散热稳控于安全区间');
  ctx.fillStyle = '#DCE8E2';
  ctx.font = '700 16px "Noto Sans SC", system-ui, sans-serif';
  ctx.fillText(conclusion, 188, 390, w - 224);

  return configureCanvasTexture(THREE, new THREE.CanvasTexture(c));
}

/**
 * 2011 Linux SSH Terminal texture (640x430 hi-DPI) for Montreal remote GPU training.
 */
export function createSshTerminalTexture(THREE, opts = {}) {
  if (typeof document === 'undefined') return null;
  const w = 640;
  const h = 430;
  const scale = 2;
  const c = document.createElement('canvas');
  c.width = w * scale;
  c.height = h * scale;
  const ctx = c.getContext('2d');
  ctx.scale(scale, scale);

  const stage = Math.max(0, Math.min(2, Number(opts.stage || 0)));
  const allDone = Boolean(opts.allDone);
  const mailState = opts.mailState || 'none'; // 'none' | 'unread' | 'read'

  ctx.fillStyle = '#0E1519';
  ctx.fillRect(0, 0, w, h);

  // Terminal title bar (#222B32)
  ctx.fillStyle = '#222B32';
  ctx.fillRect(0, 0, w, 38);
  ctx.fillStyle = '#E6F0EC';
  ctx.font = '700 15px "Consolas", "Noto Sans SC", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('SSH · ca-printer-gpu (Mountain View Copier #4)', 16, 24, 460);

  // Green CONNECTED dot
  ctx.fillStyle = '#5CE08C';
  ctx.beginPath();
  ctx.arc(w - 118, 19, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#7CE6A2';
  ctx.font = '700 13px "Consolas", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('CONNECTED', w - 106, 24);

  let y = 72;
  const putLine = (text, color = '#DCE8E2', font = '600 15px "Consolas", "Noto Sans SC", monospace', gap = 28) => {
    ctx.fillStyle = color;
    ctx.font = font;
    ctx.textAlign = 'left';
    ctx.fillText(text, 20, y, w - 40);
    y += gap;
  };

  putLine('jaitly@ca-printer-gpu:~/speech-dnn$', '#7CE6A2', '700 16px "Consolas", monospace', 30);

  if (stage === 0) {
    putLine('$ ssh jaitly@ca-printer-gpu', '#E6F0EC');
    if (mailState === 'unread') {
      y += 4;
      ctx.fillStyle = '#3B2B14';
      ctx.beginPath();
      ctx.roundRect(18, y - 20, w - 36, 40, 6);
      ctx.fill();
      ctx.strokeStyle = '#E8B25D';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.fillStyle = '#F5C470';
      ctx.font = '700 15px "Consolas", "Noto Sans SC", monospace';
      ctx.textAlign = 'left';
      ctx.fillText('[MAIL] 1 NEW: hinton@cs.toronto.edu — Re: 2000h speech', 30, y + 5, w - 60);
      y += 42;
      putLine('# 加州会后曾致信请教2000小时规模：查看导师Hinton回信', '#EED096', '600 15px "Noto Sans SC", monospace', 28);
    } else if (mailState === 'read') {
      putLine('$ mail -r hinton@cs.toronto.edu  (加州会后存档回信)', '#7EC8F2', '700 14px "Consolas", "Noto Sans SC", monospace', 26);
      putLine('From: G. Hinton | 回信大意：没在2000h试过，但看不出为何行不通', '#A5E3BE', '700 15px "Noto Sans SC", monospace', 30);
      putLine('$ ./train_android_dnn.sh --week 1  (待执行)', '#EED096', '600 15px "Consolas", "Noto Sans SC", monospace', 28);
    } else {
      putLine('# 目标：建更大网络扩大自主学习（加州会后获Hinton回信鼓励）', '#94B89E', '600 15px "Noto Sans SC", monospace', 30);
      putLine('$ ./train_android_dnn.sh --ready', '#EED096');
      y += 10;
      putLine('[          ]   0%  STATUS: READY · WAITING FOR JOB', '#8CA8B8', '700 15px "Consolas", monospace', 30);
    }
    // Terminal block cursor
    ctx.fillStyle = '#7CE6A2';
    ctx.fillRect(20, y + 4, 10, 18);
  } else if (stage === 1) {
    putLine('$ ssh jaitly@ca-printer-gpu', '#7F96A1');
    putLine('$ ./train_android_dnn.sh --week 1', '#E6F0EC');
    putLine('[██████████] 100%  Baseline: 23.0% -> Week 1 WER: 21.0% ✓', '#7CE6A2', '700 15px "Consolas", monospace', 32);
    putLine('# 打破既有 Android 线上基线！等待继续迭代...', '#EED096', '600 16px "Noto Sans SC", monospace', 34);
    ctx.fillStyle = '#7CE6A2';
    ctx.fillRect(20, y + 4, 10, 18);
  } else {
    putLine('$ ./train_android_dnn.sh --week 1', '#7F96A1');
    putLine('[██████████] 100%  Baseline: 23.0% -> Week 1 WER: 21.0% ✓', '#66A882', '600 14px "Consolas", monospace', 30);
    putLine('$ ./train_android_dnn.sh --week 3', '#E6F0EC');
    putLine('[██████████] 100%  WER: 23% -> 21% -> 18% ★ NEW BEST', '#5CE08C', '700 16px "Consolas", monospace', 34);
    putLine('# 震撼山景城 Vanhoucke 团队', '#EED096', '700 17px "Noto Sans SC", monospace', 34);
    if (allDone) {
      y += 10;
      ctx.fillStyle = '#183D29';
      ctx.beginPath();
      ctx.roundRect(18, y - 20, w - 36, 36, 8);
      ctx.fill();
      ctx.fillStyle = '#7CE6A2';
      ctx.font = '700 17px "Noto Sans SC", system-ui, sans-serif';
      ctx.fillText('✓ 双盒已归档 · 18% 模型封存待发山景城', 30, y + 4, w - 60);
    }
  }

  return configureCanvasTexture(THREE, new THREE.CanvasTexture(c));
}

/**
 * Archival serif contact card texture for Hinton's Whistler note (Georgia / Times New Roman heading + serif body).
 */
export function createContactCardTexture(THREE, lines, { accent = '#1E3C5E' } = {}) {
  if (typeof document === 'undefined') return null;
  const w = 420;
  const h = 220;
  const scale = 2;
  const c = document.createElement('canvas');
  c.width = w * scale;
  c.height = h * scale;
  const ctx = c.getContext('2d');
  ctx.scale(scale, scale);

  ctx.fillStyle = '#EFE8D8';
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = 'rgba(26,23,20,0.30)';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(7, 7, w - 14, h - 14);

  const safePad = 30;
  const maxW = w - safePad * 2;
  const fontSize = 27;
  let y = safePad + Math.round(fontSize * 1.10);

  lines.forEach((line, idx) => {
    const isHeading = idx === 0;
    ctx.fillStyle = isHeading ? accent : '#181410';
    ctx.textAlign = 'left';
    if (isHeading) {
      ctx.font = `700 ${Math.round(fontSize * 1.08)}px Georgia, "Times New Roman", serif`;
      ctx.fillText(line, safePad, y, maxW);
    } else if (/^─+$/.test(line.trim())) {
      ctx.fillStyle = 'rgba(26,23,20,0.45)';
      ctx.fillRect(safePad, y - Math.round(fontSize * 0.35), maxW, 2);
    } else {
      ctx.font = `600 ${fontSize}px Georgia, "Noto Serif SC", "Songti SC", serif`;
      ctx.fillText(line, safePad, y, maxW);
    }
    y += Math.round(fontSize * 1.44);
  });

  return configureCanvasTexture(THREE, new THREE.CanvasTexture(c));
}

/**
 * Unbranded brushed-silver 2011 LCD monitor with beveled aluminum foot & dark reflective charcoal screen.
 */
export function buildLcdMonitor(THREE, era, screenTex) {
  const shell = createSemanticShell(THREE, 's3.remote_monitor', { era });
  const silverMat = createRoleMaterial(THREE, 'plastic.silver', era);
  const metalMat = createRoleMaterial(THREE, 'metal.brushed', era);
  const darkMat = createRoleMaterial(THREE, 'plastic.matte_black', era);

  // Sculpted beveled aluminum stand foot (not a plain flat slab!)
  const footShape = new THREE.Shape();
  footShape.moveTo(-0.11, -0.07);
  footShape.lineTo(0.11, -0.07);
  footShape.lineTo(0.085, 0.075);
  footShape.lineTo(-0.085, 0.075);
  footShape.closePath();
  const footGeo = new THREE.ExtrudeGeometry(footShape, { depth: 0.009, bevelEnabled: true, bevelThickness: 0.003, bevelSize: 0.004, bevelSegments: 2 });
  footGeo.rotateX(-Math.PI / 2);
  const foot = new THREE.Mesh(footGeo, metalMat);
  foot.position.y = 0.003;
  foot.castShadow = true;
  shell.add(foot);

  const neck = new THREE.Mesh(new THREE.BoxGeometry(0.064, 0.155, 0.026), metalMat);
  neck.position.set(0, 0.084, -0.025);
  neck.rotation.x = -0.14;
  shell.add(neck);

  const housing = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.33, 0.036), silverMat);
  housing.position.set(0, 0.245, 0);
  housing.castShadow = true;
  shell.add(housing);

  const innerFrame = new THREE.Mesh(new THREE.BoxGeometry(0.405, 0.285, 0.008), darkMat);
  innerFrame.position.set(0, 0.252, 0.016);
  shell.add(innerFrame);

  const screen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.39, 0.27),
    new THREE.MeshStandardMaterial({
      map: screenTex,
      emissiveMap: screenTex,
      emissive: new THREE.Color('#DCE8E0'),
      emissiveIntensity: 0.45,
      roughness: 0.18,
      metalness: 0.05
    })
  );
  screen.position.set(0, 0.252, 0.021);
  shell.add(screen);

  for (let i = 0; i < 4; i++) {
    const b = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.004, 8), darkMat);
    b.rotation.x = Math.PI / 2;
    b.position.set(0.08 + i * 0.022, 0.095, 0.019);
    shell.add(b);
  }
  const led = new THREE.Mesh(
    new THREE.SphereGeometry(0.0055, 10, 10),
    createRoleMaterial(THREE, 'light.indicator', era, { paletteIndex: 2, emissiveIntensity: 0.95 })
  );
  led.position.set(0.185, 0.095, 0.020);
  shell.add(led);

  // Subtle rear power/VGA cable looping from stand back down to rear desk edge
  const monCord = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.14, -0.036),
    new THREE.Vector3(0.02, 0.04, -0.10),
    new THREE.Vector3(0.05, 0.005, -0.26),
    new THREE.Vector3(0.06, 0.004, -0.44)
  ]);
  shell.add(new THREE.Mesh(new THREE.TubeGeometry(monCord, 16, 0.0036, 8, false), createRoleMaterial(THREE, 'rubber.black', era)));

  shell.add(createContactShadow(THREE, 0.27, 0.20, 0.34));
  shell.userData.led = led;
  shell.userData.screenMat = screen.material;
  return shell;
}

/**
 * Sleek beveled 4-walled oak wooden alignment tray (matching ref-montreal-work.png).
 */
export function buildRecessedTray(THREE, era = 'D', { width = 0.78, depth = 0.42 } = {}) {
  const shell = createSemanticShell(THREE, 's3.word_tray', { era });
  const woodMat = createRoleMaterial(THREE, 'wood.varnished', era, { variant: 'medium' });

  const floor = new THREE.Mesh(new THREE.BoxGeometry(width, 0.008, depth), woodMat);
  floor.position.y = 0.004;
  floor.receiveShadow = true;
  floor.castShadow = true;
  shell.add(floor);

  const wallH = 0.020;
  const wallT = 0.014;
  const hw = width * 0.5;
  const hd = depth * 0.5;
  const walls = [
    [width + wallT, wallH, wallT, 0, wallH * 0.5, -hd],
    [width + wallT, wallH, wallT, 0, wallH * 0.5, hd],
    [wallT, wallH, depth - wallT, -hw, wallH * 0.5, 0],
    [wallT, wallH, depth - wallT, hw, wallH * 0.5, 0]
  ];
  for (const [w, h, d, x, y, z] of walls) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), woodMat);
    m.position.set(x, y, z);
    m.castShadow = true;
    m.receiveShadow = true;
    shell.add(m);
  }
  shell.add(createContactShadow(THREE, width * 1.07, depth * 1.08, 0.62));
  return shell;
}

/**
 * Realistic ceramic/anodized desk pen cup with two angled pens + warm ruled linen notepad (matching ref-android-work.png).
 */
export function buildPenCupAndNotepad(THREE, era = 'D') {
  const group = createSemanticShell(THREE, 'prop.desk_stationery', { era });
  const cupMat = createRoleMaterial(THREE, 'metal.painted_steel', era);
  const penBodyA = createRoleMaterial(THREE, 'plastic.matte_black.phone_handset', era);
  const penBodyB = createRoleMaterial(THREE, 'metal.painted_steel.rack_accent', era);
  const chromeMat = createRoleMaterial(THREE, 'metal.chrome', era);

  const penCupGroup = new THREE.Group();
  // Hollow lathe cylindrical pen holder cup
  const cupPts = [
    new THREE.Vector2(0.001, 0),
    new THREE.Vector2(0.032, 0),
    new THREE.Vector2(0.035, 0.088),
    new THREE.Vector2(0.030, 0.088),
    new THREE.Vector2(0.028, 0.010),
    new THREE.Vector2(0.001, 0.010)
  ];
  const cup = new THREE.Mesh(new THREE.LatheGeometry(cupPts, 20), cupMat);
  cup.position.set(-0.15, 0, -0.02);
  cup.castShadow = true;
  penCupGroup.add(cup);

  // Two distinct angled ballpoint pens with chrome clips & tips inside the cup
  const penSpecs = [
    { dx: -0.010, dz: 0.004, rx: -0.14, rz: 0.16, mat: penBodyA },
    { dx: 0.010, dz: -0.006, rx: 0.12, rz: -0.18, mat: penBodyB }
  ];
  const penGroups = [];
  for (const p of penSpecs) {
    const pg = new THREE.Group();
    pg.position.set(-0.15 + p.dx, 0.072, -0.02 + p.dz);
    pg.rotation.set(p.rx, 0, p.rz);
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.0045, 0.0042, 0.125, 10), p.mat);
    barrel.castShadow = true;
    pg.add(barrel);
    const clip = new THREE.Mesh(new THREE.BoxGeometry(0.0022, 0.032, 0.005), chromeMat);
    clip.position.set(0.0055, 0.032, 0);
    pg.add(clip);
    const clicker = new THREE.Mesh(new THREE.CylinderGeometry(0.0032, 0.0032, 0.012, 8), chromeMat);
    clicker.position.y = 0.068;
    pg.add(clicker);
    penCupGroup.add(pg);
    penGroups.push(pg);
  }
  group.add(penCupGroup);

  const notepadGroup = new THREE.Group();
  // Warm linen-kraft ruled notepad shifted cleanly left away from VoIP phone base (wide 6cm walnut gap!)
  const padTex = createWorldTextTexture(THREE, [
    'ANDROID LAUNCH LOG',
    '──────────────────',
    'Latency target: ≤ 0.5s',
    'Noise chip call notes'
  ], { typeRole: 'type.typewriter', era, width: 320, height: 400, bg: '#DED6C4', fg: '#2C2822', accent: '#1C3C61', fontSize: 19, padding: 24, border: false });
  const notepad = new THREE.Mesh(
    new THREE.BoxGeometry(0.155, 0.012, 0.195),
    createRoleMaterial(THREE, 'paper.notebook.linen', era, { map: padTex })
  );
  notepad.position.set(-0.01, 0.006, -0.01);
  notepad.rotation.y = 0.07;
  notepad.castShadow = true;
  notepadGroup.add(notepad);
  const spine = new THREE.Mesh(new THREE.BoxGeometry(0.157, 0.014, 0.016), penBodyA);
  spine.position.set(-0.016, 0.007, -0.104);
  spine.rotation.y = 0.07;
  notepadGroup.add(spine);
  group.add(notepadGroup);
  group.add(createContactShadow(THREE, 0.36, 0.24, 0.32));

  group.userData.penCupGroup = penCupGroup;
  group.userData.penGroups = penGroups;
  group.userData.notepadGroup = notepadGroup;
  return group;
}

/**
 * Thick archival binder box with crisp readable front spine label AND top cover + distinct index tab (matching ref-montreal-work.png!).
 */
export function buildArchivalFolder(THREE, { id, era = 'D', role, tex, spineText = 'ARCHIVE', notch = 'rect' } = {}) {
  const shell = createSemanticShell(THREE, id, { era });
  const coverMat = createRoleMaterial(THREE, role, era, { map: tex });
  const boardMat = createRoleMaterial(THREE, role, era);
  const seamMat = createRoleMaterial(THREE, 'rubber.black', era, { noProcedural: true });
  const spineTex = createWorldTextTexture(THREE, [spineText], {
    typeRole: 'type.modern_sans', era, width: 360, height: 84, bg: '#F2EEE4', fg: '#14110E', fontSize: 23, padding: 12, align: 'center', border: false
  });
  const spineMat = createRoleMaterial(THREE, 'paper.card.matte', era, { map: spineTex });

  const boxW = 0.30;
  const box = new THREE.Mesh(new THREE.BoxGeometry(boxW, 0.052, 0.168), boardMat);
  box.position.y = 0.026;
  box.castShadow = true;
  box.receiveShadow = true;
  shell.add(box);

  // Subtle recessed dark clamshell lid seam & front thumb finger-notch cutout for tactile corrugated box realism!
  const seamLine = new THREE.Mesh(new THREE.BoxGeometry(boxW + 0.002, 0.0025, 0.171), seamMat);
  seamLine.position.y = 0.041;
  shell.add(seamLine);

  const fingerNotch = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.004, 14, 1, false, 0, Math.PI), seamMat);
  fingerNotch.rotation.x = Math.PI / 2;
  fingerNotch.rotation.z = Math.PI;
  fingerNotch.position.set(0.118, 0.043, 0.086);
  shell.add(fingerNotch);

  const spinePlate = new THREE.Mesh(new THREE.PlaneGeometry(0.245, 0.033), spineMat);
  spinePlate.position.set(-0.010, 0.023, 0.085);
  shell.add(spinePlate);

  // Clean archival top clamshell lid (key metrics stay crisp on vertical front spine, never squashed flat on top!)
  if (tex) {
    const top = new THREE.Mesh(new THREE.BoxGeometry(boxW - 0.016, 0.003, 0.152), coverMat);
    top.position.y = 0.054;
    shell.add(top);
  } else {
    const lidLip = new THREE.Mesh(new THREE.BoxGeometry(boxW + 0.006, 0.012, 0.174), boardMat);
    lidLip.position.y = 0.049;
    lidLip.castShadow = true;
    shell.add(lidLip);
  }
  shell.add(createContactShadow(THREE, boxW + 0.05, 0.22, 0.60));
  shell.userData.spineMat = spineMat;

  // Clean clamshell storage boxes (no protruding rear tab peeking behind stacked boxes!)
  return shell;
}

/**
 * Full-scale 2010 multi-GPU workstation/rack tower (0.86m x 0.56m x 0.38m) with 4 GPU bays, twin cooling fan rings & 8 LEDs!
 */
export function buildGpuRack(THREE, era = 'D') {
  const shell = createSemanticShell(THREE, 's2.gpu_rack', { era });
  const bodyMat = createRoleMaterial(THREE, 'metal.painted_steel', era);
  const bayMat = createRoleMaterial(THREE, 'metal.brushed', era);
  const chromeMat = createRoleMaterial(THREE, 'metal.chrome', era);
  const darkMat = createRoleMaterial(THREE, 'plastic.matte_black', era);
  const cordMat = createRoleMaterial(THREE, 'rubber.black', era);

  const main = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.54, 0.36), bodyMat);
  main.position.y = 0.27;
  main.castShadow = true;
  main.receiveShadow = true;
  shell.add(main);

  for (const sx of [-0.405, 0.405]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.52, 0.022), bayMat);
    rail.position.set(sx, 0.27, 0.182);
    shell.add(rail);
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.18, 10), chromeMat);
    handle.position.set(sx, 0.27, 0.212);
    shell.add(handle);
    for (const hy of [0.185, 0.355]) {
      const stand = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.014, 0.032), chromeMat);
      stand.position.set(sx, hy, 0.196);
      shell.add(stand);
    }
  }

  for (let b = 0; b < 4; b++) {
    const by = 0.088 + b * 0.106;
    const bay = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.084, 0.018), bayMat);
    bay.position.set(0, by, 0.182);
    shell.add(bay);
    for (let v = 0; v < 6; v++) {
      const slit = new THREE.Mesh(new THREE.BoxGeometry(0.078, 0.006, 0.004), darkMat);
      slit.position.set(-0.25 + v * 0.098, by, 0.193);
      shell.add(slit);
    }
    for (const tx of [-0.34, 0.34]) {
      const thumb = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.012, 10), chromeMat);
      thumb.rotation.x = Math.PI / 2;
      thumb.position.set(tx, by, 0.194);
      shell.add(thumb);
    }
  }

  const leds = [];
  for (let k = 0; k < 8; k++) {
    const lx = -0.29 + k * 0.082;
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.010, 0.009, 14), bayMat);
    collar.rotation.x = Math.PI / 2;
    collar.position.set(lx, 0.495, 0.185);
    shell.add(collar);
    const led = new THREE.Mesh(
      new THREE.SphereGeometry(0.0058, 10, 10),
      createRoleMaterial(THREE, 'light.indicator', era, { paletteIndex: k % 2 === 0 ? 2 : 0, emissiveIntensity: 0.62 })
    );
    led.position.set(lx, 0.495, 0.190);
    shell.add(led);
    leds.push(led);
  }
  shell.userData.leds = leds;

  for (const cx of [-0.22, 0.22]) {
    const cable = new THREE.CatmullRomCurve3([
      new THREE.Vector3(cx, 0.12, -0.18),
      new THREE.Vector3(cx * 1.15, 0.02, -0.28),
      new THREE.Vector3(cx * 1.25, 0.01, -0.40)
    ]);
    shell.add(new THREE.Mesh(new THREE.TubeGeometry(cable, 12, 0.007, 8, false), cordMat));
  }
  shell.add(createContactShadow(THREE, 0.90, 0.42, 0.56));
  return shell;
}

/**
 * 2008 long-necked PC dictation microphone + transcript comparison unit (Whistler real stalemate mechanic, p.60–61).
 */
export function buildDictationUnit(THREE, era = 'C') {
  const shell = createSemanticShell(THREE, 's0.dictation_unit', { era });
  const screenMat = createRoleMaterial(THREE, 'screen.lcd', era, { emissiveIntensity: 0.24 });
  screenMat.color.set('#F7F6F3');
  screenMat.emissive.set('#F0EFEA');
  const glb = instantiateRoleModel(THREE, 'dictation-unit', era);

  if (glb) {
    shell.add(glb.root);
  } else {
    const bodyMat = createRoleMaterial(THREE, 'plastic.matte_black.phone_body', era);
    const chromeMat = createRoleMaterial(THREE, 'metal.chrome', era);

    const base = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.032, 0.20), bodyMat);
    base.position.y = 0.016;
    base.castShadow = true;
    shell.add(base);

    // Gooseneck desktop microphone rising from left side of base (p.60: "long-necked desktop microphone")
    const neckCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.09, 0.030, -0.04),
      new THREE.Vector3(-0.10, 0.125, -0.02),
      new THREE.Vector3(-0.07, 0.205, 0.03),
      new THREE.Vector3(-0.02, 0.225, 0.07)
    ]);
    const neck = new THREE.Mesh(new THREE.TubeGeometry(neckCurve, 20, 0.0045, 8, false), chromeMat);
    neck.castShadow = true;
    shell.add(neck);
    const micHead = new THREE.Mesh(new THREE.SphereGeometry(0.016, 14, 12), bodyMat);
    micHead.scale.set(0.85, 0.85, 1.35);
    micHead.position.set(-0.015, 0.227, 0.078);
    shell.add(micHead);
  }

  // Sloped readout screen/tape showing 2005 vs 2008 dictation accuracy
  const screenMesh = new THREE.Mesh(new THREE.BoxGeometry(0.182, 0.003, 0.138), screenMat);
  screenMesh.position.set(0.035, 0.0432, 0.010);
  screenMesh.rotation.x = 0.28;
  shell.add(screenMesh);

  const recLed = new THREE.Mesh(
    new THREE.SphereGeometry(0.0055, 10, 10),
    createRoleMaterial(THREE, 'light.indicator', era, { paletteIndex: 0, emissiveIntensity: 0.45 })
  );
  recLed.position.set(-0.09, 0.035, 0.065);
  shell.add(recLed);

  shell.add(createContactShadow(THREE, 0.32, 0.24, 0.44));
  shell.userData.screenMat = screenMat;
  shell.userData.screenMesh = screenMesh;
  shell.userData.screenBasePos = screenMesh.position.clone();
  shell.userData.screenBaseEmissive = 0.24;
  shell.userData.recLed = recLed;
  shell.userData.handAnchorObj = recLed;
  return shell;
}

/**
 * Era-D 2010 brushed-aluminum GPU batch dispatch push-button console (replaces anachronistic 1950s heavy iron lever!).
 */
export function buildBatchConsole(THREE, { id = 's2.feed_lever', era = 'D', label = '送入训练批' } = {}) {
  const shell = createSemanticShell(THREE, id, { era });
  const housingMat = createRoleMaterial(THREE, 'metal.brushed.machined', era);
  const darkMat = createRoleMaterial(THREE, 'plastic.matte_black.phone_body', era);
  const btnMat = createRoleMaterial(THREE, 'plastic.colored.deadline_gate', era);

  const wedge = new THREE.Shape();
  wedge.moveTo(-0.075, 0);
  wedge.lineTo(0.075, 0);
  wedge.lineTo(0.075, 0.026);
  wedge.lineTo(-0.075, 0.058);
  wedge.closePath();
  const geo = new THREE.ExtrudeGeometry(wedge, { depth: 0.16, bevelEnabled: true, bevelThickness: 0.003, bevelSize: 0.003, bevelSegments: 2 });
  geo.rotateY(-Math.PI / 2);
  geo.translate(0.08, 0, 0);
  const housing = new THREE.Mesh(geo, housingMat);
  housing.castShadow = true;
  housing.receiveShadow = true;
  shell.add(housing);

  const bezel = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.012, 0.068), darkMat);
  bezel.position.set(0, 0.044, -0.005);
  bezel.rotation.x = 0.21;
  shell.add(bezel);

  const cap = new THREE.Mesh(new THREE.BoxGeometry(0.056, 0.016, 0.056), btnMat);
  cap.position.set(0, 0.052, -0.004);
  cap.rotation.x = 0.21;
  cap.castShadow = true;
  shell.add(cap);

  const lblTex = createWorldTextTexture(THREE, [label], {
    typeRole: 'type.modern_sans', era, width: 280, height: 76, bg: '#ECEEEB', fg: '#100E0C', fontSize: 34, padding: 8, align: 'center', border: false
  });
  const lbl = new THREE.Mesh(new THREE.PlaneGeometry(0.136, 0.036), createRoleMaterial(THREE, 'paper.card.matte', era, { map: lblTex }));
  // Lift cleanly flush ON TOP of the beveled sloped aluminum surface (y = 0.039 at z = 0.050)!
  lbl.position.set(0, 0.0395, 0.050);
  lbl.rotation.x = -Math.PI / 2 + 0.212;
  shell.add(lbl);

  shell.add(createContactShadow(THREE, 0.20, 0.19, 0.44));
  shell.userData.buttonCap = cap;
  shell.userData.handAnchorLocal = new THREE.Vector3(0.0, 0.062, -0.004);
  return shell;
}

/**
 * 2010 California office copier/printer + tucked-behind roaring multi-GPU box with spinning fans (chapter-bible.md L15 visual anchor!).
 */
export function buildCaliforniaPrinterAndGpu(THREE, era = 'D') {
  const group = createSemanticShell(THREE, 's2.california_printer_gpu', { era });
  const beigeMat = createRoleMaterial(THREE, 'plastic.silver', era);
  const darkMat = createRoleMaterial(THREE, 'plastic.matte_black.phone_body', era);
  const cordMat = createRoleMaterial(THREE, 'rubber.black', era);

  // Foreground commercial office multifunction copier/printer (left-center, partially shielding the roaring GPU behind it!)
  const printer = new THREE.Group();
  printer.position.set(-0.34, 0, 0.18);
  const pGlb = instantiateRoleModel(THREE, 'california-printer', era);
  if (pGlb) {
    printer.add(pGlb.root);
  } else {
    const steelMat = createRoleMaterial(THREE, 'metal.brushed', era);
    const paperMat = createRoleMaterial(THREE, 'paper.card.matte', era, { noProcedural: true });
    const pLower = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.52, 0.58), beigeMat);
    pLower.position.y = 0.26;
    pLower.castShadow = true;
    pLower.receiveShadow = true;
    printer.add(pLower);
    for (let d = 0; d < 2; d++) {
      const seam = new THREE.Mesh(new THREE.BoxGeometry(0.60, 0.008, 0.014), darkMat);
      seam.position.set(0, 0.07 + d * 0.175, 0.292);
      printer.add(seam);
      const drawer = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.145, 0.02), steelMat);
      drawer.position.set(0, 0.15 + d * 0.175, 0.295);
      printer.add(drawer);
      const grip = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.016, 0.016), darkMat);
      grip.position.set(0, 0.15 + d * 0.175, 0.310);
      printer.add(grip);
    }
    // Right-side copier cooling louvers for richer archival hardware detail
    for (let v = 0; v < 5; v++) {
      const louver = new THREE.Mesh(new THREE.BoxGeometry(0.010, 0.012, 0.26), darkMat);
      louver.position.set(0.332, 0.14 + v * 0.055, -0.02);
      printer.add(louver);
    }
    // Open mid-section paper exit bay with visible crisp white printed sheets!
    const pBackCol = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.14, 0.20), darkMat);
    pBackCol.position.set(0, 0.59, -0.19);
    printer.add(pBackCol);
    const pSideCol = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.14, 0.56), beigeMat);
    pSideCol.position.set(-0.25, 0.59, 0);
    printer.add(pSideCol);
    const pOutTray = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.014, 0.34), darkMat);
    pOutTray.position.set(0.08, 0.53, 0.06);
    printer.add(pOutTray);
    const pStack = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.014, 0.32), paperMat);
    pStack.position.set(0.08, 0.545, 0.08);
    printer.add(pStack);
    const pTop = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.16, 0.58), beigeMat);
    pTop.position.set(0, 0.74, 0);
    pTop.castShadow = true;
    printer.add(pTop);
    // Chamfered architectural trim strips & recessed dark upper bezel on Copier #4 (breaks sharp box edges!)
    const pUpperTrim = new THREE.Mesh(new THREE.BoxGeometry(0.692, 0.016, 0.592), steelMat);
    pUpperTrim.position.set(0, 0.664, 0);
    printer.add(pUpperTrim);
    const pLid = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.044, 0.50), steelMat);
    pLid.position.set(0, 0.842, -0.02);
    printer.add(pLid);
    const pLidHinge = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.022, 0.032), darkMat);
    pLidHinge.position.set(0, 0.835, -0.265);
    printer.add(pLidHinge);
  }
  // Crisp recessed printer LCD control panel + start button cleanly mounted on front bezel (unified with p.68 'printer' terminology!)
  const pPanelTex = createWorldTextTexture(THREE, ['PRINTER #4 · READY', 'A4 · LETTER'], {
    typeRole: 'type.typewriter', era, width: 320, height: 92, bg: '#2B3538', fg: '#CBE2D6', fontSize: 21, padding: 18, align: 'center', border: false
  });
  const pSideMat = createRoleMaterial(THREE, 'plastic.matte_black.phone_body', era, { noProcedural: true });
  const pFrontMat = createRoleMaterial(THREE, 'plastic.matte_black.phone_body', era, { map: pPanelTex });
  const pPanel = new THREE.Mesh(
    new THREE.BoxGeometry(0.24, 0.048, 0.024),
    [pSideMat, pSideMat, pSideMat, pSideMat, pFrontMat, pSideMat]
  );
  pPanel.position.set(0.14, 0.76, 0.296);
  pPanel.rotation.x = -0.32;
  printer.add(pPanel);
  const pCopyBtn = new THREE.Mesh(
    new THREE.CylinderGeometry(0.014, 0.014, 0.014, 14),
    createRoleMaterial(THREE, 'light.indicator', era, { paletteIndex: 2, emissiveIntensity: 0.55 })
  );
  pCopyBtn.rotation.x = Math.PI / 2 - 0.32;
  pCopyBtn.position.set(-0.04, 0.76, 0.298);
  printer.add(pCopyBtn);
  printer.add(createContactShadow(THREE, 0.80, 0.70, 0.56));
  group.add(printer);

  // Tucked cleanly BEHIND the printer's right flank (authentic hidden-behind-copier composition!)
  const gpuBox = new THREE.Group();
  gpuBox.position.set(0.24, 0, -0.44);
  gpuBox.rotation.y = -0.22;
  const gGlb = instantiateRoleModel(THREE, 'speech-gpu-tower', era);
  const fans = [];
  let handAnchorObj;

  if (gGlb) {
    gpuBox.add(gGlb.root);
    for (const fan of [gGlb.parts.gpu_fan_0, gGlb.parts.gpu_fan_1, gGlb.parts.gpu_fan_2]) {
      if (fan) fans.push(fan);
    }
    const anchor = new THREE.Object3D();
    anchor.position.set(0, 0.33, 0.255);
    gpuBox.add(anchor);
    handAnchorObj = anchor;
  } else {
    const steelMat = createRoleMaterial(THREE, 'metal.brushed', era);
    const chassis = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.66, 0.48), darkMat);
    chassis.position.y = 0.33;
    chassis.castShadow = true;
    gpuBox.add(chassis);
    const frontBezel = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.58, 0.02), steelMat);
    frontBezel.position.set(0, 0.33, 0.245);
    gpuBox.add(frontBezel);
    handAnchorObj = frontBezel;

    for (let f = 0; f < 3; f++) {
      const fy = 0.145 + f * 0.155;
      const shroud = new THREE.Mesh(new THREE.TorusGeometry(0.058, 0.008, 10, 22), darkMat);
      shroud.position.set(-0.04, fy, 0.262);
      gpuBox.add(shroud);
      const fanHub = new THREE.Group();
      fanHub.position.set(-0.04, fy, 0.258);
      for (let b = 0; b < 5; b++) {
        const blade = new THREE.Mesh(new THREE.BoxGeometry(0.019, 0.098, 0.004), darkMat);
        blade.rotation.z = (b / 5) * Math.PI;
        fanHub.add(blade);
      }
      gpuBox.add(fanHub);
      fans.push(fanHub);
    }
  }

  const tagTex = createWorldTextTexture(THREE, ['SPEECH GPU · DO NOT UNPLUG'], {
    typeRole: 'type.typewriter', era, width: 380, height: 54, bg: '#E6D8B8', fg: '#6E1E17', fontSize: 22, padding: 6, align: 'center'
  });
  const tagPlate = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.052), createRoleMaterial(THREE, 'paper.card.matte', era, { map: tagTex }));
  tagPlate.position.set(0, 0.575, 0.258);
  gpuBox.add(tagPlate);

  const leds = [];
  for (let k = 0; k < 4; k++) {
    const led = new THREE.Mesh(
      new THREE.SphereGeometry(0.007, 10, 10),
      createRoleMaterial(THREE, 'light.indicator', era, { paletteIndex: k < 3 ? 2 : 0, emissiveIntensity: 1.15 })
    );
    led.position.set(0.16, 0.16 + k * 0.09, 0.260);
    gpuBox.add(led);
    leds.push(led);
  }
  gpuBox.add(createContactShadow(THREE, 0.66, 0.58, 0.60));
  group.add(gpuBox);

  // Wall power/ethernet outlet plate mounted cleanly on corridor back wall (z = -1.16 relative to printerRig at z = -0.35 -> world z = -1.51!)
  const wallJack = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.14, 0.018), beigeMat);
  wallJack.position.set(0.72, 0.24, -1.14);
  group.add(wallJack);
  const jackPort = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.036, 0.010), darkMat);
  jackPort.position.set(0.72, 0.24, -1.128);
  group.add(jackPort);
  // Grounded cable routing cleanly ON TOP of linoleum floor directly into wallJack (ZERO floor dip!)
  const netCable = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.49, 0.14, -0.58),
    new THREE.Vector3(0.64, 0.022, -0.76),
    new THREE.Vector3(0.72, 0.022, -1.04),
    new THREE.Vector3(0.72, 0.24, -1.13)
  ]);
  group.add(new THREE.Mesh(new THREE.TubeGeometry(netCable, 20, 0.008, 8, false), cordMat));

  group.userData.fans = fans;
  group.userData.leds = leds;
  group.userData.handAnchorObj = handAnchorObj;
  return group;
}

/**
 * Machined desktop Noise-Cancellation Chip ON/OFF hardware test module (dark anodized chassis, visible IC chip & copper pins, chrome bat-toggle!).
 */
export function buildNoiseChipUnit(THREE, era = 'D') {
  const shell = createSemanticShell(THREE, 's4.noise_chip_unit', { era });
  const housingMat = createRoleMaterial(THREE, 'metal.painted_steel', era);
  const topPlateMat = createRoleMaterial(THREE, 'metal.brushed.machined', era);
  const darkMat = createRoleMaterial(THREE, 'plastic.matte_black.phone_body', era);
  const chromeMat = createRoleMaterial(THREE, 'metal.chrome', era);
  const brassMat = createRoleMaterial(THREE, 'metal.brass', era);

  const box = new THREE.Mesh(new THREE.BoxGeometry(0.27, 0.042, 0.19), housingMat);
  box.position.y = 0.021;
  box.castShadow = true;
  box.receiveShadow = true;
  shell.add(box);

  const topPlate = new THREE.Mesh(new THREE.BoxGeometry(0.252, 0.004, 0.172), topPlateMat);
  topPlate.position.y = 0.043;
  shell.add(topPlate);

  // Corner machine screws
  for (const sx of [-0.114, 0.114]) {
    for (const sz of [-0.074, 0.074]) {
      const screw = new THREE.Mesh(new THREE.CylinderGeometry(0.0038, 0.0038, 0.003, 10), chromeMat);
      screw.position.set(sx, 0.046, sz);
      shell.add(screw);
    }
  }

  // Visible dark silicon DSP Noise-Cancellation IC chip with brass pins mounted on front-left (11mm clear of screen bezel!)
  const icBody = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.008, 0.030), darkMat);
  icBody.position.set(-0.072, 0.048, 0.066);
  shell.add(icBody);
  for (let p = 0; p < 5; p++) {
    const px = -0.088 + p * 0.008;
    for (const pz of [0.048, 0.084]) {
      const pin = new THREE.Mesh(new THREE.BoxGeometry(0.0028, 0.003, 0.007), brassMat);
      pin.position.set(px, 0.046, pz);
      shell.add(pin);
    }
  }
  // Twin audio test jacks on front wall
  for (const jx of [-0.018, 0.012]) {
    const jack = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.008, 12), chromeMat);
    jack.rotation.x = Math.PI / 2;
    jack.position.set(jx, 0.022, 0.097);
    shell.add(jack);
  }

  const screenMat = createRoleMaterial(THREE, 'paper.card.matte', era, { noProcedural: true });
  const screenBezel = new THREE.Mesh(new THREE.BoxGeometry(0.228, 0.005, 0.114), darkMat);
  screenBezel.position.set(0, 0.045, -0.020);
  shell.add(screenBezel);
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.216, 0.104), screenMat);
  screen.position.set(0, 0.0485, -0.020);
  screen.rotation.x = -Math.PI / 2;
  shell.add(screen);

  const chipLedOn = new THREE.Mesh(
    new THREE.SphereGeometry(0.0052, 10, 10),
    createRoleMaterial(THREE, 'light.indicator', era, { paletteIndex: 2, emissiveIntensity: 1.15 })
  );
  chipLedOn.position.set(0.040, 0.048, 0.064);
  const chipLedOff = new THREE.Mesh(
    new THREE.SphereGeometry(0.0052, 10, 10),
    createRoleMaterial(THREE, 'plastic.matte_black.phone_body', era, { noProcedural: true })
  );
  chipLedOff.position.set(0.040, 0.048, 0.064);
  chipLedOff.visible = false;
  shell.add(chipLedOn, chipLedOff);

  const switchLegendTex = createWorldTextTexture(THREE, ['ON     OFF'], {
    typeRole: 'type.modern_sans', era, width: 160, height: 42, bg: '#C6CBD0', fg: '#14110E', fontSize: 23, padding: 4, align: 'center', border: false
  });
  const switchLegend = new THREE.Mesh(
    new THREE.PlaneGeometry(0.068, 0.018),
    createRoleMaterial(THREE, 'metal.brushed', era, { map: switchLegendTex })
  );
  switchLegend.rotation.x = -Math.PI / 2;
  switchLegend.position.set(0.082, 0.0458, 0.077);
  shell.add(switchLegend);

  const switchPivot = new THREE.Group();
  switchPivot.position.set(0.082, 0.045, 0.056);
  const nut = new THREE.Mesh(new THREE.CylinderGeometry(0.010, 0.011, 0.009, 6), chromeMat);
  switchPivot.add(nut);
  const bat = new THREE.Mesh(new THREE.CylinderGeometry(0.0045, 0.003, 0.032, 10), chromeMat);
  bat.position.y = 0.018;
  switchPivot.add(bat);
  switchPivot.rotation.z = 0.42;
  shell.add(switchPivot);

  // 3-environment acoustic scenario LED strip (风噪 / 引擎 / 咖啡) on front-center deck
  const sceneLeds = [];
  for (let i = 0; i < 3; i++) {
    const sMat = createRoleMaterial(THREE, 'light.indicator', era, { paletteIndex: 0, emissiveIntensity: i === 0 ? 1.15 : 0.04 }).clone();
    sMat.color.set(i === 0 ? '#E8B25D' : '#35383C');
    const sLed = new THREE.Mesh(new THREE.SphereGeometry(0.0042, 10, 10), sMat);
    sLed.position.set(-0.018 + i * 0.018, 0.0475, 0.062);
    shell.add(sLed);
    sceneLeds.push(sLed);
  }
  const sceneLegendTex = createWorldTextTexture(THREE, ['风噪  引擎  咖啡'], {
    typeRole: 'type.modern_sans', era, width: 220, height: 40, bg: '#C6CBD0', fg: '#14110E', fontSize: 22, padding: 4, align: 'center', border: false
  });
  const sceneLegend = new THREE.Mesh(
    new THREE.PlaneGeometry(0.072, 0.014),
    createRoleMaterial(THREE, 'metal.brushed', era, { map: sceneLegendTex })
  );
  sceneLegend.rotation.x = -Math.PI / 2;
  sceneLegend.position.set(0.0, 0.0458, 0.077);
  shell.add(sceneLegend);

  const setChipLed = isOn => {
    chipLedOn.visible = isOn;
    chipLedOff.visible = !isOn;
  };
  shell.add(createContactShadow(THREE, 0.30, 0.22, 0.50));
  shell.userData.screenMat = screenMat;
  shell.userData.switchPivot = switchPivot;
  shell.userData.chipLed = chipLedOn;
  shell.userData.sceneLeds = sceneLeds;
  shell.userData.setChipLed = setChipLed;
  shell.userData.updateScenarioLed = idx => {
    sceneLeds.forEach((led, i) => {
      const active = i === idx;
      led.material.color.set(active ? '#E8B25D' : '#35383C');
      led.material.emissiveIntensity = active ? 1.25 : 0.04;
    });
  };
  shell.userData.handAnchorLocal = new THREE.Vector3(0.070, 0.078, 0.056);
  shell.userData.updateSwitchState = isOn => {
    switchPivot.rotation.z = isOn ? 0.42 : -0.42;
    setChipLed(isOn);
    shell.userData.handAnchorLocal.set(0.082 + (isOn ? -0.012 : 0.012), 0.078, 0.056);
  };
  return shell;
}

/**
 * Blender 5.3 sculpted archival Geoffrey Hinton figurine with articulated headGroup and Act I suit / Act III sweater outfits.
 */
export function buildHintonFigure(THREE, era = 'C', { outfit = 'suit', skinIndex = 0 } = {}) {
  const shell = createSemanticShell(THREE, 'figure.hinton', { era });
  const roleOverrides = skinIndex !== 0
    ? { 'figure.skin': { opts: { paletteIndex: skinIndex, noProcedural: true } } }
    : {};
  const glb = instantiateRoleModel(THREE, 'hinton-figure', era, { roleOverrides });

  if (glb) {
    shell.add(glb.root);
    const suitNode = glb.parts.outfit_suit || glb.root.getObjectByName('outfit_suit');
    const sweaterNode = glb.parts.outfit_sweater || glb.root.getObjectByName('outfit_sweater');
    const headNode = glb.parts.head_group || glb.root.getObjectByName('head_group');
    const armLeft = glb.parts.sweater_arm_left || glb.root.getObjectByName('sweater_arm_left') || null;
    const armRight = glb.parts.sweater_arm_right || glb.root.getObjectByName('sweater_arm_right') || null;
    const isSweater = outfit === 'sweater';
    if (suitNode) suitNode.visible = !isSweater;
    if (sweaterNode) sweaterNode.visible = isSweater;
    if (armLeft) armLeft.visible = isSweater;
    if (armRight) armRight.visible = isSweater;
    shell.userData.headGroup = headNode || null;
    shell.userData.suitNode = suitNode || null;
    shell.userData.sweaterNode = sweaterNode || null;
    shell.userData.armLeft = armLeft;
    shell.userData.armRight = armRight;
    shell.add(createContactShadow(THREE, 0.44, 0.44, 0.28));
    return shell;
  }

  // Safe fallback when .glb models are not preloaded (e.g., headless Node unit tests)
  const fallback = createArchivalFigure(THREE, {
    id: 'figure.hinton.fallback',
    era,
    height: 1.76,
    skinIndex,
    hairIndex: 3,
    clothesRole: outfit === 'sweater' ? 'fabric.casual' : 'fabric.suit',
    glasses: true,
    expression: 'attentive',
    posture: 'stand',
    hairStyle: 'swept',
    nameTag: 'G. Hinton'
  });
  shell.add(fallback);
  shell.userData.headGroup = fallback.userData.headGroup;
  return shell;
}

/**
 * Act II brushed-aluminum synthetic acoustic comparator desktop unit (~0.32m W x 0.085m H x 0.17m D).
 */
export function buildAcousticTesterUnit(THREE, era = 'C') {
  const shell = createSemanticShell(THREE, 's1.empty_slot', { era });
  const alumMat = createRoleMaterial(THREE, 'metal.brushed.machined', era);
  const cheekMat = createRoleMaterial(THREE, 'plastic.matte_black.phone_body', era);
  const bezelMat = createRoleMaterial(THREE, 'plastic.matte_black.phone_handset', era, { noProcedural: true });
  const steelMat = createRoleMaterial(THREE, 'metal.painted_steel', era, { noProcedural: true });
  const chromeMat = createRoleMaterial(THREE, 'metal.chrome', era);
  const brassMat = createRoleMaterial(THREE, 'metal.brass', era);
  const rubberMat = createRoleMaterial(THREE, 'rubber.black', era, { noProcedural: true });

  // Grounded rubber feet (chassis footprint: 0.422m W x 0.240m D)
  for (const fx of [-0.175, 0.175]) {
    for (const fz of [-0.095, 0.095]) {
      const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.013, 0.004, 12), rubberMat);
      foot.position.set(fx, 0.002, fz);
      shell.add(foot);
    }
  }

  // Substantial precision-machined brushed-aluminum sloped benchtop housing (0.400m W between cheeks, 0.240m D, 0.030m..0.114m H)
  const slopeRise = 0.084;
  const bodyDepth = 0.240;
  const slopeAngle = Math.atan2(slopeRise, bodyDepth);
  const slopeY = z => 0.072 - z * (slopeRise / bodyDepth);

  const wedgeShape = new THREE.Shape();
  wedgeShape.moveTo(-0.120, 0.003);
  wedgeShape.lineTo(0.120, 0.003);
  wedgeShape.lineTo(0.120, 0.030);
  wedgeShape.lineTo(-0.120, 0.114);
  wedgeShape.closePath();
  const wedgeGeo = new THREE.ExtrudeGeometry(wedgeShape, {
    depth: 0.400,
    bevelEnabled: true,
    bevelThickness: 0.003,
    bevelSize: 0.003,
    bevelSegments: 2
  });
  wedgeGeo.rotateY(-Math.PI / 2);
  wedgeGeo.translate(0.200, 0, 0);
  const housing = new THREE.Mesh(wedgeGeo, alumMat);
  housing.castShadow = true;
  housing.receiveShadow = true;
  shell.add(housing);

  // Dark anodized side cheeks flanking the brushed-aluminum body (total width ~0.424m)
  const cheekShape = new THREE.Shape();
  cheekShape.moveTo(-0.122, 0.002);
  cheekShape.lineTo(0.122, 0.002);
  cheekShape.lineTo(0.122, 0.033);
  cheekShape.lineTo(-0.122, 0.118);
  cheekShape.closePath();
  const cheekGeo = new THREE.ExtrudeGeometry(cheekShape, {
    depth: 0.011,
    bevelEnabled: true,
    bevelThickness: 0.0015,
    bevelSize: 0.0015,
    bevelSegments: 2
  });
  cheekGeo.rotateY(-Math.PI / 2);
  for (const sx of [-0.201, 0.212]) {
    const cheek = new THREE.Mesh(cheekGeo, cheekMat);
    cheek.position.x = sx;
    cheek.castShadow = true;
    cheek.receiveShadow = true;
    shell.add(cheek);
  }

  // Corner machine screws seated on sloped top deck
  for (const sx of [-0.188, 0.188]) {
    for (const sz of [-0.104, 0.104]) {
      const screw = new THREE.Mesh(new THREE.CylinderGeometry(0.0042, 0.0042, 0.0025, 10), chromeMat);
      screw.position.set(sx, slopeY(sz) + 0.0022, sz);
      screw.rotation.x = slopeAngle;
      shell.add(screw);
    }
  }

  // Sloped console deck group (local Y points straight out of the 19.3° instrument face)
  const deckGroup = new THREE.Group();
  deckGroup.position.set(0, 0.072, 0);
  deckGroup.rotation.x = slopeAngle;
  shell.add(deckGroup);

  // LEFT 70%: Recessed bezel + HUGE 1024x636 high-DPI live neural analyzer display
  const displayBezel = new THREE.Mesh(new THREE.BoxGeometry(0.286, 0.008, 0.184), bezelMat);
  displayBezel.position.set(-0.052, 0.002, 0.002);
  deckGroup.add(displayBezel);

  const CANVAS_W = 1024;
  const CANVAS_H = 636;
  const PLOT_RECT = { x: 64, y: 94, w: 438, h: 408 };
  const PLOT_DOMAIN = { min: -0.25, max: 1.35 };

  let canvas = null;
  let ctx = null;
  let screenTex = null;
  if (typeof document !== 'undefined') {
    canvas = document.createElement('canvas');
    canvas.width = CANVAS_W;
    canvas.height = CANVAS_H;
    ctx = canvas.getContext('2d');
    screenTex = new THREE.CanvasTexture(canvas);
    screenTex.anisotropy = 16;
    screenTex.minFilter = THREE.LinearMipmapLinearFilter;
    screenTex.magFilter = THREE.LinearFilter;
    if ('colorSpace' in screenTex && THREE.SRGBColorSpace) {
      screenTex.colorSpace = THREE.SRGBColorSpace;
    }
  }

  const screenMat = createRoleMaterial(THREE, 'screen.lcd', era, {
    map: screenTex || undefined,
    emissiveIntensity: screenTex ? 0.56 : 0.08
  });
  if (screenTex) {
    screenMat.map = screenTex;
    screenMat.emissiveMap = screenTex;
    screenMat.emissive = new THREE.Color('#E8F3EE');
    screenMat.emissiveIntensity = 0.56;
  }
  const screenPlane = new THREE.Mesh(new THREE.PlaneGeometry(0.274, 0.170), screenMat);
  screenPlane.position.set(-0.052, 0.0068, 0.002);
  screenPlane.rotation.x = -Math.PI / 2;
  deckGroup.add(screenPlane);

  // RIGHT 30%: Unified machined physical control deck (3 LEDs + 2 draggable linear faders + 2 tactile 3D buttons!)
  const ctrlPlate = new THREE.Mesh(new THREE.BoxGeometry(0.098, 0.004, 0.184), steelMat);
  ctrlPlate.position.set(0.145, 0.0025, 0.002);
  deckGroup.add(ctrlPlate);

  // Crisp silkscreen faceplate labels (pure hardware nomenclature, zero click instructions per VB-31!)
  let deckTex = null;
  if (typeof document !== 'undefined') {
    const dc = document.createElement('canvas');
    dc.width = 320;
    dc.height = 600;
    const dctx = dc.getContext('2d');
    dctx.fillStyle = '#20262B';
    dctx.fillRect(0, 0, 320, 600);
    dctx.strokeStyle = '#3C4952';
    dctx.lineWidth = 4;
    dctx.strokeRect(4, 4, 312, 592);

    // Top LED labels
    dctx.fillStyle = '#B8C7CC';
    dctx.font = '700 18px "Noto Sans SC", system-ui, sans-serif';
    dctx.textAlign = 'center';
    dctx.fillText('安静', 60, 74);
    dctx.fillText('含噪', 160, 74);
    dctx.fillText('自训', 260, 74);

    // Subtle dividers
    dctx.strokeStyle = '#334048';
    dctx.lineWidth = 2;
    dctx.beginPath();
    dctx.moveTo(16, 88);
    dctx.lineTo(304, 88);
    dctx.moveTo(16, 368);
    dctx.lineTo(304, 368);
    dctx.stroke();

    // Fader column titles (raised cleanly above top fader travel so 100% cap never overlaps text!)
    dctx.fillStyle = '#EED096';
    dctx.font = '700 20px "Noto Sans SC", system-ui, sans-serif';
    dctx.fillText('环境噪声', 88, 112);
    dctx.fillText('口音频移', 236, 112);

    // Tick marks along left (Noise 100 -> 0) and right (Drift + -> 0 -> -) fader channels
    const fTop = 178;
    const fBot = 348;
    const fMid = (fTop + fBot) * 0.5;
    dctx.strokeStyle = '#6D818C';
    dctx.fillStyle = '#B6C6CC';
    dctx.font = '600 16px "Consolas", monospace';
    for (let i = 0; i <= 4; i++) {
      const ty = fTop + (i / 4) * (fBot - fTop);
      const major = i === 0 || i === 2 || i === 4;
      dctx.lineWidth = major ? 2.4 : 1.4;
      dctx.beginPath();
      dctx.moveTo(46, ty);
      dctx.lineTo(major ? 64 : 58, ty);
      dctx.moveTo(major ? 112 : 118, ty);
      dctx.lineTo(130, ty);
      dctx.moveTo(194, ty);
      dctx.lineTo(major ? 212 : 206, ty);
      dctx.moveTo(major ? 260 : 266, ty);
      dctx.lineTo(278, ty);
      dctx.stroke();
    }
    // Center detent gold accent on drift fader
    dctx.strokeStyle = '#D7B472';
    dctx.lineWidth = 3;
    dctx.beginPath();
    dctx.moveTo(190, fMid);
    dctx.lineTo(214, fMid);
    dctx.moveTo(258, fMid);
    dctx.lineTo(282, fMid);
    dctx.stroke();

    dctx.textAlign = 'right';
    dctx.fillText('100', 42, fTop + 5);
    dctx.fillText('50', 42, fMid + 5);
    dctx.fillText('0', 42, fBot + 5);
    dctx.textAlign = 'left';
    dctx.fillText('+', 282, fTop + 6);
    dctx.fillStyle = '#EED096';
    dctx.fillText('0', 282, fMid + 5);
    dctx.fillStyle = '#B6C6CC';
    dctx.fillText('-', 282, fBot + 6);

    // Bottom section header
    dctx.fillStyle = '#9FB2BA';
    dctx.font = '700 16px "Noto Sans SC", system-ui, sans-serif';
    dctx.textAlign = 'center';
    dctx.fillText('测试与训练控制', 160, 392);

    deckTex = new THREE.CanvasTexture(dc);
    deckTex.anisotropy = 8;
    if ('colorSpace' in deckTex && THREE.SRGBColorSpace) deckTex.colorSpace = THREE.SRGBColorSpace;
  }
  const deckSilk = new THREE.Mesh(
    new THREE.PlaneGeometry(0.094, 0.178),
    createRoleMaterial(THREE, 'paper.card.matte', era, { map: deckTex || undefined, noProcedural: true })
  );
  deckSilk.position.set(0.145, 0.0049, 0.002);
  deckSilk.rotation.x = -Math.PI / 2;
  deckGroup.add(deckSilk);

  // Top 3 status LEDs (Clean / Noisy / Retrain Active)
  const ledCleanMat = createRoleMaterial(THREE, 'light.indicator', era, { paletteIndex: 2, emissiveIntensity: 0.04 }).clone();
  const ledNoisyMat = createRoleMaterial(THREE, 'light.indicator', era, { paletteIndex: 1, emissiveIntensity: 0.04 }).clone();
  const ledRetrainMat = createRoleMaterial(THREE, 'light.indicator', era, { paletteIndex: 0, emissiveIntensity: 0.04 }).clone();
  const ledClean = new THREE.Mesh(new THREE.SphereGeometry(0.0048, 12, 10), ledCleanMat);
  const ledNoisy = new THREE.Mesh(new THREE.SphereGeometry(0.0048, 12, 10), ledNoisyMat);
  const ledRetrain = new THREE.Mesh(new THREE.SphereGeometry(0.0048, 12, 10), ledRetrainMat);
  const ledXPositions = [0.115, 0.145, 0.175];
  [ledClean, ledNoisy, ledRetrain].forEach((led, idx) => {
    const lx = ledXPositions[idx];
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.0068, 0.0074, 0.004, 14), bezelMat);
    collar.position.set(lx, 0.0055, -0.075);
    deckGroup.add(collar);
    led.position.set(lx, 0.0072, -0.075);
    deckGroup.add(led);
  });

  // Two real 3D slotted linear faders (FADER_Z_TOP = -0.034, FADER_Z_BOT = +0.017 -> 51mm travel, leaving clean room for 3 dedicated buttons!)
  const FADER_Z_TOP = -0.034;
  const FADER_Z_BOT = 0.017;
  const FADER_Z_MID = (FADER_Z_TOP + FADER_Z_BOT) * 0.5;
  const hitMat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.0, depthWrite: false });

  function buildLinearFader(xPos, initialZ) {
    const faderGroup = new THREE.Group();
    faderGroup.position.set(xPos, 0.005, 0);

    const slot = new THREE.Mesh(new THREE.BoxGeometry(0.0065, 0.0025, 0.060), bezelMat);
    slot.position.set(0, 0.0005, FADER_Z_MID);
    faderGroup.add(slot);

    const railEdge = new THREE.Mesh(new THREE.BoxGeometry(0.011, 0.0014, 0.064), chromeMat);
    railEdge.position.set(0, 0.0001, FADER_Z_MID);
    faderGroup.add(railEdge);

    // Invisible generous collider covering entire fader channel for effortless clicking & dragging
    const collider = new THREE.Mesh(new THREE.BoxGeometry(0.040, 0.026, 0.072), hitMat);
    collider.position.set(0, 0.011, FADER_Z_MID);
    faderGroup.add(collider);

    // Machined 3D fader slider cap with finger contour & brass center indicator line
    const cap = new THREE.Group();
    cap.position.set(0, 0.002, initialZ);
    const stem = new THREE.Mesh(new THREE.BoxGeometry(0.0045, 0.006, 0.006), steelMat);
    stem.position.y = 0.003;
    const capBase = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.010, 0.014), alumMat);
    capBase.position.y = 0.010;
    capBase.castShadow = true;
    const capRidgeTop = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.0035, 0.0038), alumMat);
    capRidgeTop.position.set(0, 0.016, -0.0048);
    const capRidgeBot = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.0035, 0.0038), alumMat);
    capRidgeBot.position.set(0, 0.016, 0.0048);
    const capSaddle = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.002, 0.0056), bezelMat);
    capSaddle.position.set(0, 0.0152, 0);
    const capLine = new THREE.Mesh(new THREE.BoxGeometry(0.021, 0.0022, 0.0020), brassMat);
    capLine.position.set(0, 0.0166, 0);
    cap.add(stem, capBase, capRidgeTop, capRidgeBot, capSaddle, capLine);
    faderGroup.add(cap);

    faderGroup.userData.cap = cap;
    deckGroup.add(faderGroup);
    return faderGroup;
  }

  const noiseFader = buildLinearFader(0.123, FADER_Z_BOT);
  const driftFader = buildLinearFader(0.168, FADER_Z_MID);

  // Three dedicated, zero-ambiguity 3D physical buttons built onto the same control deck:
  // Row 1 (momentary): [新样本] (resample test batch) | [当前训练] (train live on current slider regime)
  // Row 2 (latching A/B toggle): [模型对照] (switch cleanly between 3h quiet lab model <-> trained custom model)
  function buildDeckButton(xPos, zPos, labelText, { width = 0.038, depth = 0.024, style = 'ivory', isToggle = false } = {}) {
    const btnGroup = new THREE.Group();
    btnGroup.position.set(xPos, 0.005, zPos);

    const collar = new THREE.Mesh(new THREE.BoxGeometry(width, 0.006, depth), bezelMat);
    collar.position.y = 0.003;
    btnGroup.add(collar);

    const texW = width > 0.06 ? 320 : 180;
    const bgHex = style === 'train' ? '#D6B97A' : style === 'toggle' ? '#263430' : '#DDD6C7';
    const fgHex = style === 'toggle' ? '#F2EFE6' : '#161310';
    const topTex = createWorldTextTexture(THREE, [labelText], {
      typeRole: 'type.modern_sans',
      era,
      width: texW,
      height: 100,
      bg: bgHex,
      fg: fgHex,
      fontSize: width > 0.06 ? 40 : 38,
      padding: 8,
      align: 'center',
      border: false
    });
    const sideMat = style === 'toggle' ? cheekMat : style === 'train' ? brassMat : alumMat;
    const topMat = createRoleMaterial(THREE, 'paper.card.matte', era, { map: topTex, noProcedural: true });
    const capW = width - 0.0055;
    const capD = depth - 0.0050;
    const cap = new THREE.Mesh(
      new THREE.BoxGeometry(capW, 0.011, capD),
      [sideMat, sideMat, topMat, sideMat, sideMat, sideMat]
    );
    cap.position.y = 0.0095;
    cap.castShadow = true;
    btnGroup.add(cap);

    let barMat = null;
    if (isToggle) {
      barMat = createRoleMaterial(THREE, 'light.indicator', era, { paletteIndex: 0, emissiveIntensity: 0.05 }).clone();
      barMat.color.set('#36443D');
      barMat.emissive.set('#36443D');
      const bar = new THREE.Mesh(new THREE.BoxGeometry(capW - 0.008, 0.0024, 0.0030), barMat);
      bar.position.set(0, 0.006, -(capD * 0.5 - 0.0028));
      cap.add(bar);
    }

    btnGroup.userData.cap = cap;
    btnGroup.userData.barMat = barMat;
    btnGroup.userData.baseCapY = 0.0095;
    deckGroup.add(btnGroup);
    return btnGroup;
  }

  const resampleBtn = buildDeckButton(0.123, 0.044, '新样本', { width: 0.039, depth: 0.025, style: 'ivory' });
  const trainBtn = buildDeckButton(0.168, 0.044, '当前训练', { width: 0.039, depth: 0.025, style: 'train' });
  const compareBtn = buildDeckButton(0.1455, 0.074, '模型对照 · A/B', { width: 0.084, depth: 0.024, style: 'toggle', isToggle: true });

  shell.add(createContactShadow(THREE, 0.46, 0.28, 0.48));

  function domainToCanvas(val, isY = false) {
    const u = (val - PLOT_DOMAIN.min) / (PLOT_DOMAIN.max - PLOT_DOMAIN.min);
    if (!isY) return PLOT_RECT.x + Math.max(0, Math.min(1, u)) * PLOT_RECT.w;
    return PLOT_RECT.y + (1 - Math.max(0, Math.min(1, u))) * PLOT_RECT.h;
  }

  function mapScreenUvToProbe(uv) {
    if (!uv) return null;
    const cx = uv.x * CANVAS_W;
    const cy = (1 - uv.y) * CANVAS_H;
    const pad = 10;
    if (
      cx < PLOT_RECT.x - pad ||
      cx > PLOT_RECT.x + PLOT_RECT.w + pad ||
      cy < PLOT_RECT.y - pad ||
      cy > PLOT_RECT.y + PLOT_RECT.h + pad
    ) {
      return null;
    }
    const nx = Math.max(0, Math.min(1, (cx - PLOT_RECT.x) / PLOT_RECT.w));
    const ny = Math.max(0, Math.min(1, 1 - (cy - PLOT_RECT.y) / PLOT_RECT.h));
    const span = PLOT_DOMAIN.max - PLOT_DOMAIN.min;
    return [PLOT_DOMAIN.min + nx * span, PLOT_DOMAIN.min + ny * span];
  }

  function drawLiveDisplay({
    mode = 'idle',
    noiseLevel = 0,
    driftLevel = 0,
    accPct = 100,
    cleanPct = 100,
    noisyPct = 60,
    points = null,
    decisionGrid = null,
    batchId = 1,
    trainWithNoise = false,
    retrainLabel = '',
    networkWeights = null,
    probeDetail = null,
    probeMeta = null
  } = {}) {
    if (!ctx || !screenTex) return;
    const w = CANVAS_W;
    const h = CANVAS_H;

    // Deep archival CRT oscilloscope phosphor slate backdrop
    ctx.fillStyle = '#0F161B';
    ctx.fillRect(0, 0, w, h);

    // Top instrument telemetry header (y: 0..56)
    ctx.fillStyle = '#19242C';
    ctx.fillRect(0, 0, w, 56);
    ctx.strokeStyle = '#2F434F';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 56);
    ctx.lineTo(w, 56);
    ctx.stroke();

    const nl = Math.max(0, Math.min(1, Number(noiseLevel) || 0));
    const dl = Math.max(-1, Math.min(1, Number(driftLevel) || 0));
    const waveColor = nl < 0.2 ? '#5CE08C' : nl < 0.65 ? '#F0B654' : '#FF735C';

    // Model status pill on top-left
    const badgeText = trainWithNoise ? (retrainLabel || '含噪重训模型') : '3h 安静训练';
    ctx.fillStyle = trainWithNoise ? 'rgba(238, 208, 150, 0.20)' : 'rgba(92, 224, 140, 0.16)';
    ctx.strokeStyle = trainWithNoise ? '#EED096' : '#5CE08C';
    ctx.lineWidth = 2;
    ctx.fillRect(16, 11, 206, 34);
    ctx.strokeRect(16, 11, 206, 34);
    ctx.fillStyle = trainWithNoise ? '#F5DEAE' : '#A9F2C2';
    ctx.font = '700 18px "Noto Sans SC", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(badgeText, 119, 34, 196);

    // Header center telemetry
    ctx.fillStyle = '#E8F0EC';
    ctx.font = '700 20px "Noto Sans SC", system-ui, sans-serif';
    ctx.textAlign = 'left';
    const driftSign = dl > 0.005 ? '+' : '';
    const titleStr = mode === 'idle'
      ? '2-3-1 声学神经推理分析仪（教学模拟）'
      : `噪声 ${Math.round(nl * 100)}%   ·   频移 ${driftSign}${Math.round(dl * 100)}%   ·   批次 #${batchId}`;
    ctx.fillText(titleStr, 236, 35);

    // Header right bold live accuracy badge
    const curPct = Math.max(0, Math.min(100, Number(accPct !== undefined ? accPct : (mode === 'clean' ? cleanPct : noisyPct)) || 0));
    ctx.fillStyle = mode === 'idle' ? '#95ADB7' : waveColor;
    ctx.font = '700 24px "Consolas", "Noto Sans SC", monospace';
    ctx.textAlign = 'right';
    ctx.fillText(mode === 'idle' ? 'STANDBY' : `LIVE 命中 ${curPct}%`, w - 18, 37);

    // =====================================================================
    // LEFT PANEL: HUGE 2D Live 2-3-1 Neural Decision-Boundary Heatmap & Scatter
    // =====================================================================
    ctx.fillStyle = '#121B21';
    ctx.fillRect(16, 66, 502, 488);
    ctx.strokeStyle = '#2E434F';
    ctx.lineWidth = 2;
    ctx.strokeRect(16, 66, 502, 488);

    ctx.fillStyle = '#DCEAE2';
    ctx.font = '700 18px "Noto Sans SC", system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('2D 声学特征空间与 2-3-1 实时决策边界', 28, 86);

    const { x: px, y: py, w: pw, h: ph } = PLOT_RECT;
    ctx.fillStyle = '#0A1014';
    ctx.fillRect(px, py, pw, ph);

    // Live 36x32 probability field heatmap + glowing gold P=0.5 decision boundary contour
    if (decisionGrid && Array.isArray(decisionGrid.cells) && decisionGrid.cols > 0 && decisionGrid.rows > 0) {
      const cellW = pw / decisionGrid.cols;
      const cellH = ph / decisionGrid.rows;
      for (let r = 0; r < decisionGrid.rows; r++) {
        for (let cIdx = 0; cIdx < decisionGrid.cols; cIdx++) {
          const pVal = decisionGrid.cells[r * decisionGrid.cols + cIdx];
          const distHalf = Math.abs(pVal - 0.5);
          if (distHalf < 0.042) {
            ctx.fillStyle = 'rgba(244, 214, 146, 0.82)'; // Crisp glowing gold neural boundary
          } else if (Math.abs(pVal - 0.25) < 0.020 || Math.abs(pVal - 0.75) < 0.020) {
            ctx.fillStyle = 'rgba(220, 232, 238, 0.14)'; // Subtle confidence iso-contours
          } else if (pVal >= 0.5) {
            ctx.fillStyle = `rgba(42, 134, 90, ${(0.14 + (pVal - 0.5) * 0.56).toFixed(2)})`;
          } else {
            ctx.fillStyle = `rgba(162, 58, 48, ${(0.14 + (0.5 - pVal) * 0.56).toFixed(2)})`;
          }
          ctx.fillRect(px + cIdx * cellW, py + ph - (r + 1) * cellH, Math.ceil(cellW + 0.6), Math.ceil(cellH + 0.6));
        }
      }
    }

    // Crisp oscilloscope graticule & numeric axis ticks (0.0, 0.4, 0.8, 1.2)
    ctx.strokeStyle = 'rgba(130, 168, 184, 0.20)';
    ctx.lineWidth = 1;
    ctx.fillStyle = '#9BB2BC';
    ctx.font = '600 14px "Consolas", monospace';
    for (const tick of [0.0, 0.4, 0.8, 1.2]) {
      const tx = domainToCanvas(tick, false);
      const ty = domainToCanvas(tick, true);
      ctx.beginPath();
      ctx.moveTo(tx, py);
      ctx.lineTo(tx, py + ph);
      ctx.moveTo(px, ty);
      ctx.lineTo(px + pw, ty);
      ctx.stroke();
      ctx.textAlign = 'center';
      ctx.fillText(tick.toFixed(1), tx, py + ph + 18);
      ctx.textAlign = 'right';
      ctx.fillText(tick.toFixed(1), px - 8, ty + 5);
    }

    // Axis titles
    ctx.fillStyle = '#C9D9DF';
    ctx.font = '700 15px "Noto Sans SC", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('低频段能量 E₁', px + pw * 0.5, py + ph + 40);
    ctx.save();
    ctx.translate(32, py + ph * 0.5);
    ctx.rotate(-Math.PI / 2);
    ctx.fillText('高频段能量 E₂', 0, 0);
    ctx.restore();

    ctx.strokeStyle = '#4A6776';
    ctx.lineWidth = 2;
    ctx.strokeRect(px, py, pw, ph);

    // Region watermarks (Class A vs Class B)
    ctx.fillStyle = 'rgba(255, 185, 175, 0.48)';
    ctx.font = '700 15px "Noto Sans SC", sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText('判为类 A (P < 0.5)', px + pw - 10, py + ph - 12);
    ctx.fillStyle = 'rgba(155, 244, 195, 0.52)';
    ctx.textAlign = 'left';
    ctx.fillText('判为类 B (P ≥ 0.5)', px + 10, py + 22);

    // Live scatter points: Class A = circle, Class B = diamond
    if (Array.isArray(points) && points.length > 0) {
      for (const pt of points) {
        const sx = domainToCanvas(pt.x[0], false);
        const sy = domainToCanvas(pt.x[1], true);
        const isB = pt.label === 1;
        const r = pt.hit ? 6.2 : 7.4;
        ctx.fillStyle = pt.hit ? '#6BF09C' : '#FF6C58';
        ctx.beginPath();
        if (isB) {
          ctx.moveTo(sx, sy - r * 1.15);
          ctx.lineTo(sx + r * 1.15, sy);
          ctx.lineTo(sx, sy + r * 1.15);
          ctx.lineTo(sx - r * 1.15, sy);
          ctx.closePath();
        } else {
          ctx.arc(sx, sy, r, 0, Math.PI * 2);
        }
        ctx.fill();
        ctx.strokeStyle = pt.hit ? '#12291E' : '#FFF6F0';
        ctx.lineWidth = pt.hit ? 1.5 : 2.2;
        ctx.stroke();
      }
    }

    // Active live probe crosshair (shows exact point currently flowing through the 2-3-1 network!)
    if (probeDetail && Array.isArray(probeDetail.x)) {
      const cx = domainToCanvas(probeDetail.x[0], false);
      const cy = domainToCanvas(probeDetail.x[1], true);
      ctx.save();
      ctx.setLineDash([5, 4]);
      ctx.strokeStyle = 'rgba(248, 224, 152, 0.65)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(cx, py);
      ctx.lineTo(cx, py + ph);
      ctx.moveTo(px, cy);
      ctx.lineTo(px + pw, cy);
      ctx.stroke();
      ctx.restore();

      ctx.strokeStyle = '#FFE49E';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(cx, cy, 12.5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#FFE49E';
      ctx.beginPath();
      ctx.arc(cx, cy, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // =====================================================================
    // RIGHT-TOP PANEL: LIVE 2-3-1 Neural Network Topology (Weights + Activations!)
    // =====================================================================
    const nx = 534;
    const ny = 66;
    const nw = 474;
    const nh = 286;
    ctx.fillStyle = '#121B21';
    ctx.fillRect(nx, ny, nw, nh);
    ctx.strokeStyle = '#2E434F';
    ctx.lineWidth = 2;
    ctx.strokeRect(nx, ny, nw, nh);

    const probeX = probeDetail?.x || [0.5, 0.5];
    const probeH = probeDetail?.h || [0, 0, 0];
    const probeP = typeof probeDetail?.p === 'number' ? probeDetail.p : 0.5;
    const wHidden = networkWeights?.hidden || [[0.23, -0.28, 0.02], [-0.31, 0.18, -0.04], [0.17, 0.33, 0.13]];
    const wOut = networkWeights?.out || [0.24, -0.26, 0.12, 0];

    ctx.fillStyle = '#DCEAE2';
    ctx.font = '700 18px "Noto Sans SC", system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('2-3-1 实时前向推理拓扑', nx + 14, ny + 26);

    ctx.fillStyle = '#F0D79A';
    ctx.font = '600 15px "Consolas", monospace';
    ctx.textAlign = 'right';
    ctx.fillText(`探针 (${probeX[0].toFixed(2)}, ${probeX[1].toFixed(2)})`, nx + nw - 14, ny + 26);

    const inNodes = [
      { x: nx + 64, y: ny + 108, lbl: 'E₁', val: probeX[0] },
      { x: nx + 64, y: ny + 206, lbl: 'E₂', val: probeX[1] }
    ];
    const hidNodes = [
      { x: nx + 226, y: ny + 78, lbl: 'H₁', val: probeH[0] },
      { x: nx + 226, y: ny + 156, lbl: 'H₂', val: probeH[1] },
      { x: nx + 226, y: ny + 234, lbl: 'H₃', val: probeH[2] }
    ];
    const outNode = { x: nx + 388, y: ny + 156, lbl: 'P(B)', val: probeP };

    // Draw Input -> Hidden real trained weighted synapses
    for (let j = 0; j < 3; j++) {
      for (let i = 0; i < 2; i++) {
        const weight = wHidden[j]?.[i] ?? 0;
        const mag = Math.min(1, Math.abs(weight) / 2.6);
        ctx.strokeStyle = weight >= 0
          ? `rgba(92, 224, 140, ${(0.28 + mag * 0.65).toFixed(2)})`
          : `rgba(255, 114, 96, ${(0.28 + mag * 0.65).toFixed(2)})`;
        ctx.lineWidth = 1.4 + mag * 4.4;
        ctx.beginPath();
        ctx.moveTo(inNodes[i].x + 24, inNodes[i].y);
        ctx.lineTo(hidNodes[j].x - 24, hidNodes[j].y);
        ctx.stroke();
      }
    }

    // Draw Hidden -> Output real trained weighted synapses
    for (let j = 0; j < 3; j++) {
      const weight = wOut[j] ?? 0;
      const mag = Math.min(1, Math.abs(weight) / 3.2);
      ctx.strokeStyle = weight >= 0
        ? `rgba(92, 224, 140, ${(0.32 + mag * 0.65).toFixed(2)})`
        : `rgba(255, 114, 96, ${(0.32 + mag * 0.65).toFixed(2)})`;
      ctx.lineWidth = 1.6 + mag * 4.8;
      ctx.beginPath();
      ctx.moveTo(hidNodes[j].x + 24, hidNodes[j].y);
      ctx.lineTo(outNode.x - 30, outNode.y);
      ctx.stroke();
    }

    // Draw Input Nodes
    for (const nd of inNodes) {
      ctx.fillStyle = '#1B2D38';
      ctx.strokeStyle = '#7FB6CE';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(nd.x, nd.y, 24, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#A8D4E6';
      ctx.font = '700 13px "Consolas", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(nd.lbl, nd.x, nd.y - 4);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '700 14px "Consolas", monospace';
      ctx.fillText(nd.val.toFixed(2), nd.x, nd.y + 13);
    }

    // Draw Hidden tanh Nodes glowing by live activation!
    for (const nd of hidNodes) {
      const a = Math.max(-1, Math.min(1, nd.val));
      const intensity = Math.abs(a);
      ctx.fillStyle = a >= 0
        ? `rgba(48, 140, 96, ${(0.22 + intensity * 0.66).toFixed(2)})`
        : `rgba(176, 72, 58, ${(0.22 + intensity * 0.66).toFixed(2)})`;
      ctx.strokeStyle = a >= 0 ? '#7CE6A2' : '#FF8A75';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(nd.x, nd.y, 24, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#DCECE4';
      ctx.font = '700 12px "Consolas", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(nd.lbl, nd.x, nd.y - 5);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '700 13px "Consolas", monospace';
      ctx.fillText(`${a >= 0 ? '+' : ''}${a.toFixed(2)}`, nd.x, nd.y + 12);
    }

    // Draw Output Sigmoid Node + circular probability arc
    const outCol = probeP >= 0.5 ? '#5CE08C' : '#FF735C';
    ctx.fillStyle = '#152229';
    ctx.strokeStyle = '#384F5B';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(outNode.x, outNode.y, 31, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = outCol;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(outNode.x, outNode.y, 31, -Math.PI / 2, -Math.PI / 2 + probeP * Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#B7CED8';
    ctx.font = '700 12px "Consolas", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('σ 输出', outNode.x, outNode.y - 8);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 19px "Consolas", monospace';
    ctx.fillText(`${Math.round(probeP * 100)}%`, outNode.x, outNode.y + 14);

    // Layer footers & verdict pill
    ctx.fillStyle = '#8FA7B2';
    ctx.font = '600 13px "Noto Sans SC", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('输入 (2)', inNodes[0].x, ny + nh - 12);
    ctx.fillText('隐层 tanh (3)', hidNodes[0].x, ny + nh - 12);
    const verdict = probeMeta?.isCustom
      ? (probeP >= 0.5 ? '自由探针 → 判类 B' : '自由探针 → 判类 A')
      : probeMeta
        ? (probeMeta.hit ? '样本判定：命中 ✓' : '样本判定：误判 ✕')
        : (probeP >= 0.5 ? '判为类 B' : '判为类 A');
    ctx.fillStyle = probeMeta && !probeMeta.isCustom ? (probeMeta.hit ? '#7CE6A2' : '#FF826E') : '#F2DA9C';
    ctx.font = '700 14px "Noto Sans SC", sans-serif';
    ctx.fillText(verdict, outNode.x, ny + nh - 12);

    // =====================================================================
    // RIGHT-BOTTOM PANEL: Live Acoustic Waveform (Noise + Drift) & Accuracy Bars
    // =====================================================================
    const wxBox = 534;
    const wyBox = 366;
    const wwBox = 474;
    const whBox = 188;
    ctx.fillStyle = '#121B21';
    ctx.fillRect(wxBox, wyBox, wwBox, whBox);
    ctx.strokeStyle = '#2E434F';
    ctx.lineWidth = 2;
    ctx.strokeRect(wxBox, wyBox, wwBox, whBox);

    const wx = wxBox + 14;
    const wy = wyBox + 28;
    const ww = wwBox - 28;
    const wh = 72;
    ctx.fillStyle = '#A8BEC7';
    ctx.font = '700 14px "Noto Sans SC", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('实时声学波形（噪声 + 频移）', wx, wyBox + 20);

    ctx.fillStyle = '#0A1014';
    ctx.fillRect(wx, wy, ww, wh);
    ctx.strokeStyle = '#2D414C';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(wx, wy, ww, wh);

    const midY = wy + wh * 0.5;
    ctx.strokeStyle = '#23353F';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(wx, midY);
    ctx.lineTo(wx + ww, midY);
    ctx.stroke();

    // Live acoustic waveform reflecting BOTH noise jitter AND formant pitch drift!
    const freqScale = 1 + dl * 0.55;
    ctx.strokeStyle = mode === 'idle' ? '#7E949E' : waveColor;
    ctx.lineWidth = 3.0;
    ctx.beginPath();
    const segs = 220;
    for (let i = 0; i <= segs; i++) {
      const t = i / segs;
      const env = Math.sin(t * Math.PI);
      const cleanWave = -Math.sin(t * Math.PI * 10 * freqScale) * 21 * env;
      const jag = (Math.sin(t * Math.PI * 48) * 15 + Math.cos(t * Math.PI * 87) * 10) * nl;
      const yVal = mode === 'idle'
        ? midY + Math.sin(t * Math.PI * 8) * 5 * env
        : midY + cleanWave * (1 - nl * 0.42) + jag * (0.65 + 0.35 * Math.sin(t * Math.PI * 3)) - dl * 5 * env;
      const xVal = wx + 8 + t * (ww - 16);
      if (i === 0) ctx.moveTo(xVal, yVal);
      else ctx.lineTo(xVal, yVal);
    }
    ctx.stroke();

    // Dual horizontal accuracy meters below waveform
    const cPct = Math.max(0, Math.min(100, Number(cleanPct) || 0));
    const barX = wx + 152;
    const barW = ww - 154;
    const rows = [
      { label: `安静基准 ${cPct}%`, pct: cPct, col: '#5CE08C', y: wyBox + 114 },
      { label: `实测命中 ${curPct}%`, pct: curPct, col: waveColor, y: wyBox + 148 }
    ];
    for (const row of rows) {
      ctx.fillStyle = '#E6F0EC';
      ctx.font = '700 18px "Noto Sans SC", system-ui, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(row.label, wx, row.y + 18);
      ctx.fillStyle = '#1B272E';
      ctx.fillRect(barX, row.y + 2, barW, 20);
      ctx.fillStyle = row.col;
      ctx.fillRect(barX, row.y + 2, (barW * row.pct) / 100, 20);
      ctx.strokeStyle = '#384D59';
      ctx.lineWidth = 1.4;
      ctx.strokeRect(barX, row.y + 2, barW, 20);
    }

    // Bottom pure instrument legend bar (y: 566..622, 100% VB-31 compliant)
    ctx.fillStyle = '#152026';
    ctx.fillRect(16, 566, w - 32, 54);
    ctx.strokeStyle = '#2B3E49';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(16, 566, w - 32, 54);

    ctx.fillStyle = '#C6D8DF';
    ctx.font = '600 17px "Noto Sans SC", system-ui, sans-serif';
    ctx.textAlign = 'center';
    const drop = Math.max(0, cPct - curPct);
    const dropText = drop > 0 ? `较安静基准落差 -${drop}%` : '与安静基准持平';
    ctx.fillText(
      `● 音素类A   ◆ 音素类B   │   绿=命中   红圈=误判   金线=决策边界 (P=0.5)   │   连线粗细=真实权重   │   ${dropText}`,
      w * 0.5,
      600,
      w - 56
    );

    screenTex.needsUpdate = true;
  }

  shell.userData.deckGroup = deckGroup;
  shell.userData.screenPlane = screenPlane;
  shell.userData.noiseFader = noiseFader;
  shell.userData.driftFader = driftFader;
  shell.userData.resampleBtn = resampleBtn;
  shell.userData.trainBtn = trainBtn;
  shell.userData.compareBtn = compareBtn;
  shell.userData.faderBounds = { zTop: FADER_Z_TOP, zBot: FADER_Z_BOT };
  shell.userData.plotDomain = PLOT_DOMAIN;
  shell.userData.mapScreenUvToProbe = mapScreenUvToProbe;
  shell.userData.ledClean = ledClean;
  shell.userData.ledNoisy = ledNoisy;
  shell.userData.ledRetrain = ledRetrain;
  shell.userData.screenMat = screenMat;
  shell.userData.handAnchorLocal = new THREE.Vector3(0.123, 0.08, 0.02);

  shell.userData.setFaderPositions = (noiseLevel = 0, driftLevel = 0) => {
    const nl = Math.max(0, Math.min(1, Number(noiseLevel) || 0));
    const dl = Math.max(-1, Math.min(1, Number(driftLevel) || 0));
    noiseFader.userData.cap.position.z = FADER_Z_BOT + nl * (FADER_Z_TOP - FADER_Z_BOT);
    const driftU = (dl + 1) * 0.5;
    driftFader.userData.cap.position.z = FADER_Z_BOT + driftU * (FADER_Z_TOP - FADER_Z_BOT);
  };

  shell.userData.setButtonStates = ({ compareCustom = false, hasCustom = false, resamplePulse = 0, trainPulse = 0 } = {}) => {
    const rBase = resampleBtn.userData.baseCapY;
    resampleBtn.userData.cap.position.y = rBase - Math.sin(Math.max(0, Math.min(1, resamplePulse)) * Math.PI) * 0.0042;
    const tBase = trainBtn.userData.baseCapY;
    trainBtn.userData.cap.position.y = tBase - Math.sin(Math.max(0, Math.min(1, trainPulse)) * Math.PI) * 0.0042;
    const cBase = compareBtn.userData.baseCapY;
    compareBtn.userData.cap.position.y = compareCustom ? cBase - 0.0032 : cBase;
    if (compareBtn.userData.barMat) {
      const hex = compareCustom ? '#F0C76B' : hasCustom ? '#5D7066' : '#36443D';
      compareBtn.userData.barMat.color.set(hex);
      compareBtn.userData.barMat.emissive.set(hex);
      compareBtn.userData.barMat.emissiveIntensity = compareCustom ? 1.55 : hasCustom ? 0.35 : 0.05;
    }
    ledRetrain.material.color.set(compareCustom ? '#E8B25D' : '#342E22');
    ledRetrain.material.emissive.set(compareCustom ? '#E8B25D' : '#342E22');
    ledRetrain.material.emissiveIntensity = compareCustom ? 1.45 : 0.04;
  };

  shell.userData.setAcousticLive = ({
    noiseLevel = 0,
    driftLevel = 0,
    accPct = 100,
    cleanPct = 100,
    points = null,
    decisionGrid = null,
    batchId = 1,
    trainWithNoise = false,
    hasCustomModel = false,
    retrainLabel = '',
    networkWeights = null,
    probeDetail = null,
    probeMeta = null
  } = {}) => {
    const mode = (noiseLevel <= 0.01 && Math.abs(driftLevel) <= 0.01) ? 'clean' : 'noisy';
    drawLiveDisplay({
      mode,
      noiseLevel,
      driftLevel,
      accPct,
      cleanPct,
      noisyPct: accPct,
      points,
      decisionGrid,
      batchId,
      trainWithNoise,
      retrainLabel,
      networkWeights,
      probeDetail,
      probeMeta
    });
    const isClean = mode === 'clean';
    ledClean.material.color.set(isClean ? '#4E8C57' : '#223328');
    ledClean.material.emissive.set(isClean ? '#4E8C57' : '#223328');
    ledClean.material.emissiveIntensity = isClean ? 1.35 : 0.04;
    const warnHex = noiseLevel < 0.65 ? '#E8B25D' : '#E0523C';
    ledNoisy.material.color.set(isClean ? '#3A2521' : warnHex);
    ledNoisy.material.emissive.set(isClean ? '#3A2521' : warnHex);
    ledNoisy.material.emissiveIntensity = isClean ? 0.04 : 1.45;
    shell.userData.setFaderPositions(noiseLevel, driftLevel);
    shell.userData.setButtonStates({ compareCustom: trainWithNoise, hasCustom: hasCustomModel, resamplePulse: 0, trainPulse: 0 });
  };

  shell.userData.setAcousticMode = (mode = 'idle', cleanPct = 100, noisyPct = 60, extra = {}) => {
    if (mode === 'idle') {
      drawLiveDisplay({ mode: 'idle', cleanPct, noisyPct, ...extra });
      ledClean.material.color.set('#223328');
      ledClean.material.emissive.set('#223328');
      ledClean.material.emissiveIntensity = 0.04;
      ledNoisy.material.color.set('#3A2521');
      ledNoisy.material.emissive.set('#3A2521');
      ledNoisy.material.emissiveIntensity = 0.04;
      shell.userData.setFaderPositions(0, 0);
      shell.userData.setButtonStates({ compareCustom: false, hasCustom: false, resamplePulse: 0, trainPulse: 0 });
      return;
    }
    shell.userData.setAcousticLive({
      noiseLevel: mode === 'clean' ? 0 : 1,
      accPct: mode === 'clean' ? cleanPct : noisyPct,
      cleanPct,
      ...extra
    });
  };

  shell.userData.setAcousticMode('idle', 100, 60);
  return shell;
}

/**
 * Grounded 2010 discrete GPU card resting on an anti-static tray with dual-fan shroud, PCIe brass edge & silkscreen label.
 */
export function buildGpuCardSample(THREE, era = 'D') {
  const shell = createSemanticShell(THREE, 's2.year_card_2010', { era });
  const trayMat = createRoleMaterial(THREE, 'metal.painted_steel', era, { noProcedural: true });
  const pcbMat = createRoleMaterial(THREE, 'plastic.matte_black.phone_handset', era, { noProcedural: true });
  const fanBladeMat = createRoleMaterial(THREE, 'plastic.matte_black.phone_body', era, { noProcedural: true });
  const shroudMat = createRoleMaterial(THREE, 'metal.brushed.machined', era);
  const chromeMat = createRoleMaterial(THREE, 'metal.chrome', era);
  const brassMat = createRoleMaterial(THREE, 'metal.brass', era);

  const tray = new THREE.Mesh(new THREE.BoxGeometry(0.27, 0.007, 0.145), trayMat);
  tray.position.set(0, 0.0035, 0);
  tray.castShadow = true;
  tray.receiveShadow = true;
  shell.add(tray);

  const cardGroup = new THREE.Group();
  cardGroup.position.set(0, 0.011, 0);
  cardGroup.rotation.x = 0.06;

  const pcb = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.004, 0.112), pcbMat);
  pcb.castShadow = true;
  cardGroup.add(pcb);

  const shroud = new THREE.Mesh(new THREE.BoxGeometry(0.195, 0.014, 0.094), shroudMat);
  shroud.position.set(0.012, 0.009, -0.002);
  shroud.castShadow = true;
  cardGroup.add(shroud);

  // Two recessed fan wells, outer shroud rings & dual 5-blade hubs (InstancedMesh keeps draw calls ultra-low!)
  const dummy = new THREE.Object3D();
  const fanWellInst = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.027, 0.027, 0.003, 20), pcbMat, 2);
  const fanRingInst = new THREE.InstancedMesh(new THREE.TorusGeometry(0.028, 0.004, 8, 22), shroudMat, 2);
  const fanBladeInst = new THREE.InstancedMesh(new THREE.BoxGeometry(0.007, 0.0022, 0.022), fanBladeMat, 10);
  let bladeIdx = 0;
  [-0.036, 0.050].forEach((fx, i) => {
    dummy.position.set(fx, 0.0165, -0.014);
    dummy.rotation.set(0, 0, 0);
    dummy.updateMatrix();
    fanWellInst.setMatrixAt(i, dummy.matrix);

    dummy.position.set(fx, 0.0175, -0.014);
    dummy.rotation.set(-Math.PI / 2, 0, 0);
    dummy.updateMatrix();
    fanRingInst.setMatrixAt(i, dummy.matrix);

    for (let b = 0; b < 5; b++) {
      const angle = (b / 5) * Math.PI * 2 + i * 0.3;
      dummy.position.set(fx + Math.sin(angle) * 0.013, 0.0182, -0.014 + Math.cos(angle) * 0.013);
      dummy.rotation.set(0, angle, 0.18);
      dummy.updateMatrix();
      fanBladeInst.setMatrixAt(bladeIdx++, dummy.matrix);
    }
  });
  fanWellInst.instanceMatrix.needsUpdate = true;
  fanRingInst.instanceMatrix.needsUpdate = true;
  fanBladeInst.instanceMatrix.needsUpdate = true;
  cardGroup.add(fanWellInst, fanRingInst, fanBladeInst);

  const pcie = new THREE.Mesh(new THREE.BoxGeometry(0.094, 0.003, 0.014), brassMat);
  pcie.position.set(-0.02, -0.0005, 0.060);
  cardGroup.add(pcie);

  const ioBracket = new THREE.Mesh(new THREE.BoxGeometry(0.006, 0.022, 0.122), chromeMat);
  ioBracket.position.set(-0.122, 0.004, 0);
  ioBracket.castShadow = true;
  cardGroup.add(ioBracket);

  const labelTex = configureCanvasTexture(THREE, createWorldTextTexture(THREE, ['DEDICATED GPU · 2010'], {
    typeRole: 'type.modern_sans', era, width: 320, height: 60, bg: '#202428', fg: '#ECEAE2', fontSize: 22, padding: 6, align: 'center', border: false
  }));
  const silkscreen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.164, 0.024),
    createRoleMaterial(THREE, 'plastic.matte_black.phone_body', era, { map: labelTex })
  );
  silkscreen.position.set(0.012, 0.0168, 0.030);
  silkscreen.rotation.x = -Math.PI / 2;
  cardGroup.add(silkscreen);

  shell.add(cardGroup);
  shell.add(createContactShadow(THREE, 0.30, 0.18, 0.44));
  shell.userData.cardGroup = cardGroup;
  shell.userData.handAnchorLocal = new THREE.Vector3(0, 0.024, 0);
  return shell;
}

/**
 * 2010 Microsoft Bldg 99 visitor ID badge on a metallic clip with a folded dark-blue lanyard loop beside it.
 */
export function buildLabBadgeProp(THREE, era = 'D') {
  const shell = createSemanticShell(THREE, 's2.enter_dahl_card', { era });
  const chromeMat = createRoleMaterial(THREE, 'metal.chrome', era);
  const lanyardMat = createRoleMaterial(THREE, 'fabric.cable_braid', era, { paletteIndex: 2, noProcedural: true });
  const cardEdgeMat = createRoleMaterial(THREE, 'paper.card.matte', era, { noProcedural: true });

  // Folded dark-blue lanyard strap resting flat beside/behind the badge
  const lanyardCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.006, 0.005, -0.072),
    new THREE.Vector3(-0.055, 0.004, -0.105),
    new THREE.Vector3(-0.092, 0.004, -0.040),
    new THREE.Vector3(-0.086, 0.004, 0.048),
    new THREE.Vector3(-0.056, 0.004, 0.068),
    new THREE.Vector3(-0.042, 0.004, -0.040),
    new THREE.Vector3(0.006, 0.005, -0.072)
  ]);
  const lanyard = new THREE.Mesh(new THREE.TubeGeometry(lanyardCurve, 32, 0.0045, 8, false), lanyardMat);
  lanyard.scale.y = 0.55;
  lanyard.castShadow = true;
  shell.add(lanyard);

  const clip = new THREE.Mesh(new THREE.BoxGeometry(0.030, 0.008, 0.016), chromeMat);
  clip.position.set(0, 0.007, -0.068);
  clip.castShadow = true;
  shell.add(clip);

  const badgeGroup = new THREE.Group();
  badgeGroup.position.set(0.008, 0.007, 0.006);
  badgeGroup.rotation.x = 0.05;

  const badgeBody = new THREE.Mesh(new THREE.BoxGeometry(0.098, 0.004, 0.142), cardEdgeMat);
  badgeBody.castShadow = true;
  badgeBody.receiveShadow = true;
  badgeGroup.add(badgeBody);

  const faceTex = configureCanvasTexture(THREE, createWorldTextTexture(THREE, [
    'BLDG 99 · VISITOR',
    'GEORGE DAHL',
    'SPEECH GPU LAB'
  ], {
    typeRole: 'type.modern_sans', era, width: 220, height: 320, bg: '#F4F1E8', fg: '#121417', accent: '#1E467A', fontSize: 22, padding: 14, align: 'center'
  }));
  const face = new THREE.Mesh(
    new THREE.PlaneGeometry(0.092, 0.134),
    createRoleMaterial(THREE, 'paper.card.matte', era, { map: faceTex })
  );
  face.position.y = 0.0025;
  face.rotation.x = -Math.PI / 2;
  badgeGroup.add(face);

  const headerBar = new THREE.Mesh(new THREE.BoxGeometry(0.092, 0.0015, 0.008), lanyardMat);
  headerBar.position.set(0, 0.0026, -0.065);
  badgeGroup.add(headerBar);

  shell.add(badgeGroup);
  shell.add(createContactShadow(THREE, 0.22, 0.22, 0.38));
  shell.userData.badgeGroup = badgeGroup;
  shell.userData.handAnchorLocal = new THREE.Vector3(0.008, 0.012, 0.02);
  return shell;
}

/**
 * Bound 2010 academic preprint paper stack with top-left binder clip & airline boarding pass peeking out on right.
 */
export function buildConferencePreprintProp(THREE, era = 'D') {
  const shell = createSemanticShell(THREE, 's2.next_folder_ca', { era });
  const paperMat = createRoleMaterial(THREE, 'paper.card.matte', era, { noProcedural: true });
  const clipMat = createRoleMaterial(THREE, 'plastic.matte_black.phone_handset', era, { noProcedural: true });
  const chromeMat = createRoleMaterial(THREE, 'metal.chrome', era);

  const stack = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.022, 0.30), paperMat);
  stack.position.set(0, 0.011, 0);
  stack.castShadow = true;
  stack.receiveShadow = true;
  shell.add(stack);

  const coverTex = configureCanvasTexture(THREE, createWorldTextTexture(THREE, [
    'DBN SPEECH PREPRINT',
    '2010 · PUBLIC RELEASE',
    '──────────────────',
    'Hinton · Deng · Mohamed · Dahl'
  ], {
    typeRole: 'type.body_print', era, width: 340, height: 420, bg: '#F5F2EA', fg: '#14110E', accent: '#1C3C61', fontSize: 24, padding: 24, align: 'left'
  }));
  const cover = new THREE.Mesh(
    new THREE.PlaneGeometry(0.226, 0.286),
    createRoleMaterial(THREE, 'paper.card.matte', era, { map: coverTex })
  );
  cover.position.set(0, 0.0226, 0);
  cover.rotation.x = -Math.PI / 2;
  shell.add(cover);

  const binderClip = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.026, 0.018), clipMat);
  binderClip.position.set(-0.088, 0.015, -0.144);
  binderClip.castShadow = true;
  shell.add(binderClip);

  const clipWire = new THREE.Mesh(new THREE.TorusGeometry(0.013, 0.0022, 8, 16, Math.PI), chromeMat);
  clipWire.position.set(-0.088, 0.027, -0.148);
  shell.add(clipWire);

  const passTex = configureCanvasTexture(THREE, createWorldTextTexture(THREE, [
    'BOARDING PASS',
    'YYZ → SFO',
    '2011 · GATE B4'
  ], {
    typeRole: 'type.modern_sans', era, width: 180, height: 320, bg: '#D6E2EC', fg: '#101A24', accent: '#7A2018', fontSize: 21, padding: 14, align: 'left'
  }));
  const boardingPass = new THREE.Mesh(
    new THREE.BoxGeometry(0.108, 0.0025, 0.205),
    createRoleMaterial(THREE, 'paper.card.matte', era, { map: passTex })
  );
  boardingPass.position.set(0.098, 0.014, 0.016);
  boardingPass.rotation.y = -0.18;
  boardingPass.castShadow = true;
  shell.add(boardingPass);

  shell.add(createContactShadow(THREE, 0.32, 0.34, 0.44));
  shell.userData.boardingPass = boardingPass;
  shell.userData.handAnchorLocal = new THREE.Vector3(0.04, 0.024, 0.02);
  return shell;
}

/**
 * 2011 brushed-aluminum portable model transfer drive with rubberized bumper corners, glowing LED & adhesive label.
 */
export function buildModelTransferDrive(THREE, { id = 's2.corridor_drive', era = 'D', title = 'MODEL DRIVE', subtitle = '18% SPEECH' } = {}) {
  const shell = createSemanticShell(THREE, id, { era });
  const caseMat = createRoleMaterial(THREE, 'metal.brushed.machined', era);
  const bumperMat = createRoleMaterial(THREE, 'rubber.black', era, { noProcedural: true });
  const portMat = createRoleMaterial(THREE, 'plastic.matte_black.phone_handset', era, { noProcedural: true });
  const ledMat = createRoleMaterial(THREE, 'light.indicator', era, { paletteIndex: 2, emissiveIntensity: 1.2 }).clone();

  const body = new THREE.Mesh(new THREE.BoxGeometry(0.152, 0.032, 0.212), caseMat);
  body.position.set(0, 0.018, 0);
  body.castShadow = true;
  body.receiveShadow = true;
  shell.add(body);

  // 4 rubberized corner bumper guards batched in 1 InstancedMesh (keeps draw calls ultra-low!)
  const bumperInst = new THREE.InstancedMesh(new THREE.BoxGeometry(0.030, 0.036, 0.030), bumperMat, 4);
  const dummy = new THREE.Object3D();
  let bIdx = 0;
  for (const bx of [-0.066, 0.066]) {
    for (const bz of [-0.096, 0.096]) {
      dummy.position.set(bx, 0.018, bz);
      dummy.updateMatrix();
      bumperInst.setMatrixAt(bIdx++, dummy.matrix);
    }
  }
  bumperInst.instanceMatrix.needsUpdate = true;
  bumperInst.castShadow = true;
  shell.add(bumperInst);

  const portTrim = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.010, 0.008), portMat);
  portTrim.position.set(0, 0.014, 0.106);
  shell.add(portTrim);

  const statusLed = new THREE.Mesh(new THREE.SphereGeometry(0.0048, 10, 10), ledMat);
  statusLed.position.set(0.052, 0.0345, 0.080);
  shell.add(statusLed);

  const labelTex = configureCanvasTexture(THREE, createWorldTextTexture(THREE, [title, subtitle], {
    typeRole: 'type.modern_sans', era, width: 280, height: 220, bg: '#EFECE2', fg: '#12100E', accent: '#1C3C61', fontSize: 27, padding: 18, align: 'center'
  }));
  const labelMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(0.128, 0.118),
    createRoleMaterial(THREE, 'paper.card.matte', era, { map: labelTex })
  );
  labelMesh.position.set(0, 0.0346, -0.012);
  labelMesh.rotation.x = -Math.PI / 2;
  shell.add(labelMesh);

  shell.add(createContactShadow(THREE, 0.20, 0.26, 0.44));
  shell.userData.statusLed = statusLed;
  shell.userData.handAnchorLocal = new THREE.Vector3(0, 0.036, 0.02);
  return shell;
}

/**
 * Hardware acoustic-model cartridge bay with movable cartridge, dual-color status LED & crisp nameplate.
 */
export function buildModelCartridgeBay(THREE, era = 'D') {
  const shell = createSemanticShell(THREE, 's4.model_slot', { era });
  const baseMat = createRoleMaterial(THREE, 'metal.painted_steel', era);
  const slotMat = createRoleMaterial(THREE, 'plastic.matte_black.phone_handset', era, { noProcedural: true });
  const cartMat = createRoleMaterial(THREE, 'metal.brushed.machined', era);
  const ledMat = createRoleMaterial(THREE, 'light.indicator', era, { paletteIndex: 2, emissiveIntensity: 1.2 }).clone();
  const labelMat = createRoleMaterial(THREE, 'paper.card.matte', era, { noProcedural: true });

  const base = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.030, 0.16), baseMat);
  base.position.set(0, 0.015, 0);
  base.castShadow = true;
  base.receiveShadow = true;
  shell.add(base);

  const slot = new THREE.Mesh(new THREE.BoxGeometry(0.182, 0.010, 0.056), slotMat);
  slot.position.set(0, 0.028, -0.022);
  shell.add(slot);

  const cartridgeMesh = new THREE.Mesh(new THREE.BoxGeometry(0.166, 0.038, 0.044), cartMat);
  cartridgeMesh.position.set(0, 0.038, -0.022);
  cartridgeMesh.castShadow = true;
  shell.add(cartridgeMesh);

  const frontLip = new THREE.Mesh(new THREE.BoxGeometry(0.210, 0.016, 0.046), baseMat);
  frontLip.position.set(0, 0.022, 0.044);
  frontLip.rotation.x = 0.45;
  shell.add(frontLip);

  const labelMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.194, 0.038), labelMat);
  labelMesh.position.set(0, 0.032, 0.046);
  labelMesh.rotation.x = -Math.PI / 2 + 0.45;
  shell.add(labelMesh);

  const statusLed = new THREE.Mesh(new THREE.SphereGeometry(0.0056, 10, 10), ledMat);
  statusLed.position.set(0.102, 0.032, -0.022);
  shell.add(statusLed);

  shell.add(createContactShadow(THREE, 0.29, 0.20, 0.46));
  shell.userData.cartridgeMesh = cartridgeMesh;
  shell.userData.labelMat = labelMat;
  shell.userData.ledMat = ledMat;
  shell.userData.handAnchorLocal = new THREE.Vector3(0, 0.052, -0.022);

  shell.userData.setMode = (isNew, labelOverride = null) => {
    const active = Boolean(isNew);
    cartridgeMesh.position.y = active ? 0.038 : 0.054;
    const ledHex = active ? '#6BE08A' : '#D4A44C';
    ledMat.color.set(ledHex);
    ledMat.emissive.set(ledHex);
    ledMat.emissiveIntensity = active ? 1.35 : 0.85;
    const text = labelOverride || (active ? 'NEW DNN' : 'LEGACY GMM');
    const tex = configureCanvasTexture(THREE, createWorldTextTexture(THREE, [text], {
      typeRole: 'type.modern_sans', era, width: 320, height: 76, bg: '#EFEBE0', fg: '#14110E', accent: active ? '#1D5E3A' : '#6E4A17', fontSize: 28, padding: 8, align: 'center', border: false
    }));
    labelMat.map = tex;
    labelMat.needsUpdate = true;
  };
  shell.userData.setMode(true);
  return shell;
}

/**
 * 2012 black rounded-bar Android smartphone prototype resting on a compact angled desk dock.
 */
export function buildAndroidPhoneProp(THREE, era = 'D') {
  const shell = createSemanticShell(THREE, 's4.epilogue_tray', { era });
  const dockMat = createRoleMaterial(THREE, 'metal.painted_steel', era);
  const bodyMat = createRoleMaterial(THREE, 'plastic.matte_black.phone_handset', era, { noProcedural: true });
  const earpieceMat = createRoleMaterial(THREE, 'metal.chrome', era);
  const homeMat = createRoleMaterial(THREE, 'metal.brushed', era);

  const dock = new THREE.Mesh(new THREE.BoxGeometry(0.088, 0.016, 0.074), dockMat);
  dock.position.set(0, 0.008, 0.004);
  dock.castShadow = true;
  dock.receiveShadow = true;
  shell.add(dock);

  const phoneGroup = new THREE.Group();
  phoneGroup.position.set(0, 0.086, 0.0);
  phoneGroup.rotation.x = -0.35;

  const pw = 0.094;
  const ph = 0.164;
  const pr = 0.012;
  const pShape = new THREE.Shape();
  pShape.moveTo(-pw * 0.5 + pr, -ph * 0.5);
  pShape.lineTo(pw * 0.5 - pr, -ph * 0.5);
  pShape.quadraticCurveTo(pw * 0.5, -ph * 0.5, pw * 0.5, -ph * 0.5 + pr);
  pShape.lineTo(pw * 0.5, ph * 0.5 - pr);
  pShape.quadraticCurveTo(pw * 0.5, ph * 0.5, pw * 0.5 - pr, ph * 0.5);
  pShape.lineTo(-pw * 0.5 + pr, ph * 0.5);
  pShape.quadraticCurveTo(-pw * 0.5, ph * 0.5, -pw * 0.5, ph * 0.5 - pr);
  pShape.lineTo(-pw * 0.5, -ph * 0.5 + pr);
  pShape.quadraticCurveTo(-pw * 0.5, -ph * 0.5, -pw * 0.5 + pr, -ph * 0.5);
  const bezelGeo = new THREE.ExtrudeGeometry(pShape, {
    depth: 0.010, bevelEnabled: true, bevelThickness: 0.0025, bevelSize: 0.0025, bevelSegments: 2
  });
  bezelGeo.translate(0, 0, -0.005);
  const bezel = new THREE.Mesh(bezelGeo, bodyMat);
  bezel.castShadow = true;
  phoneGroup.add(bezel);

  const earpiece = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.0025, 0.002), earpieceMat);
  earpiece.position.set(0, 0.074, 0.0082);
  phoneGroup.add(earpiece);

  const homeBar = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.0032, 0.002), homeMat);
  homeBar.position.set(0, -0.074, 0.0082);
  phoneGroup.add(homeBar);

  let screenTex = null;
  if (typeof document !== 'undefined') {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 384;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#12181C';
    ctx.fillRect(0, 0, 256, 384);

    ctx.fillStyle = '#E8F2EE';
    ctx.font = '700 22px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('ANDROID VOICE', 128, 56);

    // Clean green microphone emblem in center
    ctx.fillStyle = '#2B6E46';
    ctx.beginPath();
    ctx.arc(128, 192, 54, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#7CE6A2';
    ctx.lineWidth = 4;
    ctx.stroke();

    // Stylized microphone capsule & stand inside emblem
    ctx.fillStyle = '#F2F8F4';
    ctx.beginPath();
    ctx.roundRect(114, 158, 28, 44, 14);
    ctx.fill();
    ctx.strokeStyle = '#F2F8F4';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(128, 192, 24, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(128, 216);
    ctx.lineTo(128, 232);
    ctx.moveTo(114, 232);
    ctx.lineTo(142, 232);
    ctx.stroke();

    ctx.fillStyle = '#7CE6A2';
    ctx.font = '700 22px system-ui, sans-serif';
    ctx.fillText('LIVE · READY', 128, 330);

    screenTex = configureCanvasTexture(THREE, new THREE.CanvasTexture(c));
  }

  const screenMat = createRoleMaterial(THREE, 'screen.lcd', era, {
    map: screenTex || undefined,
    emissiveIntensity: screenTex ? 0.45 : 0.15
  });
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.082, 0.126), screenMat);
  screen.position.set(0, 0.002, 0.0085);
  phoneGroup.add(screen);

  shell.add(phoneGroup);
  shell.add(createContactShadow(THREE, 0.14, 0.12, 0.42));
  shell.userData.phoneGroup = phoneGroup;
  shell.userData.screenMat = screenMat;
  shell.userData.handAnchorLocal = new THREE.Vector3(0, 0.088, 0.02);
  return shell;
}

/**
 * Act III 3B tactile MAX FAN emergency cooling boost console (brushed aluminum housing, mini spinning fan + amber push button).
 */
export function buildEmergencyFanButton(THREE, era = 'D') {
  const shell = createSemanticShell(THREE, 's2.max_fan_boost', { era });
  const housingMat = createRoleMaterial(THREE, 'metal.brushed.machined', era);
  const darkMat = createRoleMaterial(THREE, 'plastic.matte_black.phone_body', era);
  const btnMat = createRoleMaterial(THREE, 'metal.brass', era);
  const ledMat = createRoleMaterial(THREE, 'light.indicator', era, { paletteIndex: 0, emissiveIntensity: 0.05 }).clone();
  ledMat.color.set('#3A3228');

  const body = new THREE.Mesh(new THREE.BoxGeometry(0.142, 0.036, 0.128), housingMat);
  body.position.y = 0.018;
  body.castShadow = true;
  body.receiveShadow = true;
  shell.add(body);

  // Recessed circular mini fan intake on back half
  const shroud = new THREE.Mesh(new THREE.TorusGeometry(0.025, 0.004, 10, 20), darkMat);
  shroud.rotation.x = Math.PI / 2;
  shroud.position.set(0, 0.037, -0.024);
  shell.add(shroud);
  const well = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.004, 18), darkMat);
  well.position.set(0, 0.035, -0.024);
  shell.add(well);

  const fanHub = new THREE.Group();
  fanHub.position.set(0, 0.038, -0.024);
  const centerPin = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.005, 12), housingMat);
  fanHub.add(centerPin);
  for (let b = 0; b < 5; b++) {
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.006, 0.0025, 0.020), housingMat);
    const a = (b / 5) * Math.PI * 2;
    blade.position.set(Math.sin(a) * 0.012, 0, Math.cos(a) * 0.012);
    blade.rotation.y = a + 0.35;
    fanHub.add(blade);
  }
  shell.add(fanHub);

  // Guarded brass/amber MAX FAN push button on front-left
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.020, 0.008, 18), darkMat);
  collar.position.set(-0.024, 0.039, 0.028);
  shell.add(collar);
  const buttonCap = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.010, 18), btnMat);
  buttonCap.position.set(-0.024, 0.046, 0.028);
  buttonCap.castShadow = true;
  shell.add(buttonCap);

  const led = new THREE.Mesh(new THREE.SphereGeometry(0.005, 10, 10), ledMat);
  led.position.set(0.036, 0.039, 0.024);
  shell.add(led);

  const lblTex = createWorldTextTexture(THREE, ['全速散热 MAX FAN'], {
    typeRole: 'type.modern_sans', era, width: 260, height: 64, bg: '#22262A', fg: '#F0E5CE', fontSize: 28, padding: 6, align: 'center', border: false
  });
  const lbl = new THREE.Mesh(new THREE.PlaneGeometry(0.118, 0.024), createRoleMaterial(THREE, 'paper.card.matte', era, { map: lblTex }));
  lbl.rotation.x = -Math.PI / 2;
  lbl.position.set(0, 0.0368, 0.050);
  shell.add(lbl);

  shell.add(createContactShadow(THREE, 0.17, 0.16, 0.44));
  shell.userData.fanHub = fanHub;
  shell.userData.buttonCap = buttonCap;
  shell.userData.led = led;
  shell.userData.handAnchorLocal = new THREE.Vector3(-0.024, 0.052, 0.028);
  shell.userData.setBoosted = (boosted, armed = false) => {
    buttonCap.position.y = boosted ? 0.042 : 0.046;
    if (boosted) {
      led.material.color.set('#7EC8F2');
      led.material.emissive.set('#7EC8F2');
      led.material.emissiveIntensity = 1.4;
    } else if (armed) {
      led.material.color.set('#F5A431');
      led.material.emissive.set('#F5A431');
      led.material.emissiveIntensity = 1.25;
    } else {
      led.material.color.set('#3A3228');
      led.material.emissive.set('#3A3228');
      led.material.emissiveIntensity = 0.04;
    }
  };
  return shell;
}

/**
 * Act V 5B Google HQ Deep Learning Lab joint acceleration module (story-driven physical collaboration bay, p.70).
 */
export function buildDeepLabModuleProp(THREE, era = 'D') {
  const shell = createSemanticShell(THREE, 's4.deep_lab_module', { era });
  const dockMat = createRoleMaterial(THREE, 'metal.painted_steel', era);
  const alumMat = createRoleMaterial(THREE, 'metal.brushed.machined', era);
  const darkMat = createRoleMaterial(THREE, 'plastic.matte_black.phone_body', era);
  const brassMat = createRoleMaterial(THREE, 'metal.brass', era);
  const ledMat = createRoleMaterial(THREE, 'light.indicator', era, { paletteIndex: 2, emissiveIntensity: 0.04 }).clone();
  ledMat.color.set('#28332B');

  // Dock chassis
  const base = new THREE.Mesh(new THREE.BoxGeometry(0.168, 0.026, 0.150), dockMat);
  base.position.y = 0.013;
  base.castShadow = true;
  base.receiveShadow = true;
  shell.add(base);

  const slotRecess = new THREE.Mesh(new THREE.BoxGeometry(0.132, 0.010, 0.072), darkMat);
  slotRecess.position.set(0, 0.024, -0.022);
  shell.add(slotRecess);

  // Sliding plug-in joint-lab acceleration cartridge
  const moduleCard = new THREE.Group();
  moduleCard.position.set(0, 0.036, 0.016);
  const cardBody = new THREE.Mesh(new THREE.BoxGeometry(0.124, 0.016, 0.068), alumMat);
  cardBody.castShadow = true;
  moduleCard.add(cardBody);
  const goldStrip = new THREE.Mesh(new THREE.BoxGeometry(0.104, 0.004, 0.010), brassMat);
  goldStrip.position.set(0, -0.005, -0.036);
  moduleCard.add(goldStrip);

  const cardTex = createWorldTextTexture(THREE, ['总部深度学习实验室', '联合加速模块 · HQ'], {
    typeRole: 'type.modern_sans', era, width: 320, height: 140, bg: '#1D2932', fg: '#F0E5CE', accent: '#7CE6A2', fontSize: 28, padding: 12, align: 'center'
  });
  const cardFace = new THREE.Mesh(
    new THREE.PlaneGeometry(0.116, 0.058),
    createRoleMaterial(THREE, 'paper.card.matte', era, { map: cardTex })
  );
  cardFace.rotation.x = -Math.PI / 2;
  cardFace.position.y = 0.0086;
  moduleCard.add(cardFace);
  shell.add(moduleCard);

  const led = new THREE.Mesh(new THREE.SphereGeometry(0.0052, 10, 10), ledMat);
  led.position.set(0.064, 0.029, 0.052);
  shell.add(led);

  const dockLblTex = createWorldTextTexture(THREE, ['两队联席加速槽'], {
    typeRole: 'type.modern_sans', era, width: 260, height: 54, bg: '#22262A', fg: '#E6DBC6', fontSize: 27, padding: 6, align: 'center', border: false
  });
  const dockLbl = new THREE.Mesh(
    new THREE.PlaneGeometry(0.118, 0.022),
    createRoleMaterial(THREE, 'paper.card.matte', era, { map: dockLblTex })
  );
  dockLbl.rotation.x = -Math.PI / 2;
  dockLbl.position.set(-0.010, 0.0268, 0.052);
  shell.add(dockLbl);

  shell.add(createContactShadow(THREE, 0.20, 0.18, 0.44));
  shell.userData.moduleCard = moduleCard;
  shell.userData.led = led;
  shell.userData.handAnchorLocal = new THREE.Vector3(0, 0.044, 0.020);
  shell.userData.setEngaged = engaged => {
    moduleCard.position.set(0, engaged ? 0.030 : 0.036, engaged ? -0.020 : 0.018);
    led.material.color.set(engaged ? '#4E8C57' : '#28332B');
    led.material.emissive.set(engaged ? '#4E8C57' : '#28332B');
    led.material.emissiveIntensity = engaged ? 1.45 : 0.04;
  };
  shell.userData.setEngaged(false);
  return shell;
}
