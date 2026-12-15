// app/src/chapter/scenes/california-corridor.mjs — Shared Google Mountain View corridor shell (used by both Act III 3D and flight_walk cutscene for 100% spatial & lighting continuity)
import { createRoleMaterial } from '../../../vendor/book-style-kit/index.mjs';

export const CALIFORNIA_PRINTER_POS = [-0.08, 0, -0.35];
export const CALIFORNIA_DRIVE_POS = [-0.54, 0.864, -0.14];
export const CALIFORNIA_DRIVE_ROT_Y = 0.22;
export const CALIFORNIA_CORRIDOR_SHOT_3D = {
  pos: [0.58, 1.16, 1.54],
  lookAt: [-0.02, 0.56, -0.36],
  fov: 42
};

/**
 * Builds the exact enclosed Google Mountain View office corridor + printer alcove.
 * Shared identically between `redmond.mjs` (Shot 3D) and `travel-cutscenes.mjs` (`flight_walk`)
 * so walking down the corridor arrives seamlessly in the exact same architectural room.
 */
export function buildCaliforniaCorridorShell(THREE, era = 'D') {
  const group = new THREE.Group();
  group.name = 'california.corridor_shell';

  const corrFloorMat = createRoleMaterial(THREE, 'floor.linoleum', era);
  const corrWallMat = createRoleMaterial(THREE, 'wall.plaster.study_cool', era);
  const corrTrimMat = createRoleMaterial(THREE, 'metal.painted_steel', era);
  const corrCeilMat = createRoleMaterial(THREE, 'wall.plaster', era, { noProcedural: true });
  const doorWoodMat = createRoleMaterial(THREE, 'wood.varnished.ash_cool', era);
  const metalHandleMat = createRoleMaterial(THREE, 'metal.brushed.machined', era);
  const tileSeamMat = createRoleMaterial(THREE, 'metal.painted_steel', era, { noProcedural: true });
  const frostedGlassMat = new THREE.MeshStandardMaterial({
    color: '#D2DDD6',
    roughness: 0.36,
    metalness: 0.08,
    transparent: true,
    opacity: 0.34
  });
  const lightDiffuserMat = createRoleMaterial(THREE, 'light.bulb_tungsten', era, {
    emissiveIntensity: 0.95
  }).clone();
  lightDiffuserMat.color.set('#F4F1E8');
  lightDiffuserMat.emissive.set('#F2EEE2');

  // Corridor envelope: X in [-1.75, +2.35] (width 4.10m, center +0.30), Z in [-1.56, +7.24] (length 8.80m, center +2.84)
  const cx = 0.30;
  const width = 4.10;
  const zBack = -1.56;
  const length = 8.80;
  const cz = zBack + length * 0.5; // +2.84
  const xLeft = -1.75;
  const xRight = 2.35;

  // Floor
  const corrFloor = new THREE.Mesh(new THREE.BoxGeometry(width + 0.16, 0.08, length + 0.24), corrFloorMat);
  corrFloor.position.set(cx, -0.04, cz);
  corrFloor.receiveShadow = true;
  group.add(corrFloor);

  // Uniform linoleum floor seams every 0.60m (1 InstancedMesh = 1 draw call)
  const seamCount = 15;
  const seamGeo = new THREE.BoxGeometry(width - 0.06, 0.002, 0.008);
  const seamInst = new THREE.InstancedMesh(seamGeo, tileSeamMat, seamCount);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < seamCount; i++) {
    dummy.position.set(cx, 0.001, -1.35 + i * 0.60);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    seamInst.setMatrixAt(i, dummy.matrix);
  }
  seamInst.instanceMatrix.needsUpdate = true;
  group.add(seamInst);

  // Back wall, side walls, and ceiling
  const corrBackWall = new THREE.Mesh(new THREE.BoxGeometry(width + 0.16, 2.90, 0.08), corrWallMat);
  corrBackWall.position.set(cx, 1.45, zBack);
  corrBackWall.receiveShadow = true;
  group.add(corrBackWall);

  const corrLeftWall = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.90, length + 0.24), corrWallMat);
  corrLeftWall.position.set(xLeft, 1.45, cz);
  corrLeftWall.receiveShadow = true;
  group.add(corrLeftWall);

  const corrRightWall = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.90, length + 0.24), corrWallMat);
  corrRightWall.position.set(xRight, 1.45, cz);
  corrRightWall.receiveShadow = true;
  group.add(corrRightWall);

  const corrCeil = new THREE.Mesh(new THREE.BoxGeometry(width + 0.16, 0.08, length + 0.24), corrCeilMat);
  corrCeil.position.set(cx, 2.75, cz);
  group.add(corrCeil);

  // Continuous baseboards along back (cleanly split around the office door jambs so zero z-fighting on door leaf!), left, and right walls
  const backBaseLeft = new THREE.Mesh(new THREE.BoxGeometry(2.90, 0.11, 0.03), corrTrimMat);
  backBaseLeft.position.set(-0.30, 0.055, -1.51);
  const backBaseRight = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.11, 0.03), corrTrimMat);
  backBaseRight.position.set(2.22, 0.055, -1.51);
  const leftBaseboard = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.11, length), corrTrimMat);
  leftBaseboard.position.set(xLeft + 0.045, 0.055, cz);
  const rightBaseboard = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.11, length), corrTrimMat);
  rightBaseboard.position.set(xRight - 0.045, 0.055, cz);
  group.add(backBaseLeft, backBaseRight, leftBaseboard, rightBaseboard);

  // Back-right office door (exact Shot 3D coordinates: x = 1.62, jambs 1.18..2.06, z = -1.50..-1.51)
  const doorFrameTop = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.06, 0.05), corrTrimMat);
  doorFrameTop.position.set(1.62, 1.98, -1.50);
  group.add(doorFrameTop);
  for (const dx of [1.18, 2.06]) {
    const jamb = new THREE.Mesh(new THREE.BoxGeometry(0.06, 2.00, 0.05), corrTrimMat);
    jamb.position.set(dx, 1.00, -1.50);
    group.add(jamb);
  }
  const doorLeaf = new THREE.Mesh(new THREE.BoxGeometry(0.82, 1.94, 0.03), doorWoodMat);
  doorLeaf.position.set(1.62, 0.98, -1.51);
  doorLeaf.receiveShadow = true;
  const handlePlate = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.12, 0.012), metalHandleMat);
  handlePlate.position.set(1.27, 0.96, -1.49);
  const handleLever = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.018, 0.024), metalHandleMat);
  handleLever.position.set(1.31, 0.96, -1.474);
  group.add(doorLeaf, handlePlate, handleLever);

  // Frosted-glass office partition bays lining the hallway forward of the printer nook (z >= +0.18)
  const mullionZs = [0.18, 1.88, 3.58, 5.28, 6.98];
  const mullionGeo = new THREE.BoxGeometry(0.045, 2.66, 0.055);
  const mullionInst = new THREE.InstancedMesh(mullionGeo, corrTrimMat, mullionZs.length * 2);
  let mIdx = 0;
  for (const mz of mullionZs) {
    for (const sx of [xLeft + 0.055, xRight - 0.055]) {
      dummy.position.set(sx, 1.38, mz);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      mullionInst.setMatrixAt(mIdx++, dummy.matrix);
    }
  }
  mullionInst.instanceMatrix.needsUpdate = true;
  group.add(mullionInst);

  const paneZs = [1.03, 2.73, 4.43, 6.13];
  const paneGeo = new THREE.BoxGeometry(0.016, 1.38, 1.54);
  const paneInst = new THREE.InstancedMesh(paneGeo, frostedGlassMat, paneZs.length * 2);
  let pIdx = 0;
  for (const pz of paneZs) {
    for (const sx of [xLeft + 0.050, xRight - 0.050]) {
      dummy.position.set(sx, 1.62, pz);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      paneInst.setMatrixAt(pIdx++, dummy.matrix);
    }
  }
  paneInst.instanceMatrix.needsUpdate = true;
  group.add(paneInst);

  // Horizontal sill & transom rails framing the office glass bays (1 InstancedMesh = 1 draw call)
  const railGeo = new THREE.BoxGeometry(0.036, 0.044, 6.84);
  const railInst = new THREE.InstancedMesh(railGeo, corrTrimMat, 4);
  let rIdx = 0;
  for (const sx of [xLeft + 0.055, xRight - 0.055]) {
    for (const ry of [0.92, 2.32]) {
      dummy.position.set(sx, ry, 3.58);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      railInst.setMatrixAt(rIdx++, dummy.matrix);
    }
  }
  railInst.instanceMatrix.needsUpdate = true;
  group.add(railInst);

  // Repeating recessed ceiling fluorescent light bays along the corridor (2 InstancedMeshes = 2 draw calls)
  const panelZs = [-0.35, 1.55, 3.45, 5.35];
  const bezelGeo = new THREE.BoxGeometry(1.18, 0.024, 0.42);
  const bezelInst = new THREE.InstancedMesh(bezelGeo, corrTrimMat, panelZs.length);
  const diffGeo = new THREE.BoxGeometry(1.10, 0.018, 0.36);
  const diffInst = new THREE.InstancedMesh(diffGeo, lightDiffuserMat, panelZs.length);
  panelZs.forEach((pz, idx) => {
    dummy.position.set(cx, 2.698, pz);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    bezelInst.setMatrixAt(idx, dummy.matrix);
    dummy.position.set(cx, 2.686, pz);
    dummy.updateMatrix();
    diffInst.setMatrixAt(idx, dummy.matrix);
  });
  bezelInst.instanceMatrix.needsUpdate = true;
  diffInst.instanceMatrix.needsUpdate = true;
  group.add(bezelInst, diffInst);

  // Unified archival corridor lights (exact match between cutscene walk and Shot 3D!)
  const corrFill = new THREE.PointLight('#EFECE4', 1.45, 6.8, 1.4);
  corrFill.position.set(0.55, 2.15, 0.95);
  const corrAccent = new THREE.PointLight('#E6D6B8', 0.55, 4.0, 1.6);
  corrAccent.position.set(-0.65, 1.35, 0.65);
  const hallFill = new THREE.PointLight('#EFECE4', 1.15, 7.2, 1.5);
  hallFill.position.set(cx, 2.28, 4.25);
  group.add(corrFill, corrAccent, hallFill);

  return group;
}
