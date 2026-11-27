// app/src/chapter/props.mjs — High-craft archival props (3mm paper, real handles, printed keycaps, coiled desk cord)
import {
  createRoleMaterial,
  createSemanticShell,
  createWorldTextTexture,
  createContactShadow
} from '../../vendor/book-style-kit/index.mjs';

/**
 * Classic articulated architect desk lamp with glowing inner tungsten bulb, warm spotlight cone, and feathered circular shadow.
 */
export function buildArticulatedDeskLamp(THREE, era = 'C', { shadeRole = 'metal.painted_steel', scale = 1.0 } = {}) {
  const lamp = createSemanticShell(THREE, 'room.desk_lamp', { era });
  const baseMat = createRoleMaterial(THREE, shadeRole, era);
  const brassMat = createRoleMaterial(THREE, 'metal.brass', era);
  const chromeMat = createRoleMaterial(THREE, 'metal.chrome', era);
  const shadeOuterMat = createRoleMaterial(THREE, shadeRole, era);
  const shadeInnerMat = createRoleMaterial(THREE, 'light.bulb_tungsten', era, { emissiveIntensity: 0.65 });
  const bulbMat = createRoleMaterial(THREE, 'light.bulb_tungsten', era, { emissiveIntensity: 1.65 });
  const cordMat = createRoleMaterial(THREE, 'rubber.black', era);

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

  const powerBtn = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.010, 0.010, 12), brassMat);
  powerBtn.position.set(0.048, 0.025, 0.030);
  lamp.add(powerBtn);

  const armBase = new THREE.Group();
  armBase.position.set(0, 0.040, 0);
  const lowerPivot = new THREE.Group();
  lowerPivot.rotation.z = 0.24;
  lowerPivot.rotation.x = -0.06;
  for (const offset of [-0.011, 0.011]) {
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.0042, 0.0042, 0.24, 10), chromeMat);
    rod.position.set(offset, 0.12, 0);
    rod.castShadow = true;
    lowerPivot.add(rod);
  }
  armBase.add(lowerPivot);

  const elbow = new THREE.Group();
  elbow.position.set(0, 0.24, 0);
  const elbowBlock = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.013, 0.034, 16), brassMat);
  elbowBlock.rotation.z = Math.PI / 2;
  elbow.add(elbowBlock);
  const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.010, 0.010, 0.012, 12), brassMat);
  knob.rotation.z = Math.PI / 2;
  knob.position.set(0.022, 0, 0);
  elbow.add(knob);
  lowerPivot.add(elbow);

  const upperPivot = new THREE.Group();
  upperPivot.rotation.z = -1.16;
  upperPivot.rotation.x = 0.22;
  const upperRod = new THREE.Mesh(new THREE.CylinderGeometry(0.0055, 0.0055, 0.22, 10), chromeMat);
  upperRod.position.set(0, 0.11, 0);
  upperRod.castShadow = true;
  upperPivot.add(upperRod);
  elbow.add(upperPivot);

  const shadeAssembly = new THREE.Group();
  shadeAssembly.position.set(0, 0.22, 0);
  shadeAssembly.rotation.z = 0.62;
  shadeAssembly.rotation.x = 0.26;

  const neckCap = new THREE.Mesh(new THREE.CylinderGeometry(0.020, 0.026, 0.042, 18), brassMat);
  neckCap.position.set(0, 0.012, 0);
  shadeAssembly.add(neckCap);

  const bellPts = [
    new THREE.Vector2(0.116, -0.124),
    new THREE.Vector2(0.112, -0.118),
    new THREE.Vector2(0.102, -0.088),
    new THREE.Vector2(0.078, -0.044),
    new THREE.Vector2(0.044, -0.012),
    new THREE.Vector2(0.024, 0.000)
  ];
  const outerBell = new THREE.Mesh(new THREE.LatheGeometry(bellPts, 32), shadeOuterMat);
  outerBell.castShadow = true;
  shadeAssembly.add(outerBell);

  const innerMat = shadeInnerMat.clone();
  innerMat.side = THREE.BackSide;
  const innerBell = new THREE.Mesh(
    new THREE.LatheGeometry(bellPts.map(p => new THREE.Vector2(p.x * 0.94, p.y + 0.003)), 28),
    innerMat
  );
  shadeAssembly.add(innerBell);

  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.030, 16, 14), bulbMat);
  bulb.scale.set(0.92, 1.15, 0.92);
  bulb.position.set(0, -0.082, 0);
  shadeAssembly.add(bulb);

  // Real warm tungsten local light inside the bell casting a golden light pool over monitor & wood grain!
  const warmGlow = new THREE.PointLight('#FFBF66', 3.2, 2.7, 1.40);
  warmGlow.position.set(0, -0.14, 0.02);
  shadeAssembly.add(warmGlow);

  upperPivot.add(shadeAssembly);
  lamp.add(armBase);

  const cordCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.008, -0.085),
    new THREE.Vector3(-0.04, 0.006, -0.16),
    new THREE.Vector3(-0.02, 0.006, -0.25)
  ]);
  lamp.add(new THREE.Mesh(new THREE.TubeGeometry(cordCurve, 14, 0.0038, 8, false), cordMat));
  lamp.add(createContactShadow(THREE, 0.21, 0.21, 0.36));
  if (scale !== 1.0) lamp.scale.setScalar(scale);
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
  group.add(cup);

  const liquid = new THREE.Mesh(new THREE.CircleGeometry(0.033, 20), coffee);
  liquid.rotation.x = -Math.PI / 2;
  liquid.position.y = 0.066;
  group.add(liquid);

  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.019, 0.0045, 10, 18, Math.PI * 1.25), ceramic);
  handle.position.set(0.035, 0.043, 0);
  handle.rotation.z = -Math.PI * 0.62;
  group.add(handle);

  group.add(createContactShadow(THREE, 0.145, 0.145, 0.34));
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

  const faceTex = createWorldTextTexture(THREE, [labelTop, '', labelBottom], {
    typeRole: 'type.modern_sans', era, width: 340, height: 196, bg: '#ECEEEB', fg: '#100E0C', fontSize: 34, padding: 14, border: false
  });
  const face = new THREE.Mesh(new THREE.PlaneGeometry(0.180, 0.128), createRoleMaterial(THREE, 'paper.card.matte', era, { map: faceTex }));
  face.rotation.x = -Math.PI / 2;
  face.position.y = 0.002;
  slopeGroup.add(face);

  const nut = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.013, 0.011, 6), chromeMat);
  nut.position.set(0.046, 0.006, 0);
  slopeGroup.add(nut);

  const pivot = new THREE.Group();
  pivot.position.set(0.046, 0.007, 0);
  pivot.rotation.x = -0.38;
  const batPts = [
    new THREE.Vector2(0.0038, 0),
    new THREE.Vector2(0.0052, 0.016),
    new THREE.Vector2(0.0085, 0.044),
    new THREE.Vector2(0.0068, 0.052),
    new THREE.Vector2(0.001, 0.054)
  ];
  const bat = new THREE.Mesh(new THREE.LatheGeometry(batPts, 16), chromeMat);
  bat.castShadow = true;
  pivot.add(bat);
  slopeGroup.add(pivot);

  const ledA = new THREE.Mesh(new THREE.SphereGeometry(0.0052, 10, 10), createRoleMaterial(THREE, 'light.indicator', era, { paletteIndex: 0, emissiveIntensity: 0.72 }));
  ledA.position.set(0.076, 0.004, -0.038);
  const ledB = new THREE.Mesh(new THREE.SphereGeometry(0.0052, 10, 10), createRoleMaterial(THREE, 'light.indicator', era, { paletteIndex: 2, emissiveIntensity: 0.10 }));
  ledB.position.set(0.076, 0.004, 0.038);
  for (const lz of [-0.038, 0.038]) {
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.0078, 0.0084, 0.004, 14), bezelMat);
    collar.position.set(0.076, 0.003, lz);
    slopeGroup.add(collar);
  }
  slopeGroup.add(ledA, ledB);
  shell.add(slopeGroup);
  shell.add(createContactShadow(THREE, 0.24, 0.18, 0.48));

  shell.userData.pivot = pivot;
  shell.userData.setAlt = isAlt => {
    pivot.rotation.x = isAlt ? 0.38 : -0.38;
    ledA.material.emissiveIntensity = isAlt ? 0.10 : 0.72;
    ledB.material.emissiveIntensity = isAlt ? 0.72 : 0.10;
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
  const headerBody = new THREE.Mesh(
    new THREE.BoxGeometry(0.242, 0.056, 0.030),
    createRoleMaterial(THREE, 'plastic.colored.deadline_gate', era, { noProcedural: true })
  );
  headerBody.position.set(0, 0.064, 0);
  headerBody.castShadow = true;
  gateGroup.add(headerBody);

  const gateTex = createWorldTextTexture(THREE, ['DEADLINE GATE', '红线截止闸 · 0.5s'], {
    typeRole: 'type.modern_sans', era, width: 340, height: 108, bg: '#8B4439', fg: '#F4F0E6', accent: '#F4F0E6', fontSize: 23, padding: 12, align: 'center', border: false
  });
  const headerFront = new THREE.Mesh(
    new THREE.PlaneGeometry(0.234, 0.052),
    createRoleMaterial(THREE, 'paper.card.matte', era, { map: gateTex })
  );
  headerFront.position.set(0, 0.064, 0.016);
  gateGroup.add(headerFront);
  group.add(gateGroup);
  group.add(createContactShadow(THREE, 0.24, 0.70, 0.48));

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

  // Realistic machined bulldog binder clip (jaw plate + central hinge + folded metallic grip tabs!)
  const clipJaw = new THREE.Mesh(new THREE.BoxGeometry(0.092, 0.026, 0.016), chromeMat);
  clipJaw.position.set(0, 0.122, 0.009);
  boardGroup.add(clipJaw);
  const clipCap = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.016, 0.018), clipDark);
  clipCap.position.set(0, 0.132, 0.009);
  boardGroup.add(clipCap);
  const clipArch = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.020, 0.006), chromeMat);
  clipArch.position.set(0, 0.146, 0.006);
  boardGroup.add(clipArch);

  shell.add(boardGroup);
  shell.add(createContactShadow(THREE, 0.26, 0.15, 0.46));
  if (scale !== 1.0) shell.scale.setScalar(scale);
  return shell;
}

