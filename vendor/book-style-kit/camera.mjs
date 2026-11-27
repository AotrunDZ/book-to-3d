// book-style/kit/camera.mjs — Preset beat camera grammar (from STYLE_CONTROL §4)
import { CAMERA_SPEC } from './tokens.mjs';

export function validateShotParams(shotType, params) {
  const spec = CAMERA_SPEC.shots[shotType];
  if (!spec) throw new Error(`Unknown shot type: ${shotType}`);
  const roll = params.roll_deg ?? 0;
  if (roll !== 0) throw new Error(`Camera roll must be 0, got ${roll}`);
  if (params.fov_deg < spec.fov_deg[0] || params.fov_deg > spec.fov_deg[1]) {
    throw new Error(`FOV ${params.fov_deg} out of bounds [${spec.fov_deg}] for ${shotType}`);
  }
  if (params.pitch_deg < spec.pitch_deg[0] || params.pitch_deg > spec.pitch_deg[1]) {
    throw new Error(`Pitch ${params.pitch_deg} out of bounds [${spec.pitch_deg}] for ${shotType}`);
  }
  if (params.distance_m !== undefined && (params.distance_m < spec.distance_m[0] || params.distance_m > spec.distance_m[1])) {
    throw new Error(`Distance ${params.distance_m} out of bounds [${spec.distance_m}] for ${shotType}`);
  }
  return true;
}

export class CameraDirector {
  constructor(THREE, camera, { captureMode = false, reducedMotion = false } = {}) {
    this.THREE = THREE;
    this.camera = camera;
    this.captureMode = captureMode;
    this.reducedMotion = reducedMotion;
    this.currentPos = new THREE.Vector3(0, 1.25, 1.8);
    this.targetPos = this.currentPos.clone();
    this.currentLook = new THREE.Vector3(0, 0.82, 0);
    this.targetLook = this.currentLook.clone();
    this.targetFov = 41;
    this.parallax = { x: 0, y: 0 };
  }

  setPointerNormalized(nx, ny) {
    if (this.captureMode || this.reducedMotion) {
      this.parallax.x = 0;
      this.parallax.y = 0;
      return;
    }
    const maxRad = (CAMERA_SPEC.pointer_parallax_max_deg * Math.PI) / 180;
    this.parallax.x = Math.max(-1, Math.min(1, nx)) * maxRad;
    this.parallax.y = Math.max(-1, Math.min(1, ny)) * maxRad;
  }

  applyBeatShot(shotType, params, { pos, lookAt, immediate = false } = {}) {
    validateShotParams(shotType, params);
    const nextPos = new this.THREE.Vector3(...pos);
    const nextLook = new this.THREE.Vector3(...lookAt);
    const dist = this.currentPos.distanceTo(nextPos);
    const hardCut = immediate || this.reducedMotion || dist > CAMERA_SPEC.max_glide_distance_m;

    this.targetPos.copy(nextPos);
    this.targetLook.copy(nextLook);
    this.targetFov = params.fov_deg;

    if (hardCut) {
      this.currentPos.copy(nextPos);
      this.currentLook.copy(nextLook);
      this.camera.fov = this.targetFov;
      this.camera.updateProjectionMatrix();
      this.syncCamera();
    }
    return { hardCut, dist };
  }

  update(dt) {
    const alpha = 1 - Math.exp(-CAMERA_SPEC.glide_rate_per_s * Math.min(dt, 0.1));
    this.currentPos.lerp(this.targetPos, alpha);
    this.currentLook.lerp(this.targetLook, alpha);
    if (Math.abs(this.camera.fov - this.targetFov) > 0.05) {
      this.camera.fov += (this.targetFov - this.camera.fov) * alpha;
      this.camera.updateProjectionMatrix();
    }
    this.syncCamera();
  }

  syncCamera() {
    this.camera.position.copy(this.currentPos);
    const look = this.currentLook.clone();
    if (!this.captureMode && !this.reducedMotion) {
      look.x += Math.sin(this.parallax.x) * 0.6;
      look.y -= Math.sin(this.parallax.y) * 0.35;
    }
    this.camera.lookAt(look);
    this.camera.rotation.z = 0;
  }
}
