// book-style/kit/lights.mjs — Archival renderer setup & Kelvin light rigs
import { LIGHT_RIGS, ARCHIVAL_RENDER } from './tokens.mjs';

export function kelvinToHex(kelvin) {
  const temp = Math.max(1500, Math.min(12000, kelvin)) / 100;
  let r, g, b;
  if (temp <= 66) {
    r = 255;
    g = 99.4708025861 * Math.log(temp) - 161.1195681661;
    b = temp <= 19 ? 0 : 138.5177312231 * Math.log(temp - 10) - 305.0447927307;
  } else {
    r = 329.698727446 * Math.pow(temp - 60, -0.1332047592);
    g = 288.1221695283 * Math.pow(temp - 60, -0.0755148492);
    b = 255;
  }
  const clamp = v => Math.max(0, Math.min(255, Math.round(v)));
  return '#' + [clamp(r), clamp(g), clamp(b)].map(v => v.toString(16).padStart(2, '0')).join('');
}

export function configureRenderer(THREE, renderer) {
  if (THREE.ColorManagement) THREE.ColorManagement.enabled = true;
  if ('outputColorSpace' in renderer && THREE.SRGBColorSpace) {
    renderer.outputColorSpace = THREE.SRGBColorSpace;
  }
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = ARCHIVAL_RENDER.exposure;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  return renderer;
}

export function getLightRigSpec(settingType, era = 'C') {
  const group = LIGHT_RIGS[settingType] || LIGHT_RIGS.office_study;
  return group[era] || group.default || Object.values(group)[0];
}

export function createLightRig(THREE, scene, settingType, era = 'C') {
  const spec = getLightRigSpec(settingType, era);
  const rigGroup = new THREE.Group();
  rigGroup.name = `light_rig.${settingType}.${era}`;

  const hemiSky = new THREE.Color(kelvinToHex(spec.fill?.temp_K || 5800));
  // Richer Kodachrome shadow contrast: trimmed ambient with warm desk bounce so lamp pools & cast shadows pop!
  const hemiGround = new THREE.Color('#6D6052');
  const hemi = new THREE.HemisphereLight(hemiSky, hemiGround, Math.max(0.58, Math.min(0.70, (spec.ambient || 0.85) - 0.16)));
  rigGroup.add(hemi);

  const key = new THREE.DirectionalLight(new THREE.Color(kelvinToHex(spec.key.temp_K)), (spec.key.rel || 1.0) * 2.38);
  key.position.set(2.3, 3.7, 2.3);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.bias = -0.00015;
  key.shadow.normalBias = 0.024;
  key.shadow.radius = 3.6;
  key.shadow.camera.near = 0.5;
  key.shadow.camera.far = 11;
  key.shadow.camera.left = -2.6;
  key.shadow.camera.right = 2.6;
  key.shadow.camera.top = 2.6;
  key.shadow.camera.bottom = -2.6;
  rigGroup.add(key);

  if (spec.fill) {
    const fill = new THREE.DirectionalLight(new THREE.Color(kelvinToHex(spec.fill.temp_K)), (spec.fill.rel || 0.45) * 0.96);
    fill.position.set(-2.6, 2.0, 2.0);
    rigGroup.add(fill);
  }

  // Gentle soft low-front desk bounce (lifts figure lower-jaw/chin normals evenly without local hotspots!)
  const bounceFill = new THREE.DirectionalLight(new THREE.Color('#EFE4D2'), 0.42);
  bounceFill.position.set(0.2, 0.72, 2.8);
  rigGroup.add(bounceFill);

  // Crisp metallic specular rim kicker so brushed aluminum hardware, rails & levers catch specular sheen!
  const rimLight = new THREE.DirectionalLight(new THREE.Color(kelvinToHex(settingType === 'campus_interior' ? 6200 : 5600)), settingType === 'campus_interior' ? 1.25 : 0.65);
  rimLight.position.set(-0.7, 2.4, -2.5);
  rigGroup.add(rimLight);

  // Distinct Kodachrome warm-tungsten desk pool vs. cool window daylight contrast (STYLE_CONTROL §6.3, §6.4)
  const isCampus = settingType === 'campus_interior';
  const deskPool = new THREE.SpotLight(
    new THREE.Color(kelvinToHex(isCampus ? 5400 : (era === 'A' || era === 'B' ? 2750 : 2800))),
    isCampus ? 1.75 : 3.55,
    4.6,
    Math.PI / 3.3,
    0.66,
    1.30
  );
  deskPool.position.set(isCampus ? 0.25 : -0.74, 1.48, 0.02);
  deskPool.target.position.set(isCampus ? 0.04 : -0.16, 0.76, 0.04);
  rigGroup.add(deskPool);
  rigGroup.add(deskPool.target);

  scene.add(rigGroup);
  return { rigGroup, spec, key, hemi, deskPool };
}