/**
 * Sculpted 2010s unbranded VoIP office telephone: clear charcoal/handset separation, printed 0-9 keypad, grounded coiled cord!
 */
export function buildOfficeTelephone(THREE, era = 'D') {
  const shell = createSemanticShell(THREE, 's4.desk_phone', { era });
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

  const slopeY = z => 0.098 - (z + 0.085) * 0.295;
  const lcdTex = createWorldTextTexture(THREE, ['LINE 1 · READY', '10:42 AM'], {
    typeRole: 'type.typewriter', era, width: 240, height: 96, bg: '#95ABA0', fg: '#161C19', fontSize: 19, padding: 14, border: false
  });
  const lcdZ = -0.052;
  const lcd = new THREE.Mesh(new THREE.PlaneGeometry(0.098, 0.045), createRoleMaterial(THREE, 'screen.lcd', era, { map: lcdTex, emissiveIntensity: 0.18 }));
  lcd.position.set(0.038, slopeY(lcdZ) + 0.007, lcdZ);
  lcd.rotation.x = -Math.PI / 2 + 0.285;
  shell.add(lcd);

  const digits = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'];
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 3; c++) {
      const d = digits[r * 3 + c];
      const kTex = createWorldTextTexture(THREE, [d], {
        typeRole: 'type.modern_sans', era, width: 64, height: 48, bg: '#4A4E54', fg: '#F2EFE7', fontSize: 26, padding: 8, align: 'center', border: false
      });
      const bz = 0.005 + r * 0.024;
      const btn = new THREE.Mesh(new THREE.BoxGeometry(0.021, 0.009, 0.016), createRoleMaterial(THREE, 'plastic.matte_black.phone_body', era, { map: kTex }));
      btn.position.set(0.006 + c * 0.029, slopeY(bz) + 0.008, bz);
      btn.rotation.x = 0.285;
      shell.add(btn);
    }
  }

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

  // Continuous coiled handset cord resting heavily onto the walnut desktop between handset & phone base!
  const cordCenterline = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.065, 0.082, 0.088),
    new THREE.Vector3(-0.088, 0.016, 0.114),
    new THREE.Vector3(-0.142, 0.006, 0.092),
    new THREE.Vector3(-0.148, 0.006, 0.030),
    new THREE.Vector3(-0.105, 0.018, 0.006)
  ]);
  const coilPts = [];
  for (let i = 0; i <= 96; i++) {
    const t = i / 96;
    const p = cordCenterline.getPoint(t);
    const amp = Math.sin(t * Math.PI) * 0.0052;
    const angle = t * Math.PI * 24;
    coilPts.push(new THREE.Vector3(p.x + Math.cos(angle) * amp, Math.max(0.004, p.y + Math.sin(angle) * amp * 0.72), p.z));
  }
  const coilMesh = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(coilPts), 120, 0.0031, 8, false), cordMat);
  coilMesh.castShadow = true;
  shell.add(coilMesh);

  shell.userData.handset = handsetGroup;
  shell.add(createContactShadow(THREE, 0.30, 0.30, 0.48));
  return shell;
}

