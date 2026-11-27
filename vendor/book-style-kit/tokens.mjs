// book-style/kit/tokens.mjs — Archival style tokens loader (browser & Node compatible)
export const STYLE_NAME = 'archival';
export const STYLE_CONTROL_VERSION = '1.0';
export const KIT_VERSION = '1';

export const ERA_BANDS = {
  A: { years: [1950, 1969], neutrals: ['#E6DFCF', '#C9CECC', '#B9C2B4', '#C4C8C3'], accents: ['#C23D2D', '#F5A431', '#2F5D46', '#2F4E73'] },
  B: { years: [1970, 1989], neutrals: ['#D8CDB8', '#CFC6B3', '#E2D9C6', '#6B4F3A'], accents: ['#B03A2E', '#FFB347', '#3E6E5A'] },
  C: { years: [1990, 2009], neutrals: ['#BFC3C7', '#D3D5D6', '#8D939A', '#5D6570'], accents: ['#2F5F8F', '#C0392B', '#D9A441'] },
  D: { years: [2010, 2020], neutrals: ['#ECEBE6', '#DAD8D2', '#A9A8A3', '#3A3C40'], accents: ['#D0473A', '#3F74B5', '#E2B33C', '#4C9A5B'] }
};

export const MATERIAL_ROLES = {
  'wall.plaster': { eras: { A: '#E6DFCF', B: '#E2D9C6', C: '#D3D5D6', D: '#ECEBE6' }, rough: [0.85, 0.95], metal: [0, 0] },
  'wall.brick': { eras: { A: '#C4C8C3', B: '#B9826A', C: '#A9A8A3', D: '#9C6B57' }, rough: [0.85, 0.95], metal: [0, 0] },
  'wall.panel_wood': { eras: { A: '#8F5D34', B: '#6E4A2C', C: '#9C7A55', D: '#CDB08A' }, rough: [0.5, 0.7], metal: [0, 0.03] },
  'wall.glass': { eras: { A: '#B9C7CF', B: '#B9C7CF', C: '#B9C7CF', D: '#C9D6DC' }, rough: [0.05, 0.15], metal: [0, 0], opacity: 0.45 },
  'floor.linoleum': { eras: { A: '#9AA39A', B: '#A8916E', C: '#9A9EA2', D: '#A8ACAE' }, rough: [0.5, 0.7], metal: [0, 0] },
  'floor.wood': { all: '#7A5230', rough: [0.45, 0.65], metal: [0, 0.02] },
  'floor.carpet': { eras: { A: '#6E3B33', B: '#6B4F3A', C: '#5D6570', D: '#7B7C80' }, rough: [0.95, 1.0], metal: [0, 0] },
  'floor.concrete': { all: '#A9A8A3', rough: [0.8, 0.95], metal: [0, 0] },
  'floor.stone': { all: '#8E8C86', rough: [0.7, 0.9], metal: [0, 0] },
  'ceiling.tile': { all: '#E3E0D6', rough: [0.9, 1.0], metal: [0, 0] },
  'wood.varnished': { variants: { light: '#B98A57', medium: '#9E6C3B', dark: '#6E4A2C' }, rough: [0.42, 0.56], metal: [0.02, 0.04], grain: 'wood' },
  'wood.raw': { all: '#A88B67', rough: [0.72, 0.84], metal: [0, 0.02], grain: 'wood' },
  'metal.painted_steel': { eras: { A: '#44535E', B: '#8A8F94', C: '#7E858C', D: '#3A3C40' }, rough: [0.48, 0.6], metal: [0.32, 0.45], grain: 'hammered' },
  'metal.brushed': { all: '#BCC4C8', rough: [0.3, 0.42], metal: [0.5, 0.72], grain: 'brushed' },
  'metal.brass': { all: '#CFA04B', rough: [0.3, 0.4], metal: [0.75, 0.85] },
  'metal.chrome': { all: '#D6D8D9', rough: [0.12, 0.25], metal: [0.85, 0.95] },
  'plastic.bakelite': { all: '#23201D', rough: [0.32, 0.44], metal: [0.06, 0.06] },
  'plastic.beige': { eras: { A: '#D9CFB8', B: '#D9CFB8', C: '#D6CDB9', D: '#DAD8D2' }, rough: [0.45, 0.6], metal: [0, 0] },
  'plastic.silver': { eras: { A: '#BCC4C8', B: '#C2C6CA', C: '#C7CBD0', D: '#B8BCC0' }, rough: [0.3, 0.45], metal: [0.3, 0.6] },
  'plastic.matte_black': { all: '#222326', rough: [0.55, 0.75], metal: [0, 0.05] },
  'plastic.colored': { eras: { A: '#C23D2D', B: '#B03A2E', C: '#2F5F8F', D: '#D0473A' }, rough: [0.4, 0.6], metal: [0, 0] },
  'glass.clear': { all: '#DCE6EA', rough: [0.02, 0.1], metal: [0, 0], opacity: 0.35 },
  'glass.frosted': { all: '#EEF0EE', rough: [0.4, 0.6], metal: [0, 0], opacity: 0.65 },
  'paper.card': { eras: { A: '#F2EBDA', B: '#F1EBDD', C: '#F3F1EA', D: '#F5F3EE' }, rough: [0.86, 0.94], metal: [0, 0], grain: 'paper' },
  'paper.newsprint': { all: '#EDE4CF', rough: [0.9, 0.96], metal: [0, 0], grain: 'paper' },
  'paper.notebook': { all: '#F3EEDF', rough: [0.86, 0.94], metal: [0, 0], grain: 'paper' },
  'paper.photo': { all: '#F0EEE8', rough: [0.25, 0.4], metal: [0, 0] },
  'fabric.suit': { eras: { A: '#3B4552', B: '#5A4A3C', C: '#3A3D44', D: '#2E3138' }, rough: [0.85, 0.95], metal: [0, 0] },
  'fabric.shirt': { all: '#ECE8DE', rough: [0.85, 0.95], metal: [0, 0] },
  'fabric.upholstery': { eras: { A: '#7A2E2A', B: '#9A5B2E', C: '#4A5566', D: '#6E7378' }, rough: [0.9, 1.0], metal: [0, 0] },
  'fabric.cable_braid': { palette: ['#9C3D2E', '#C1913A', '#2F3F73', '#2F5D46', '#2A2622'], rough: [0.8, 0.9], metal: [0, 0] },
  'fabric.casual': { eras: { A: '#6C7A89', B: '#6C7A89', C: '#6C7A89', D: '#8A8F95' }, rough: [0.85, 0.95], metal: [0, 0] },
  'ceramic.white': { all: '#EFEAE0', rough: [0.15, 0.3], metal: [0, 0] },
  'rubber.black': { all: '#2A2826', rough: [0.8, 0.95], metal: [0, 0] },
  'chalkboard': { all: '#2E4537', rough: [0.85, 0.95], metal: [0, 0] },
  'whiteboard': { all: '#EEF0EF', rough: [0.15, 0.3], metal: [0, 0] },
  'go.board': { all: '#D9B36A', rough: [0.4, 0.55], metal: [0, 0] },
  'go.stone_black': { all: '#1E1E1F', rough: [0.2, 0.35], metal: [0, 0] },
  'go.stone_white': { all: '#EDEBE4', rough: [0.2, 0.35], metal: [0, 0] },
  'screen.crt': { eras: { A: '#7CFF9E', B: '#7CFF9E', C: '#DDE8F5', D: '#DDE8F5' }, rough: [0.2, 0.35], metal: [0, 0], emissive_level: 2 },
  'screen.lcd': { eras: { A: '#DDE8F5', B: '#DDE8F5', C: '#DDE8F5', D: '#E6EEF8' }, rough: [0.2, 0.35], metal: [0, 0], emissive_level: 2 },
  'screen.projection': { all: '#ECE7DB', rough: [0.75, 0.9], metal: [0, 0], emissive_level: 2 },
  'light.bulb_tungsten': { all: '#FFD79A', rough: [0.15, 0.25], metal: [0, 0], emissive_level: 1 },
  'light.tube_fluorescent': { all: '#F1F5F0', rough: [0.2, 0.3], metal: [0, 0], emissive_level: 1 },
  'light.panel_led': { all: '#F4F7FA', rough: [0.2, 0.3], metal: [0, 0], emissive_level: 1 },
  'light.indicator': { palette: ['#F5A431', '#C23D2D', '#4E8C57'], rough: [0.25, 0.4], metal: [0, 0], emissive_level: 2 },
  'figure.skin': { palette: ['#F1D3BC', '#D9A982', '#B07A55', '#7B4E34', '#4E3426'], rough: [0.6, 0.8], metal: [0, 0] },
  'figure.hair': { palette: ['#1E1A17', '#3B2A20', '#6B4A30', '#8E8A84', '#C9C4BA'], rough: [0.7, 0.9], metal: [0, 0] },
  'figure.feature': { all: '#3E2F26', rough: [0.8, 0.9], metal: [0, 0] },
  'figure.glasses': { palette: ['#1E1C1B', '#5A4632', '#B8BCC0'], rough: [0.3, 0.5], metal: [0, 0.6] },
  'water': { all: '#4F7B99', rough: [0.05, 0.2], metal: [0, 0] },
  'sky': { all: '#7EA3BE', rough: [0.95, 1.0], metal: [0, 0] },
  'terrain.grass': { all: '#6E8650', rough: [0.9, 1.0], metal: [0, 0] },
  'terrain.sand': { all: '#CDB991', rough: [0.9, 1.0], metal: [0, 0] },
  'foliage': { all: '#4F6B3E', rough: [0.8, 0.95], metal: [0, 0] },
  'stone.old': { all: '#8A8578', rough: [0.8, 0.95], metal: [0, 0] },
  'ink.print': { all: '#2A2622', rough: [0.85, 0.95], metal: [0, 0] },
  'ink.handwriting': { palette: ['#2F4E73', '#2A2622', '#9C3D2E'], rough: [0.85, 0.95], metal: [0, 0] },
  'ink.chalk': { all: '#E8E6DC', rough: [0.9, 1.0], metal: [0, 0] },
  'ink.screen': { all: '#F2F4F6', rough: [0.3, 0.5], metal: [0, 0] }
};

