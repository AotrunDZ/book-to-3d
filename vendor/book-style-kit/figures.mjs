// book-style/kit/figures.mjs — Refined 7-head archival matte mannequin (smooth shoulders, visible brows, natural hair)
import { createRoleMaterial } from './materials.mjs';
import { createContactShadow } from './shell.mjs';

export const EXPRESSIONS = ['neutral', 'slight_smile', 'laugh', 'concern', 'attentive'];
export const FORBIDDEN_FEATURES = ['pupil_highlight', 'eyelashes', 'wrinkles', 'teeth', 'photo_texture'];

export function createArchivalFigure(THREE, {
  id = 'figure.anon',
  era = 'C',
  height = 1.72,
  skinIndex = 1,
  hairIndex = 2,
  clothesRole = 'fabric.suit',
  glasses = false,
  expression = 'neutral',
  posture = 'stand', // 'stand' | 'stand_desk' | 'sit'
  hairStyle = 'parted', // 'parted' | 'swept'
  nameTag = null
} = {}) {
  if (!EXPRESSIONS.includes(expression)) throw new Error(`Unsupported expression: ${expression}`);
  const root = new THREE.Group();
  root.name = id;
  root.userData = {
    semanticId: id,
    era,
    expression,
    posture,
    headsTall: 7,
    features: ['eyes_dot_or_oval', 'brows_short_stroke', 'mouth_short_line_or_arc', 'nose_bridge_optional', 'ears_simple'],
    forbiddenFeatures: []
  };

  const skinMat = createRoleMaterial(THREE, 'figure.skin', era, { paletteIndex: skinIndex, noProcedural: true });
  const hairMat = createRoleMaterial(THREE, 'figure.hair', era, { paletteIndex: hairIndex, noProcedural: true });
  const featMat = createRoleMaterial(THREE, 'figure.feature', era, { noProcedural: true });
  // Enable subtle woven wool twill micro-grain on suit/casual jackets (eliminates smooth clay-like fabric!)
  const suitMat = createRoleMaterial(THREE, clothesRole, era);
  // Same-fabric tailored lapels matching jacket color (NEVER mismatched high-contrast chest shields!)
  const lapelMat = suitMat.clone();
  lapelMat.roughness = Math.max(0.55, (suitMat.roughness || 0.8) - 0.08);
  const trouserMat = createRoleMaterial(THREE, 'fabric.suit', era);
  const shirtMat = createRoleMaterial(THREE, 'fabric.shirt', era, { noProcedural: true });
  const shoeMat = createRoleMaterial(THREE, 'rubber.black', era, { noProcedural: true });

  const s = height / 1.72;
  const hipY = posture === 'sit' ? 0.50 * s : 0.84 * s;
  const torsoH = 0.50 * s;
  const shoulderY = hipY + torsoH;

  // --- 1. Legs & Shoes ---
  for (const side of [-1, 1]) {
    if (posture === 'sit') {
      const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.066 * s, 0.28 * s, 8, 14), trouserMat);
      thigh.rotation.x = Math.PI / 2;
      thigh.position.set(side * 0.088 * s, hipY, 0.15 * s);
      thigh.castShadow = true;
      root.add(thigh);

      const shin = new THREE.Mesh(new THREE.CapsuleGeometry(0.050 * s, 0.36 * s, 8, 14), trouserMat);
      shin.position.set(side * 0.088 * s, 0.25 * s, 0.30 * s);
      shin.castShadow = true;
      root.add(shin);

      const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.086 * s, 0.052 * s, 0.17 * s), shoeMat);
      shoe.position.set(side * 0.088 * s, 0.026 * s, 0.34 * s);
      root.add(shoe);
    } else {
      const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.062 * s, 0.74 * s, 8, 14), trouserMat);
      leg.position.set(side * 0.084 * s, 0.46 * s, 0);
      leg.castShadow = true;
      root.add(leg);

      const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.088 * s, 0.052 * s, 0.18 * s), shoeMat);
      shoe.position.set(side * 0.084 * s, 0.026 * s, 0.032 * s);
      root.add(shoe);
    }
  }
  if (posture !== 'sit') {
    // Seamless pelvis/jacket-hem bridge so standing figures never show a floating gap between jacket and trouser tops!
    const pelvis = new THREE.Mesh(new THREE.CylinderGeometry(0.142 * s, 0.140 * s, 0.14 * s, 28), trouserMat);
    pelvis.scale.set(1.06, 1.0, 0.62);
    pelvis.position.set(0, hipY - 0.02 * s, 0);
    pelvis.castShadow = true;
    root.add(pelvis);
  }

  // --- 2. Refined 7-Head Tailored Jacket Silhouette (48 radial segments => smooth curved shoulders, zero low-poly faceting!) ---
  const torsoPts = [
    new THREE.Vector2(0.001, 0.000),
    new THREE.Vector2(0.122 * s, 0.015 * s),
    new THREE.Vector2(0.130 * s, 0.160 * s),
    new THREE.Vector2(0.150 * s, 0.355 * s),
    new THREE.Vector2(0.156 * s, 0.435 * s),
    new THREE.Vector2(0.150 * s, 0.468 * s),
    new THREE.Vector2(0.136 * s, 0.494 * s),
    new THREE.Vector2(0.110 * s, 0.508 * s),
    new THREE.Vector2(0.080 * s, 0.516 * s),
    new THREE.Vector2(0.044 * s, 0.522 * s),
    new THREE.Vector2(0.001, 0.522 * s)
  ];
  const torso = new THREE.Mesh(new THREE.LatheGeometry(torsoPts, 48), suitMat);
  torso.scale.set(1.22, 1.0, 0.64);
  torso.position.set(0, hipY, 0);
  torso.castShadow = true;
  root.add(torso);

  // Layered tailored jacket front + folded shirt collar points + dimensional notched lapels + tie (NO pasted flat decals!)
  const shirtChest = new THREE.Mesh(new THREE.CylinderGeometry(0.044 * s, 0.018 * s, 0.165 * s, 18), shirtMat);
  shirtChest.scale.set(1.06, 1.0, 0.38);
  shirtChest.position.set(0, shoulderY - 0.072 * s, 0.098 * s);
  root.add(shirtChest);

  // Sculpted folded dress-shirt collar tabs flanking the neck
  for (const side of [-1, 1]) {
    const tab = new THREE.Mesh(new THREE.BoxGeometry(0.036 * s, 0.026 * s, 0.010 * s), shirtMat);
    tab.position.set(side * 0.026 * s, shoulderY + 0.008 * s, 0.064 * s);
    tab.rotation.set(0.22, side * -0.45, side * -0.32);
    root.add(tab);
  }

  // Raised tailored wool jacket front panels with crisp notched lapels
  for (const side of [-1, 1]) {
    const lapelShape = new THREE.Shape();
    lapelShape.moveTo(0, 0);
    lapelShape.lineTo(side * 0.044 * s, 0.065 * s);
    lapelShape.lineTo(side * 0.054 * s, 0.125 * s);
    lapelShape.lineTo(side * 0.040 * s, 0.135 * s);
    lapelShape.lineTo(side * 0.050 * s, 0.172 * s);
    lapelShape.lineTo(side * 0.018 * s, 0.190 * s);
    lapelShape.lineTo(side * 0.005 * s, 0.145 * s);
    lapelShape.closePath();
    const lGeo = new THREE.ExtrudeGeometry(lapelShape, { depth: 0.014 * s, bevelEnabled: true, bevelThickness: 0.0035 * s, bevelSize: 0.0035 * s, bevelSegments: 3 });
    const lapel = new THREE.Mesh(lGeo, lapelMat);
    lapel.position.set(side * 0.006 * s, shoulderY - 0.172 * s, 0.100 * s);
    lapel.rotation.y = side * -0.22;
    lapel.castShadow = true;
    root.add(lapel);
  }

  if (clothesRole === 'fabric.suit') {
    const tieMat = createRoleMaterial(THREE, 'wall.brick', era, { noProcedural: true });
    const knot = new THREE.Mesh(new THREE.BoxGeometry(0.019 * s, 0.020 * s, 0.012 * s), tieMat);
    knot.position.set(0, shoulderY - 0.006 * s, 0.111 * s);
    knot.rotation.z = Math.PI / 4;
    root.add(knot);
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.023 * s, 0.128 * s, 0.008 * s), tieMat);
    blade.position.set(0, shoulderY - 0.082 * s, 0.110 * s);
    root.add(blade);
  }

  // --- 3. Smooth Sloped Tailored Shoulders, Articulated Sleeves & Grounded Tapered Hands (ZERO desk clipping!) ---
  for (const side of [-1, 1]) {
    // High-subdivision tucked shoulder cap blending jacket smoothly into sleeve (zero angular low-poly silhouette!)
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.039 * s, 28, 22), suitMat);
    cap.scale.set(0.86, 0.94, 0.88);
    cap.position.set(side * 0.148 * s, shoulderY - 0.056 * s, -0.004 * s);
    cap.castShadow = true;
    root.add(cap);

    const armCurve = posture === 'sit'
      ? new THREE.CatmullRomCurve3([
          new THREE.Vector3(side * 0.148 * s, shoulderY - 0.058 * s, -0.004 * s),
          new THREE.Vector3(side * 0.174 * s, shoulderY - 0.186 * s, 0.068 * s),
          new THREE.Vector3(side * 0.142 * s, shoulderY - 0.210 * s, 0.258 * s + (side === 1 ? 0.016 * s : 0))
        ])
      : posture === 'stand_desk'
        ? (side === -1
            // Left arm rests cleanly above standing desk (zero desk-edge clipping!)
            ? new THREE.CatmullRomCurve3([
                new THREE.Vector3(-0.148 * s, shoulderY - 0.058 * s, -0.004 * s),
                new THREE.Vector3(-0.172 * s, shoulderY - 0.190 * s, 0.052 * s),
                new THREE.Vector3(-0.145 * s, shoulderY - 0.242 * s, 0.228 * s)
              ])
            // Right forearm elevated slightly in a relaxed conversational / keyboard-typing poise
            : new THREE.CatmullRomCurve3([
                new THREE.Vector3(0.148 * s, shoulderY - 0.058 * s, -0.004 * s),
                new THREE.Vector3(0.170 * s, shoulderY - 0.188 * s, 0.064 * s),
                new THREE.Vector3(0.114 * s, shoulderY - 0.228 * s, 0.258 * s)
              ]))
        : new THREE.CatmullRomCurve3([
            new THREE.Vector3(side * 0.148 * s, shoulderY - 0.058 * s, -0.004 * s),
            new THREE.Vector3(side * 0.178 * s, shoulderY - 0.225 * s, 0.015 * s),
            new THREE.Vector3(side * 0.170 * s, shoulderY - 0.365 * s, 0.090 * s)
          ]);
    const sleeve = new THREE.Mesh(new THREE.TubeGeometry(armCurve, 32, 0.036 * s, 20, false), suitMat);
    sleeve.castShadow = true;
    root.add(sleeve);

    const endPt = armCurve.getPoint(1);
    const tangent = armCurve.getTangent(1);
    // Crisp white dress-shirt cuff protruding cleanly past sleeve hem on BOTH seated & standing figures!
    const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.030 * s, 0.033 * s, 0.024 * s, 16), shirtMat);
    cuff.position.copy(endPt).addScaledVector(tangent, 0.011 * s);
    cuff.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), tangent);
    root.add(cuff);

    // Sculpted stylized matte hand (tapered palm + sculpted finger pad + inner thumb, cleanly resting atop desk!)
    const handGroup = new THREE.Group();
    handGroup.position.copy(endPt).addScaledVector(tangent, 0.028 * s);
    const flatFwd = new THREE.Vector3(tangent.x, Math.max(-0.08, tangent.y * 0.25), Math.max(0.45, tangent.z)).normalize();
    handGroup.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), flatFwd);

    const palm = new THREE.Mesh(new THREE.SphereGeometry(0.024 * s, 14, 12), skinMat);
    palm.scale.set(0.96, 0.40, 1.30);
    palm.position.set(0, 0.004 * s, 0.012 * s);
    palm.castShadow = true;
    handGroup.add(palm);

    const fingers = new THREE.Mesh(new THREE.CapsuleGeometry(0.0095 * s, 0.028 * s, 6, 10), skinMat);
    fingers.rotation.x = Math.PI / 2;
    fingers.scale.set(1.55, 1.0, 0.44);
    fingers.position.set(0, 0.002 * s, 0.042 * s);
    fingers.castShadow = true;
    handGroup.add(fingers);

    const thumb = new THREE.Mesh(new THREE.CapsuleGeometry(0.0064 * s, 0.020 * s, 5, 8), skinMat);
    thumb.rotation.set(Math.PI / 2, 0, side * -0.44);
    thumb.position.set(side * -0.023 * s, 0.001 * s, 0.018 * s);
    handGroup.add(thumb);
    root.add(handGroup);
    if (side === 1) root.userData.rightHandGroup = handGroup;
    else root.userData.leftHandGroup = handGroup;
  }

  // --- 4. Slender Matte Tapered Neck & 7-Head Seamless Oval Head (ZERO vertical specular banding or chin crease!) ---
  const neckMat = skinMat.clone();
  neckMat.roughness = 0.88;
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.032 * s, 0.040 * s, 0.070 * s, 28), neckMat);
  neck.position.set(0, shoulderY + 0.040 * s, 0.006 * s);
  neck.castShadow = true;
  root.add(neck);

  const collarRing = new THREE.Mesh(new THREE.CylinderGeometry(0.042 * s, 0.056 * s, 0.028 * s, 20), shirtMat);
  collarRing.position.set(0, shoulderY + 0.014 * s, 0.006 * s);
  root.add(collarRing);

  const headGroup = new THREE.Group();
  headGroup.position.set(0, shoulderY + 0.156 * s, 0.012 * s);
  headGroup.scale.setScalar(0.83);
  if (posture === 'sit' || posture === 'stand_desk') headGroup.rotation.x = 0.04;

  // Seamless sculpted sphere oval head rotated so UV seam sits at rear (-Z), eliminating lower-chin pinch crease!
  const headGeo = new THREE.SphereGeometry(0.094 * s, 36, 28);
  const posAttr = headGeo.attributes.position;
  for (let i = 0; i < posAttr.count; i++) {
    let x = posAttr.getX(i);
    let y = posAttr.getY(i);
    let z = posAttr.getZ(i);
    // Gentle oval taper at chin while staying 100% smooth
    const yNorm = y / (0.094 * s);
    const jawScale = yNorm < 0 ? 1.0 - 0.16 * Math.pow(-yNorm, 1.4) : 1.0 + 0.02 * Math.sin(yNorm * Math.PI);
    x *= 0.96 * jawScale;
    y *= 1.15;
    z *= 1.01 * (yNorm < -0.2 ? 0.94 : 1.0);
    posAttr.setXYZ(i, x, y, z);
  }
  headGeo.computeVertexNormals();
  const head = new THREE.Mesh(headGeo, skinMat);
  head.rotation.y = Math.PI / 2; // Put sphere seam at the back/side, never front chin!
  head.castShadow = true;
  headGroup.add(head);

  // Sculpted natural side-parted hair (NO bowl/beanie brim line across the forehead! Tapered sideburns meet the ears!)
  // 1. Rear & crown cranium coverage tucked behind the open hairline (solid crown coverage, receiveShadow=false prevents two-tone dark hair seam!)
  const hairRear = new THREE.Mesh(new THREE.SphereGeometry(0.095 * s, 32, 24), hairMat);
  hairRear.scale.set(1.00, 1.02, 0.96);
  hairRear.position.set(0, 0.032 * s, -0.020 * s);
  hairRear.castShadow = true;
  hairRear.receiveShadow = false;
  headGroup.add(hairRear);

  // 2. Open-bottom upper-dome combed side-part sweep tapered closely to forehead contour (soft hairline, zero overhanging shadow ledge!)
  const mainSweep = new THREE.Mesh(new THREE.SphereGeometry(0.072 * s, 28, 18, 0, Math.PI * 2, 0, Math.PI * 0.58), hairMat);
  mainSweep.scale.set(1.20, 0.50, 1.04);
  mainSweep.position.set(hairStyle === 'swept' ? 0.014 * s : 0.017 * s, 0.072 * s, -0.002 * s);
  mainSweep.rotation.set(0.10, -0.10, -0.18);
  mainSweep.castShadow = false;
  mainSweep.receiveShadow = false;
  headGroup.add(mainSweep);

  // 3. Open-bottom opposite-side combed lock framing the side part cleanly with zero self-shadow undercut
  const minorLock = new THREE.Mesh(new THREE.SphereGeometry(0.058 * s, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.58), hairMat);
  minorLock.scale.set(1.02, 0.52, 1.04);
  minorLock.position.set(-0.046 * s, 0.068 * s, -0.002 * s);
  minorLock.rotation.set(0.08, 0.14, 0.30);
  minorLock.castShadow = false;
  minorLock.receiveShadow = false;
  headGroup.add(minorLock);

  // 4. Tapered side-hair & sideburns flowing naturally down to meet the tops/fronts of the ears!
  for (const side of [-1, 1]) {
    const sidePad = new THREE.Mesh(new THREE.SphereGeometry(0.050 * s, 20, 16), hairMat);
    sidePad.scale.set(0.55, 1.15, 1.12);
    sidePad.position.set(side * 0.076 * s, 0.044 * s, -0.018 * s);
    sidePad.receiveShadow = false;
    headGroup.add(sidePad);

    const sideburn = new THREE.Mesh(new THREE.CapsuleGeometry(0.0095 * s, 0.036 * s, 6, 10), hairMat);
    sideburn.scale.set(0.62, 1.0, 1.15);
    sideburn.position.set(side * 0.084 * s, 0.016 * s, 0.004 * s);
    sideburn.rotation.x = 0.08;
    sideburn.receiveShadow = false;
    headGroup.add(sideburn);
  }

  // Gentle nose bridge + simplified features strictly following STYLE_CONTROL §5 (clearly visible ears & brows!)
  const nose = new THREE.Mesh(new THREE.BoxGeometry(0.012 * s, 0.028 * s, 0.016 * s), skinMat);
  nose.position.set(0, -0.006 * s, 0.091 * s);
  nose.rotation.x = -0.14;
  headGroup.add(nose);

  const zFace = 0.090 * s;
  for (const side of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.0062 * s, 10, 10), featMat);
    eye.scale.set(1.12, 0.92, 0.45);
    eye.position.set(side * 0.032 * s, 0.010 * s, zFace);
    headGroup.add(eye);

    // Clearly visible short-stroke eyebrows seated cleanly ABOVE the glasses rim!
    const brow = new THREE.Mesh(new THREE.CapsuleGeometry(0.0034 * s, 0.024 * s, 4, 10), featMat);
    brow.rotation.z = Math.PI / 2 + (expression === 'concern' ? side * 0.16 : side * -0.05);
    brow.position.set(side * 0.032 * s, 0.038 * s + (expression === 'attentive' ? 0.004 * s : 0), zFace + 0.003 * s);
    headGroup.add(brow);

    // Clearly visible sculpted simple ears protruding naturally at cheek level
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.018 * s, 14, 12), skinMat);
    ear.scale.set(0.54, 1.22, 0.74);
    ear.position.set(side * 0.092 * s, -0.002 * s, 0.002 * s);
    ear.rotation.y = side * -0.22;
    headGroup.add(ear);
  }

  const mouth = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.0028 * s, (expression === 'laugh' ? 0.030 : 0.022) * s, 4, 10),
    featMat
  );
  mouth.rotation.z = Math.PI / 2 + (expression === 'slight_smile' ? 0.06 : 0);
  mouth.position.set(0, -0.042 * s, zFace - 0.005 * s);
  headGroup.add(mouth);

  if (glasses) {
    const gMat = createRoleMaterial(THREE, 'figure.glasses', era, { noProcedural: true });
    for (const side of [-1, 1]) {
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.021 * s, 0.0022 * s, 8, 22), gMat);
      rim.position.set(side * 0.032 * s, 0.010 * s, zFace + 0.008 * s);
      headGroup.add(rim);
      // Slender eyeglass temple arm extending cleanly from outer rim back over top of ear!
      const armCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(side * 0.052 * s, 0.012 * s, zFace + 0.007 * s),
        new THREE.Vector3(side * 0.086 * s, 0.014 * s, 0.042 * s),
        new THREE.Vector3(side * 0.092 * s, 0.012 * s, 0.002 * s),
        new THREE.Vector3(side * 0.090 * s, 0.002 * s, -0.016 * s)
      ]);
      headGroup.add(new THREE.Mesh(new THREE.TubeGeometry(armCurve, 12, 0.0018 * s, 6, false), gMat));
    }
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.022 * s, 0.0024 * s, 0.0024 * s), gMat);
    bridge.position.set(0, 0.012 * s, zFace + 0.008 * s);
    headGroup.add(bridge);
  }

  root.add(headGroup);
  root.add(createContactShadow(THREE, 0.44 * s, 0.44 * s, 0.25));
  root.userData.headGroup = headGroup;
  if (nameTag) root.userData.nameTag = nameTag;
  return root;
}