/**
 * Full-proportion Era C/D charcoal mechanical keyboard with sculpted 3D keycaps & rear-edge draped USB cord.
 */
export function buildMechanicalKeyboard(THREE, era = 'C', { withMouse = false, noCord = false, sideCord = false } = {}) {
  const shell = createSemanticShell(THREE, 's2.shared_keyboard', { era });
  const bodyMat = createRoleMaterial(THREE, 'plastic.matte_black.phone_handset', era);
  const keyMat = createRoleMaterial(THREE, 'metal.painted_steel', era, { noProcedural: true });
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
  const keysInst = new THREE.InstancedMesh(capGeo, keyMat, 56);
  const dummy = new THREE.Object3D();
  let idx = 0;
  for (let r = 0; r < 4; r++) {
    const z = -0.058 + r * 0.028;
    const y = 0.029 - r * 0.0024;
    for (let k = 0; k < 14; k++) {
      dummy.position.set(-0.194 + k * 0.0298, y, z);
      dummy.rotation.set(0.085, 0, 0);
      dummy.updateMatrix();
      keysInst.setMatrixAt(idx++, dummy.matrix);
    }
  }
  keysInst.castShadow = true;
  keysInst.instanceMatrix.needsUpdate = true;
  shell.add(keysInst);
  const space = new THREE.Mesh(new THREE.BoxGeometry(0.165, 0.009, 0.020), keyMat);
  space.position.set(-0.02, 0.0195, 0.054);
  space.rotation.x = 0.085;
  shell.add(space);
  for (const sx of [-0.162, 0.120, 0.184]) {
    const mod = new THREE.Mesh(new THREE.BoxGeometry(0.050, 0.009, 0.020), keyMat);
    mod.position.set(sx, 0.0195, 0.054);
    mod.rotation.x = 0.085;
    shell.add(mod);
  }

  if (!noCord && !sideCord) {
    // Runs dead-flat along the desktop with castShadow + subtle desk contact shadow strip before draping over the rear lip!
    const usbPts = [
      new THREE.Vector3(-0.04, 0.007, -0.088),
      new THREE.Vector3(-0.08, 0.0032, -0.22),
      new THREE.Vector3(-0.15, 0.0032, -0.48),
      new THREE.Vector3(-0.19, 0.0032, -0.78),
      new THREE.Vector3(-0.19, 0.0020, -0.82),
      new THREE.Vector3(-0.19, -0.09, -0.85)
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
    // Exits cleanly from the top-rear edge of the keyboard and curves smoothly behind the tray toward monitor
    const kbSide = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.10, 0.008, -0.088),
      new THREE.Vector3(-0.24, 0.0035, -0.12),
      new THREE.Vector3(-0.42, 0.0035, -0.22),
      new THREE.Vector3(-0.44, 0.0035, -0.58)
    ]);
    const kbSideMesh = new THREE.Mesh(new THREE.TubeGeometry(kbSide, 22, 0.0030, 8, false), cordMat);
    kbSideMesh.castShadow = true;
    shell.add(kbSideMesh);
  }

  if (withMouse) {
    const mouseGroup = new THREE.Group();
    mouseGroup.position.set(0.32, 0, 0.01);
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.044, 20, 16), bodyMat);
    body.scale.set(0.76, 0.44, 1.32);
    body.position.y = 0.014;
    body.castShadow = true;
    mouseGroup.add(body);
    const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.0065, 0.0065, 0.006, 14), createRoleMaterial(THREE, 'metal.chrome', era));
    wheel.rotation.z = Math.PI / 2;
    wheel.position.set(0, 0.029, -0.020);
    mouseGroup.add(wheel);
    const seamCenter = new THREE.Mesh(new THREE.BoxGeometry(0.0022, 0.0025, 0.024), createRoleMaterial(THREE, 'plastic.matte_black.phone_handset', era));
    seamCenter.position.set(0, 0.0305, -0.018);
    mouseGroup.add(seamCenter);
    const seamAcross = new THREE.Mesh(new THREE.BoxGeometry(0.056, 0.0022, 0.0022), createRoleMaterial(THREE, 'plastic.matte_black.phone_handset', era));
    seamAcross.position.set(0, 0.031, -0.004);
    mouseGroup.add(seamAcross);
    mouseGroup.add(createContactShadow(THREE, 0.09, 0.13, 0.34));
    shell.add(mouseGroup);
  }
  shell.add(createContactShadow(THREE, 0.50, 0.22, 0.34));
  return shell;
}