export const LIGHT_RIGS = {
  lab_machine_room: {
    A: { key: { temp_K: 2850, rel: 1.0 }, fill: { temp_K: 6300, rel: 0.45 }, ambient: 0.8 },
    B: { key: { temp_K: 3800, rel: 0.9 }, fill: { temp_K: 2900, rel: 0.5 }, ambient: 0.85 },
    C: { key: { temp_K: 4100, rel: 0.9 }, fill: { temp_K: 6000, rel: 0.4 }, ambient: 0.85 },
    D: { key: { temp_K: 4500, rel: 0.9 }, fill: { temp_K: 6000, rel: 0.5 }, ambient: 0.85 }
  },
  office_study: {
    A: { key: { temp_K: 2900, rel: 1.0 }, fill: { temp_K: 6000, rel: 0.4 }, ambient: 0.8 },
    B: { key: { temp_K: 2900, rel: 1.0 }, fill: { temp_K: 6000, rel: 0.4 }, ambient: 0.8 },
    C: { key: { temp_K: 4500, rel: 1.0 }, fill: { temp_K: 6000, rel: 0.4 }, ambient: 0.8 },
    D: { key: { temp_K: 4500, rel: 1.0 }, fill: { temp_K: 6000, rel: 0.4 }, ambient: 0.8 }
  },
  conference_hall: {
    A: { key: { temp_K: 3200, rel: 1.0 }, fill: { temp_K: 2900, rel: 0.55 }, ambient: 0.75 },
    B: { key: { temp_K: 3200, rel: 1.0 }, fill: { temp_K: 3500, rel: 0.55 }, ambient: 0.75 },
    C: { key: { temp_K: 3200, rel: 1.0 }, fill: { temp_K: 4000, rel: 0.55 }, ambient: 0.75 },
    D: { key: { temp_K: 3200, rel: 1.0 }, fill: { temp_K: 4200, rel: 0.55 }, ambient: 0.75 }
  },
  hotel_room: { default: { key: { temp_K: 2700, rel: 0.9 }, fill: { temp_K: 4200, rel: 0.4 }, ambient: 0.75 } },
  campus_interior: { default: { key: { temp_K: 4500, rel: 0.9 }, fill: { temp_K: 6000, rel: 0.6 }, ambient: 0.9 } },
  match_hall: { default: { key: { temp_K: 5000, rel: 1.0 }, fill: { temp_K: 4000, rel: 0.5 }, ambient: 0.8 } },
  historic_town: { default: { key: { temp_K: 6500, rel: 0.8 }, fill: { temp_K: 2400, rel: 0.4 }, ambient: 0.9 } }
};

