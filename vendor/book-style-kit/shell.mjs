// book-style/kit/shell.mjs — Stable semantic object shells & radial feathered soft contact shadows
let radialShadowTex = null;

function getRadialShadowTexture(THREE) {
  if (typeof document === 'undefined') return null;
  if (radialShadowTex) return radialShadowTex;
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 12, 64, 64, 62);
  g.addColorStop(0, 'rgba(26, 22, 18, 0.85)');
  g.addColorStop(0.55, 'rgba(26, 22, 18, 0.42)');
  g.addColorStop(1, 'rgba(26, 22, 18, 0.0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  radialShadowTex = new THREE.CanvasTexture(c);
  return radialShadowTex;
}

export function createSemanticShell(THREE, semanticId, meta = {}) {
  const group = new THREE.Group();
  group.name = semanticId;
  group.userData = { semanticId, ...meta };
  return group;
}

export function replaceShellSubtree(shell, newChild) {
  while (shell.children.length > 0) {
    shell.remove(shell.children[0]);
  }
  if (newChild) shell.add(newChild);
  return shell;
}

export function createContactShadow(THREE, width = 0.5, depth = 0.5, opacity = 0.32) {
  const geo = new THREE.PlaneGeometry(width, depth);
  const map = getRadialShadowTexture(THREE);
  const mat = new THREE.MeshBasicMaterial({
    color: new THREE.Color('#1F1B17'),
    map,
    transparent: true,
    opacity,
    depthWrite: false
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = 0.0015;
  mesh.userData = { contactShadow: true };
  return mesh;
}