/**
 * Low-profile angled archival tabletop card easel (tilts cards 20-26 deg toward camera for crisp anti-glare reading!).
 */
export function buildAngledCardStand(THREE, { id, era = 'D', width = 0.34, depth = 0.18, cardMat, tilt = 0.38, baseRole = 'metal.painted_steel' } = {}) {
  const shell = createSemanticShell(THREE, id, { era });
  const standMat = createRoleMaterial(THREE, baseRole, era, { noProcedural: true });
  const hBack = Math.sin(tilt) * depth;

  // Grounded low wedge riser supporting the rear of the tilted card (zero floating!)
  const riser = new THREE.Mesh(new THREE.BoxGeometry(width * 0.88, Math.max(0.008, hBack * 0.65), 0.016), standMat);
  riser.position.set(0, Math.max(0.004, hBack * 0.325), -depth * 0.32);
  riser.castShadow = true;
  shell.add(riser);

  // Thin front retaining lip resting flush on desk
  const lip = new THREE.Mesh(new THREE.BoxGeometry(width * 0.94, 0.006, 0.010), standMat);
  lip.position.set(0, 0.003, depth * 0.48 * Math.cos(tilt));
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

/**
 * Brushed-aluminum timeline ruler texture with crisp etched scale graduation ticks (0..10) & highlighted t=9 cutoff!
 */
export function createTimelineRulerTexture(THREE, era = 'D') {
  if (typeof document === 'undefined') return null;
  const w = 560;
  const h = 96;
  const scale = 2;
  const c = document.createElement('canvas');
  c.width = w * scale;
  c.height = h * scale;
  const ctx = c.getContext('2d');
  ctx.scale(scale, scale);

  ctx.fillStyle = '#D8DCE0';
  ctx.fillRect(0, 0, w, h);

  // Subtle top graduation tick strip (t = 0 .. 10) with crimson t = 9 cutoff marker
  ctx.strokeStyle = '#25221E';
  ctx.lineWidth = 2;
  const startX = 28;
  const endX = w - 28;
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
    ctx.lineTo(x, isMajor ? 22 : 12);
    ctx.stroke();
    if (isMajor && (tVal % 3 === 0 || tVal === 9)) {
      ctx.fillStyle = isNine ? '#8B261C' : '#25221E';
      ctx.font = `700 15px "Noto Sans SC", system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText(String(tVal), x, 37);
    }
  }
  ctx.fillStyle = '#141210';
  ctx.font = `700 24px "Noto Sans SC", system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.fillText('多日训练时间窗刻线 · 截止线 t = 9', w * 0.5, 78, w - 36);

  const tex = new THREE.CanvasTexture(c);
  tex.anisotropy = 16;
  if ('colorSpace' in tex && THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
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
  shell.add(createContactShadow(THREE, width * 1.05, depth * 1.06, 0.48));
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
  group.add(cup);

  // Two distinct angled ballpoint pens with chrome clips & tips inside the cup
  const penSpecs = [
    { dx: -0.010, dz: 0.004, rx: -0.14, rz: 0.16, mat: penBodyA },
    { dx: 0.010, dz: -0.006, rx: 0.12, rz: -0.18, mat: penBodyB }
  ];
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
    group.add(pg);
  }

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
  group.add(notepad);
  const spine = new THREE.Mesh(new THREE.BoxGeometry(0.157, 0.014, 0.016), penBodyA);
  spine.position.set(-0.016, 0.007, -0.104);
  spine.rotation.y = 0.07;
  group.add(spine);
  group.add(createContactShadow(THREE, 0.36, 0.24, 0.32));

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
  shell.add(createContactShadow(THREE, boxW + 0.04, 0.21, 0.46));

  if (notch === 'rect') {
    const tab = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.005, 0.024), boardMat);
    tab.position.set(-0.07, 0.053, -0.094);
    shell.add(tab);
  } else {
    const shape = new THREE.Shape();
    shape.moveTo(-0.055, 0);
    shape.lineTo(0.055, 0);
    shape.lineTo(0.036, 0.026);
    shape.lineTo(-0.036, 0.026);
    shape.closePath();
    const tGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.005, bevelEnabled: false });
    tGeo.rotateX(-Math.PI / 2);
    const tab = new THREE.Mesh(tGeo, boardMat);
    tab.position.set(0.068, 0.051, -0.083);
    shell.add(tab);
  }
  return shell;
}

