// book-style/kit/world-text.mjs — High-DPI anisotropic world-space typography textures
import { TYPOGRAPHY_ROLES } from './tokens.mjs';

export function resolveFontFamily(typeRole, era = 'C') {
  const spec = TYPOGRAPHY_ROLES[typeRole];
  if (!spec) throw new Error(`Unknown typography role: ${typeRole}`);
  if (spec.forbidden_eras && spec.forbidden_eras.includes(era)) {
    throw new Error(`Typography role ${typeRole} is forbidden in era ${era}`);
  }
  return spec[era] || spec.all;
}

export function createWorldTextTexture(THREE, lines, {
  typeRole = 'type.body_print',
  era = 'C',
  width = 512,
  height = 320,
  bg = '#F3F1EA',
  fg = '#1A1714',
  accent = null,
  fontSize = 24,
  padding = 26,
  title = null,
  stamp = null,
  align = 'left',
  border = true
} = {}) {
  const fontFamily = resolveFontFamily(typeRole, era);
  if (fontSize < 14) throw new Error(`World text fontSize ${fontSize}px below minimum 14px`);
  if (typeof document === 'undefined') return { fontFamily, lines };

  // Render at 2x supersampled resolution with anisotropic filtering so flat cards stay razor-sharp!
  const scale = 2;
  const canvas = document.createElement('canvas');
  canvas.width = width * scale;
  canvas.height = height * scale;
  const ctx = canvas.getContext('2d');
  ctx.scale(scale, scale);

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  if (border) {
    ctx.strokeStyle = 'rgba(26,23,20,0.30)';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(7, 7, width - 14, height - 14);
  }

  // Generous inner margin inset so final CJK characters & top headlines NEVER crowd card border lines!
  const safePad = padding + (border ? 8 : 4);
  const maxTextW = width - safePad * 2;
  ctx.textAlign = align;
  const anchorX = align === 'center' ? width * 0.5 : safePad;
  const list = Array.isArray(lines) ? lines : String(lines).split('\n');
  let y = list.length === 1 && !title
    ? Math.round(height * 0.5 + fontSize * 0.35)
    : safePad + Math.round(fontSize * 1.10);

  if (title) {
    ctx.fillStyle = accent || fg;
    ctx.font = `700 ${Math.round(fontSize * 1.18)}px ${fontFamily}`;
    ctx.fillText(title, anchorX, y, maxTextW);
    y += Math.round(fontSize * 1.48);
    ctx.fillStyle = 'rgba(26,23,20,0.22)';
    ctx.fillRect(padding, y - Math.round(fontSize * 0.92), maxTextW, 2);
  }

  list.forEach((line, idx) => {
    const isHeadline = !title && idx === 0 && list.length > 1;
    ctx.fillStyle = isHeadline && accent ? accent : fg;
    // Use crisp 700 weight for small CJK archival print strokes so angled tabletop cards never thin out!
    const weight = isHeadline ? '700' : (typeRole === 'type.body_print' || typeRole === 'type.typewriter' ? '700' : '600');
    ctx.font = `${weight} ${Math.round(fontSize * (isHeadline ? 1.12 : 1.0))}px ${fontFamily}`;
    ctx.fillText(line, anchorX, y, maxTextW);
    y += Math.round(fontSize * 1.44);
  });

  if (stamp) {
    ctx.save();
    ctx.textAlign = 'left';
    ctx.translate(width - padding - 118, height - padding - 12);
    ctx.rotate(-0.04);
    ctx.strokeStyle = '#923629';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(-8, -22, 126, 30);
    ctx.fillStyle = '#923629';
    ctx.font = `700 18px ${fontFamily}`;
    ctx.fillText(stamp, 0, 0);
    ctx.restore();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = 16;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  if ('colorSpace' in tex && THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}