export const CAMERA_SPEC = {
  glide_rate_per_s: 4.5,
  max_glide_distance_m: 2.0,
  roll_deg: 0,
  free_orbit: false,
  pointer_parallax_max_deg: 2,
  scene_transition_max_s: 0.6,
  dark_frame_s: 0.15,
  shots: {
    establishing: { eye_m: [1.5, 2.2], distance_m: [4, 9], fov_deg: [46, 52], pitch_deg: [-20, -5] },
    work: { eye_m: [1.15, 1.6], distance_m: [1.5, 3.2], fov_deg: [40, 42], pitch_deg: [-22, -10] },
    insert: { eye_m: [0.5, 2.0], distance_m: [0.4, 0.9], fov_deg: [30, 36], pitch_deg: [-70, -35] },
    pov_seated: { eye_m: [1.15, 1.25], distance_m: [3, 10], fov_deg: [42, 46], pitch_deg: [-8, -2] },
    over_shoulder: { eye_m: [1.35, 1.55], distance_m: [1.2, 2.5], fov_deg: [36, 40], pitch_deg: [-12, -5] },
    exterior: { eye_m: [1.5, 20], distance_m: [2, 100], fov_deg: [40, 50], pitch_deg: [-15, -2] }
  }
};

export const TYPOGRAPHY_ROLES = {
  'type.headline': { A: 'Georgia, serif', B: 'Georgia, serif', C: 'Georgia, serif', D: 'Georgia, serif' },
  'type.body_print': { all: 'Georgia, "Noto Serif SC", serif' },
  'type.typewriter': { all: '"Courier New", monospace' },
  'type.handwriting': { all: 'cursive, Georgia, serif' },
  'type.chalk': { all: 'cursive, Georgia, serif' },
  'type.modern_sans': { C: 'system-ui, sans-serif', D: 'system-ui, sans-serif', forbidden_eras: ['A', 'B'] },
  'type.ui_zh': { all: '"Noto Serif SC", "Songti SC", Georgia, serif' },
  'type.ui_en': { all: 'Georgia, serif' }
};

export const ARCHIVAL_RENDER = {
  exposure: 1.05,
  grain: 0.025,
  vignette_max: 0.09,
  ui: { label_bg: 'rgba(31, 28, 25, 0.78)', label_text: '#F0E5CE' }
};