/**
 * Industrial 2010 GPU Rack with recessed steel bezel indicator LEDs (restrained archival glow, not candy dots!).
 */
export function buildGpuRack(THREE, era = 'D') {
  const shell = createSemanticShell(THREE, 's2.gpu_rack', { era });
  const bodyMat = createRoleMaterial(THREE, 'metal.painted_steel', era);
  const bayMat = createRoleMaterial(THREE, 'metal.brushed', era);
  const chromeMat = createRoleMaterial(THREE, 'metal.chrome', era);
  const darkMat = createRoleMaterial(THREE, 'plastic.matte_black', era);
  const cordMat = createRoleMaterial(THREE, 'rubber.black', era);

  const main = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.42, 0.30), bodyMat);
  main.position.y = 0.21;
  main.castShadow = true;
  main.receiveShadow = true;
  shell.add(main);

  for (const sx of [-0.365, 0.365]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.41, 0.018), bayMat);
    rail.position.set(sx, 0.21, 0.152);
    shell.add(rail);
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.14, 10), chromeMat);
    handle.position.set(sx, 0.21, 0.178);
    shell.add(handle);
    for (const hy of [0.145, 0.275]) {
      const stand = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.012, 0.026), chromeMat);
      stand.position.set(sx, hy, 0.165);
      shell.add(stand);
    }
  }

  for (let b = 0; b < 4; b++) {
    const by = 0.075 + b * 0.086;
    const bay = new THREE.Mesh(new THREE.BoxGeometry(0.67, 0.068, 0.016), bayMat);
    bay.position.set(0, by, 0.152);
    shell.add(bay);
    for (let v = 0; v < 5; v++) {
      const slit = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.005, 0.004), darkMat);
      slit.position.set(-0.22 + v * 0.095, by, 0.162);
      shell.add(slit);
    }
    for (const tx of [-0.31, 0.31]) {
      const thumb = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.010, 10), chromeMat);
      thumb.rotation.x = Math.PI / 2;
      thumb.position.set(tx, by, 0.163);
      shell.add(thumb);
    }
  }

  // Recessed brushed-metal LED collars with restrained era-accurate indicator luminance
  for (let k = 0; k < 8; k++) {
    const lx = -0.26 + k * 0.074;
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.0085, 0.0095, 0.008, 14), bayMat);
    collar.rotation.x = Math.PI / 2;
    collar.position.set(lx, 0.388, 0.155);
    shell.add(collar);
    const led = new THREE.Mesh(
      new THREE.SphereGeometry(0.0052, 10, 10),
      createRoleMaterial(THREE, 'light.indicator', era, { paletteIndex: k % 2 === 0 ? 2 : 0, emissiveIntensity: 0.62 })
    );
    led.position.set(lx, 0.388, 0.159);
    shell.add(led);
  }

  for (const cx of [-0.20, 0.18]) {
    const cable = new THREE.CatmullRomCurve3([
      new THREE.Vector3(cx, 0.10, -0.15),
      new THREE.Vector3(cx * 1.15, 0.02, -0.26),
      new THREE.Vector3(cx * 1.25, 0.01, -0.38)
    ]);
    shell.add(new THREE.Mesh(new THREE.TubeGeometry(cable, 12, 0.0065, 8, false), cordMat));
  }
  return shell;
}
