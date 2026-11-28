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

  const isCampus = settingType === 'campus_interior';
  const isLab = settingType === 'lab_machine_room';
  const hasDeskLamp = !isCampus && !isLab;

  const hemiSky = new THREE.Color(kelvinToHex(spec.fill?.temp_K || 5800));
  // Archival Kodachrome film chiaroscuro: low ambient on lamp-lit rooms so warm lamp pools & right-side shadows truly breathe!
  const hemiGround = new THREE.Color(isLab || isCampus ? '#565A5F' : '#423A32');
  const hemiIntensity = hasDeskLamp ? 0.30 : (isLab ? 0.44 : 0.40);
  const hemi = new THREE.HemisphereLight(hemiSky, hemiGround, hemiIntensity);
  rigGroup.add(hemi);

  // Key directional light moderated on lamp-lit desks so practical desk lamps drive genuine chiaroscuro falloff!
  const keyMult = hasDeskLamp ? 1.78 : (isLab ? 2.45 : 2.65);
  const key = new THREE.DirectionalLight(new THREE.Color(kelvinToHex(spec.key.temp_K)), (spec.key.rel || 1.0) * keyMult);
  key.position.set(hasDeskLamp ? 1.8 : 2.2, 3.6, 2.2);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.bias = -0.00015;
  key.shadow.normalBias = 0.024;
  key.shadow.radius = 3.2;
  key.shadow.camera.near = 0.5;
  key.shadow.camera.far = 11;
  key.shadow.camera.left = -2.6;
  key.shadow.camera.right = 2.6;
  key.shadow.camera.top = 2.6;
  key.shadow.camera.bottom = -2.6;
  rigGroup.add(key);

  if (spec.fill) {
    const fill = new THREE.DirectionalLight(
      new THREE.Color(kelvinToHex(Math.min(7400, (spec.fill.temp_K || 5800) + 500))),
      (spec.fill.rel || 0.45) * (hasDeskLamp ? 0.52 : 0.68)
    );
    fill.position.set(-2.5, 2.1, 1.8);
    rigGroup.add(fill);
  }

  // Gentle soft low-front desk bounce (keeps figure chins clean without washing out deep tabletop shadows!)
  const bounceFill = new THREE.DirectionalLight(new THREE.Color(isLab ? '#E4E8EC' : '#EFE4D2'), 0.28);
  bounceFill.position.set(0.2, 0.72, 2.8);
  rigGroup.add(bounceFill);

  // Oblique grazing window daylight kicker from right-rear (prevents straight-back mirror glare blowout on horizontal metal tracks!)
  const rimLight = new THREE.DirectionalLight(new THREE.Color(kelvinToHex(isCampus ? 6600 : 6200)), isCampus ? 0.92 : (isLab ? 0.95 : 0.90));
  rimLight.position.set(isCampus ? 2.5 : 0.65, 2.2, -2.1);
  rigGroup.add(rimLight);

  // Motivated lighting ONLY: smooth satin tungsten 2600K pool aimed toward workspace (zero foreground wood hotspot!)
  const deskPool = new THREE.SpotLight(
    new THREE.Color(kelvinToHex(hasDeskLamp ? 2600 : (isLab ? 5200 : 5600))),
    hasDeskLamp ? 3.85 : (isLab ? 1.35 : 1.45),
    hasDeskLamp ? 4.4 : 5.2,
    hasDeskLamp ? Math.PI / 3.8 : Math.PI / 2.3,
    hasDeskLamp ? 0.86 : 0.92,
    hasDeskLamp ? 1.50 : 1.20
  );
  deskPool.position.set(hasDeskLamp ? -0.68 : 0.12, hasDeskLamp ? 1.52 : 2.40, hasDeskLamp ? -0.14 : 0.15);
  deskPool.target.position.set(hasDeskLamp ? -0.18 : 0.04, 0.76, hasDeskLamp ? -0.02 : 0.04);
  rigGroup.add(deskPool);
  rigGroup.add(deskPool.target);

  scene.add(rigGroup);
  return { rigGroup, spec, key, hemi, deskPool };
}
