// app/src/chapter/scenes/room-shell.mjs — Distinct era-authentic room architectures (zero repeated blank walls!)
import {
  createRoleMaterial,
  createSemanticShell,
  createContactShadow,
  createWorldTextTexture
} from '../../../vendor/book-style-kit/index.mjs';
import { buildArticulatedDeskLamp } from '../props.mjs';

function createSkyGradientTexture(THREE, { top = '#7E9FB8', bottom = '#E5DAC6', courtyard = false, pines = false } = {}) {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, 512);
  g.addColorStop(0, top);
  g.addColorStop(0.68, bottom);
  g.addColorStop(1, '#CBD4DC');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 512);

  if (courtyard) {
    ctx.fillStyle = 'rgba(116, 74, 60, 0.32)';
    ctx.fillRect(0, 290, 512, 222);
    ctx.fillStyle = 'rgba(136, 86, 70, 0.45)';
    ctx.fillRect(24, 210, 210, 302);
    ctx.fillRect(290, 240, 196, 272);
    ctx.fillStyle = 'rgba(225, 222, 214, 0.55)';
    for (let r = 0; r < 3; r++) {
      for (let col = 0; col < 3; col++) {
        ctx.fillRect(46 + col * 60, 245 + r * 72, 34, 46);
        ctx.fillRect(312 + col * 58, 265 + r * 68, 32, 42);
      }
    }
  } else if (pines) {
    // Soft atmospheric overcast horizon + diffused distant architectural skyline & soft fog (ZERO jagged triangles or dot!)
    const haze = ctx.createLinearGradient(0, 260, 0, 512);
    haze.addColorStop(0, 'rgba(182, 198, 212, 0.0)');
    haze.addColorStop(0.5, 'rgba(156, 174, 186, 0.35)');
    haze.addColorStop(1, 'rgba(128, 146, 156, 0.55)');
    ctx.fillStyle = haze;
    ctx.fillRect(0, 260, 512, 252);
    // Subtle soft-focus distant campus roofline rectangles in atmospheric mist
    ctx.fillStyle = 'rgba(124, 140, 150, 0.24)';
    ctx.fillRect(18, 330, 130, 182);
    ctx.fillRect(178, 355, 165, 157);
    ctx.fillRect(365, 315, 128, 197);
    // Soft rolling mist-band foliage along lower horizon
    ctx.fillStyle = 'rgba(98, 120, 112, 0.28)';
    ctx.beginPath();
    ctx.moveTo(0, 512);
    ctx.bezierCurveTo(120, 410, 220, 435, 320, 405);
    ctx.bezierCurveTo(400, 385, 460, 420, 512, 395);
    ctx.lineTo(512, 512);
    ctx.closePath();
    ctx.fill();
    // Clean faint diagonal windowpane daylight reflection streak
    ctx.fillStyle = 'rgba(255, 255, 255, 0.11)';
    ctx.beginPath();
    ctx.moveTo(85, 0);
    ctx.lineTo(155, 0);
    ctx.lineTo(55, 512);
    ctx.lineTo(-15, 512);
    ctx.closePath();
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  if ('colorSpace' in tex && THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function buildBookshelf(THREE, era, x, z) {
  // Hollow architectural wooden bookcase (separate backplate + side walls + shelves => ZERO coplanar Z-fighting!)
  const shelf = createSemanticShell(THREE, 'room.bookshelf', { era });
  const woodMat = createRoleMaterial(THREE, 'wood.varnished', era, { variant: 'dark' });
  const backPanel = new THREE.Mesh(new THREE.BoxGeometry(0.92, 1.92, 0.025), woodMat);
  backPanel.position.set(x, 0.96, z - 0.13);
  shelf.add(backPanel);
  for (const sx of [-0.45, 0.45]) {
    const side = new THREE.Mesh(new THREE.BoxGeometry(0.032, 1.92, 0.28), woodMat);
    side.position.set(x + sx, 0.96, z);
    shelf.add(side);
  }
  const topCap = new THREE.Mesh(new THREE.BoxGeometry(0.94, 0.032, 0.30), woodMat);
  topCap.position.set(x, 1.91, z);
  shelf.add(topCap);

  // Varied archival volumes with light spine label bands & top document file box (zero uniform prisms!)
  const spineRoles = ['metal.painted_steel', 'fabric.suit', 'wall.brick', 'fabric.upholstery', 'wood.raw', 'fabric.casual'];
  const labelMat = createRoleMaterial(THREE, 'paper.card', era, { noProcedural: true });
  for (let row = 0; row < 4; row++) {
    const sy = 0.42 + row * 0.38;
    const board = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.026, 0.27), woodMat);
    board.position.set(x, sy, z);
    shelf.add(board);
    for (let b = 0; b < 9; b++) {
      if (row === 3 && b >= 6) continue;
      const bh = 0.19 + ((b * 7 + row * 5) % 5) * 0.028;
      const bw = 0.048 + ((b + row) % 3) * 0.016;
      const bd = 0.17 + (b % 2) * 0.03;
      const bx = x - 0.35 + b * 0.088;
      const book = new THREE.Mesh(
        new THREE.BoxGeometry(bw, bh, bd),
        createRoleMaterial(THREE, spineRoles[(b + row) % spineRoles.length], era, { noProcedural: true })
      );
      book.position.set(bx, sy + 0.014 + bh * 0.5, z + 0.02);
      shelf.add(book);
      // Spine title band for academic monograph realism
      const band = new THREE.Mesh(new THREE.BoxGeometry(bw * 0.86, 0.022, 0.004), labelMat);
      band.position.set(bx, sy + 0.014 + bh * 0.72, z + 0.02 + bd * 0.5 + 0.002);
      shelf.add(band);
    }
    if (row === 3) {
      // Standing archival magazine file box on top-right shelf
      const fileBox = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.26, 0.22), createRoleMaterial(THREE, 'paper.card.envelope', era, { noProcedural: true }));
      fileBox.position.set(x + 0.27, sy + 0.145, z + 0.01);
      shelf.add(fileBox);
    }
  }
  return shelf;
}

export function buildRoomShell(THREE, {
  era = 'D',
  architecture = 'study_office', // 'hotel_conference' | 'study_office' | 'microsoft_office' | 'montreal_lab' | 'tech_campus'
  wallRole = 'wall.plaster',
  wallEra = null,
  floorRole = 'floor.wood',
  deskRole = 'wood.varnished',
  deskVariant = 'light',
  blotterRole = null,
  deskHeight = 0.76,
  deskWidth = 2.16,
  deskDepth = 1.34,
  hasLamp = true,
  lampPos = [-0.82, -0.30],
  lampHeightOffset = 0,
  lampShadeRole = 'metal.painted_steel',
  lampScale = 1.0,
  lampRotY = 0.35
} = {}) {
  const group = createSemanticShell(THREE, `room.${architecture}`, { era, architecture });
  const wEra = wallEra || era;

  // Floor + subtle architectural baseboard strip
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(9.0, 9.0), createRoleMaterial(THREE, floorRole, era));
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  group.add(floor);

  const baseboard = new THREE.Mesh(new THREE.BoxGeometry(8.5, 0.11, 0.03), createRoleMaterial(THREE, 'wood.varnished', era, { variant: 'dark' }));
  baseboard.position.set(0, 0.055, -1.64);
  if (architecture !== 'tech_campus') group.add(baseboard);

  // Architecture-specific distinct room background (strictly honors STYLE_CONTROL §1.5, §2.4, §6.4!)
  if (architecture === 'hotel_conference') {
    const upperWall = new THREE.Mesh(new THREE.PlaneGeometry(8.5, 3.6), createRoleMaterial(THREE, 'wall.plaster', 'A'));
    upperWall.position.set(0, 1.8, -1.65);
    upperWall.receiveShadow = true;
    group.add(upperWall);

    const wainscot = new THREE.Mesh(new THREE.BoxGeometry(8.5, 1.18, 0.04), createRoleMaterial(THREE, 'wall.panel_wood', 'C'));
    wainscot.position.set(0, 0.59, -1.63);
    wainscot.receiveShadow = true;
    group.add(wainscot);

    const chairRail = new THREE.Mesh(new THREE.BoxGeometry(8.5, 0.055, 0.065), createRoleMaterial(THREE, 'wood.varnished', 'C', { variant: 'dark' }));
    chairRail.position.set(0, 1.20, -1.61);
    group.add(chairRail);

    for (const px of [-1.45, 1.45]) {
      const pilaster = new THREE.Mesh(new THREE.BoxGeometry(0.14, 3.4, 0.05), createRoleMaterial(THREE, 'wall.panel_wood', 'C'));
      pilaster.position.set(px, 1.7, -1.62);
      group.add(pilaster);
    }
    const sconceBack = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.22, 0.03), createRoleMaterial(THREE, 'metal.brass', 'C'));
    sconceBack.position.set(-1.15, 1.82, -1.62);
    group.add(sconceBack);
    const sconceShade = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 0.14, 16), createRoleMaterial(THREE, 'light.bulb_tungsten', 'C', { emissiveIntensity: 0.75 }));
    sconceShade.position.set(-1.15, 1.88, -1.56);
    group.add(sconceShade);
  } else if (architecture === 'microsoft_office') {
    // 2009–2010 Microsoft Bldg 99: corporate cool-grey drywall + bright Pacific-NW sky visible through slightly opened blinds!
    const backWall = new THREE.Mesh(new THREE.PlaneGeometry(8.5, 3.6), createRoleMaterial(THREE, 'wall.plaster', 'C'));
    backWall.position.set(0, 1.8, -1.65);
    backWall.receiveShadow = true;
    group.add(backWall);

    const panelMat = createRoleMaterial(THREE, 'fabric.upholstery', 'C');
    const trimMat = createRoleMaterial(THREE, 'metal.brushed', 'C');
    for (const px of [-1.55, 1.55]) {
      const panel = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.65, 0.06), panelMat);
      panel.position.set(px, 0.85, -1.55);
      group.add(panel);
      const topTrim = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.03, 0.07), trimMat);
      topTrim.position.set(px, 1.68, -1.55);
      group.add(topTrim);
    }

    // Bright overcast cool daylight sky shining cleanly through open horizontal aluminum slats!
    const skyTex = createSkyGradientTexture(THREE, { top: '#94B8D4', bottom: '#EEF3F7' });
    const pane = new THREE.Mesh(new THREE.PlaneGeometry(1.65, 1.24), createRoleMaterial(THREE, 'sky', 'C', { map: skyTex, emissiveIntensity: 0.38 }));
    pane.position.set(0, 1.84, -1.63);
    group.add(pane);
    const glassSheen = new THREE.Mesh(new THREE.PlaneGeometry(1.65, 1.24), createRoleMaterial(THREE, 'glass.clear', 'D'));
    glassSheen.position.set(0, 1.84, -1.615);
    group.add(glassSheen);
    for (let s = 0; s < 9; s++) {
      const slat = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.008, 0.018), trimMat);
      slat.position.set(0, 1.32 + s * 0.130, -1.59);
      slat.rotation.x = 0.08;
      group.add(slat);
    }
    const frameBars = [
      [1.72, 0.05, 0.07, 0, 2.47, -1.59],
      [1.76, 0.045, 0.12, 0, 1.21, -1.57],
      [0.05, 1.30, 0.07, -0.84, 1.84, -1.59],
      [0.05, 1.30, 0.07, 0.84, 1.84, -1.59]
    ];
    for (const [w, h, d, x, y, z] of frameBars) {
      const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), trimMat);
      b.position.set(x, y, z);
      group.add(b);
    }
  } else if (architecture === 'montreal_lab') {
    // 2011 Montreal university office (matching ref-montreal-work.png!): recessed uncropped white 3x2 window w/ courtyard & glass sheen + calendar + detailed bookcase
    const backWall = new THREE.Mesh(new THREE.PlaneGeometry(8.5, 3.6), createRoleMaterial(THREE, 'wall.plaster', 'B'));
    backWall.position.set(0, 1.8, -1.65);
    backWall.receiveShadow = true;
    group.add(backWall);

    const skyTex = createSkyGradientTexture(THREE, { top: '#B4CCE0', bottom: '#EBE7DC', courtyard: true });
    const pane = new THREE.Mesh(new THREE.PlaneGeometry(1.38, 1.08), createRoleMaterial(THREE, 'sky', 'D', { map: skyTex, emissiveIntensity: 0.30 }));
    pane.position.set(-0.08, 1.62, -1.635);
    group.add(pane);
    const glassPane = new THREE.Mesh(new THREE.PlaneGeometry(1.38, 1.08), createRoleMaterial(THREE, 'glass.clear', 'D'));
    glassPane.position.set(-0.08, 1.62, -1.615);
    group.add(glassPane);

    // Deep recessed wooden jambs & sill (0.14m depth!) seated cleanly inside viewport
    const whiteWood = createRoleMaterial(THREE, 'wall.plaster', 'D');
    const winBars = [
      [1.52, 0.06, 0.14, -0.08, 2.18, -1.58],
      [1.62, 0.055, 0.16, -0.08, 1.06, -1.56],
      [0.06, 1.18, 0.14, -0.80, 1.62, -1.58],
      [0.06, 1.18, 0.14, 0.64, 1.62, -1.58],
      [1.38, 0.030, 0.05, -0.08, 1.62, -1.59],
      [0.030, 1.08, 0.05, -0.31, 1.62, -1.59],
      [0.030, 1.08, 0.05, 0.15, 1.62, -1.59]
    ];
    for (const [w, h, d, x, y, z] of winBars) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), whiteWood);
      m.position.set(x, y, z);
      group.add(m);
    }

    // Complete accurate October 2011 wall calendar (Sat Oct 1 through Mon Oct 31!), shifted clear of white window sill!
    const calTex = createWorldTextTexture(THREE, [
      'OCTOBER 2011',
      ' S  M  T  W  T  F  S',
      '                   1',
      ' 2  3  4  5  6  7  8',
      ' 9 10 11 12 13 14 15',
      '16 17 18 19 20 21 22',
      '23 24 25 26 27 28 29',
      '30 31'
    ], { typeRole: 'type.typewriter', era: 'D', width: 280, height: 320, bg: '#EFEBE0', fg: '#14110E', accent: '#6E1E17', fontSize: 19, padding: 16 });
    const cal = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.34, 0.008), createRoleMaterial(THREE, 'paper.card.matte', 'D', { map: calTex }));
    cal.position.set(0.96, 1.12, -1.62);
    group.add(cal);

    group.add(buildBookshelf(THREE, 'D', 1.66, -1.48));
  } else if (architecture === 'tech_campus') {
    // 2011–2012 Google tech campus interior (matching ref-android-work.png!): complete enclosed room with grounded legged workstations, full office chairs, sunlit exterior curtain wall, aluminum glass partition + frosted band, and ceiling LED troffers!
    const farWall = new THREE.Mesh(new THREE.PlaneGeometry(10.0, 4.0), createRoleMaterial(THREE, 'wall.plaster', 'D'));
    farWall.position.set(0, 2.0, -3.65);
    group.add(farWall);

    // Side walls closing the campus interior cleanly (zero open grey void!)
    for (const sx of [-4.2, 4.2]) {
      const sw = new THREE.Mesh(new THREE.PlaneGeometry(5.5, 4.0), createRoleMaterial(THREE, 'wall.plaster', 'D'));
      sw.rotation.y = sx < 0 ? Math.PI / 2 : -Math.PI / 2;
      sw.position.set(sx, 2.0, -1.4);
      group.add(sw);
    }

    // Bright sunlit exterior curtain wall & interior daylight fill behind open office (matches ref-android-work.png!)
    const skyTex = createSkyGradientTexture(THREE, { top: '#A8CBE4', bottom: '#F4F7FA', pines: true });
    const farWin = new THREE.Mesh(new THREE.PlaneGeometry(7.6, 1.95), createRoleMaterial(THREE, 'sky', 'D', { map: skyTex, emissiveIntensity: 0.92 }));
    farWin.position.set(0.1, 1.38, -3.60);
    group.add(farWin);
    const officeSun = new THREE.PointLight('#EEF5FC', 4.5, 8.0, 1.2);
    officeSun.position.set(0.0, 1.80, -2.55);
    group.add(officeSun);
    const farMullMat = createRoleMaterial(THREE, 'metal.brushed', 'D');
    for (let fx = -2.8; fx <= 3.2; fx += 1.2) {
      const fm = new THREE.Mesh(new THREE.BoxGeometry(0.045, 1.90, 0.05), farMullMat);
      fm.position.set(fx, 1.36, -3.57);
      group.add(fm);
    }
    const farSill = new THREE.Mesh(new THREE.BoxGeometry(7.4, 0.06, 0.14), farMullMat);
    farSill.position.set(0.1, 0.44, -3.55);
    group.add(farSill);

    // Varied grounded open-office workstations (natural non-symmetric offsets & rotations + desk props!)
    const bgDeskMat = createRoleMaterial(THREE, 'wood.varnished', 'D', { variant: 'light' });
    const bgSteelMat = createRoleMaterial(THREE, 'metal.brushed', 'D');
    const bgChairMat = createRoleMaterial(THREE, 'fabric.upholstery', 'D', { noProcedural: true });
    const bgMonMat = createRoleMaterial(THREE, 'plastic.matte_black.phone_body', 'D');
    const bgScreenMat = createRoleMaterial(THREE, 'screen.lcd', 'D', { emissiveIntensity: 0.25 });

    const bgWorkstations = [
      { bx: -1.42, bz: -2.52, chairX: -0.22, chairRot: 0.36, monX: 0.20, monRot: -0.14, hasBinder: true },
      { bx: 0.22, bz: -2.62, chairX: 0.12, chairRot: -0.18, monX: -0.16, monRot: 0.10, hasBinder: false },
      { bx: 1.88, bz: -2.48, chairX: -0.16, chairRot: -0.32, monX: 0.22, monRot: -0.08, hasBinder: true }
    ];
    for (const spec of bgWorkstations) {
      const ws = new THREE.Group();
      ws.position.set(spec.bx, 0, spec.bz);
      const dTop = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.036, 0.62), bgDeskMat);
      dTop.position.y = 0.74;
      ws.add(dTop);
      const modesty = new THREE.Mesh(new THREE.BoxGeometry(1.10, 0.34, 0.025), bgSteelMat);
      modesty.position.set(0, 0.55, -0.26);
      ws.add(modesty);
      for (const lx of [-0.54, 0.54]) {
        for (const lz of [-0.26, 0.26]) {
          const dLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.74, 8), bgSteelMat);
          dLeg.position.set(lx, 0.37, lz);
          ws.add(dLeg);
        }
      }
      const mGroup = new THREE.Group();
      mGroup.position.set(spec.monX, 0.758, -0.14);
      mGroup.rotation.y = spec.monRot;
      const mFoot = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.012, 0.12), bgSteelMat);
      mFoot.position.y = 0.006;
      mGroup.add(mFoot);
      const mNeck = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.12, 0.024), bgSteelMat);
      mNeck.position.set(0, 0.062, -0.02);
      mGroup.add(mNeck);
      const mBody = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.28, 0.028), bgMonMat);
      mBody.position.y = 0.222;
      mGroup.add(mBody);
      const mScr = new THREE.Mesh(new THREE.PlaneGeometry(0.40, 0.24), bgScreenMat);
      mScr.position.set(0, 0.222, 0.016);
      mGroup.add(mScr);
      ws.add(mGroup);

      if (spec.hasBinder) {
        const stack = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.045, 0.18), createRoleMaterial(THREE, 'paper.card.envelope', 'D', { noProcedural: true }));
        stack.position.set(-spec.monX * 0.9, 0.78, -0.05);
        stack.rotation.y = 0.15;
        ws.add(stack);
      }

      const chair = new THREE.Group();
      chair.position.set(spec.chairX, 0, 0.34);
      chair.rotation.y = spec.chairRot;
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.024, 0.44, 10), bgMonMat);
      stem.position.y = 0.24;
      chair.add(stem);
      const baseStar = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.26, 0.03, 5), bgMonMat);
      baseStar.position.y = 0.03;
      chair.add(baseStar);
      const seat = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.055, 0.42), bgChairMat);
      seat.position.y = 0.46;
      chair.add(seat);
      const back = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.48, 0.048), bgChairMat);
      back.position.set(0, 0.73, 0.19);
      back.rotation.x = 0.08;
      chair.add(back);
      ws.add(chair);
      group.add(ws);
    }

    // Visible acoustic ceiling grid + recessed glowing linear LED troffer panels in upper frame (matching ref-android-work.png!)
    const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(9.5, 5.5), createRoleMaterial(THREE, 'ceiling.tile', 'D'));
    ceiling.rotation.x = Math.PI / 2;
    ceiling.position.set(0, 1.98, -1.8);
    group.add(ceiling);
    const gridMat = createRoleMaterial(THREE, 'metal.brushed', 'D');
    for (const gz of [-1.85, -2.55, -3.25]) {
      const gBar = new THREE.Mesh(new THREE.BoxGeometry(8.5, 0.012, 0.022), gridMat);
      gBar.position.set(0, 1.974, gz);
      group.add(gBar);
    }
    const ledMat = createRoleMaterial(THREE, 'light.panel_led', 'D', { emissiveIntensity: 1.35 });
    for (const [lx, lz] of [[-1.20, -1.82], [0.0, -1.82], [1.20, -1.82], [-1.35, -2.30], [0.0, -2.30], [1.35, -2.30], [-0.75, -2.90], [0.75, -2.90]]) {
      const troffer = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.018, 0.28), ledMat);
      troffer.position.set(lx, 1.94, lz);
      group.add(troffer);
    }

    // Architectural brushed-aluminum framed glass conference wall + frosted horizontal privacy band + crisp glass specular reflection sheen!
    const alumFrame = createRoleMaterial(THREE, 'metal.brushed', 'D');
    const clearGlass = createRoleMaterial(THREE, 'glass.clear', 'D');
    const frostedGlass = createRoleMaterial(THREE, 'glass.frosted', 'D');

    const glassWall = new THREE.Mesh(new THREE.PlaneGeometry(7.6, 2.02), clearGlass);
    glassWall.position.set(0, 1.01, -1.56);
    group.add(glassWall);

    // Subtle diagonal glass specular reflection bands across panes (anchors real glass depth!)
    const sheenMat = new THREE.MeshBasicMaterial({ color: '#F2F6FA', transparent: true, opacity: 0.075, depthWrite: false });
    for (const [sx, sw] of [[-1.35, 0.28], [-0.22, 0.16], [1.08, 0.24]]) {
      const streak = new THREE.Mesh(new THREE.PlaneGeometry(sw, 2.25), sheenMat);
      streak.position.set(sx, 1.05, -1.552);
      streak.rotation.z = -0.26;
      group.add(streak);
    }

    const frostedBand = new THREE.Mesh(new THREE.PlaneGeometry(7.6, 0.42), frostedGlass);
    frostedBand.position.set(0, 1.12, -1.545);
    group.add(frostedBand);

    for (const mx of [-2.05, -0.78, 0.52, 1.82]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.046, 2.02, 0.052), alumFrame);
      post.position.set(mx, 1.01, -1.55);
      group.add(post);
    }
    for (const ty of [0.03, 0.90, 1.34, 1.97]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.036, 0.052), alumFrame);
      rail.position.set(0, ty, -1.55);
      group.add(rail);
    }
  } else {
    // study_office (2009 Li Deng quiet study): cool-pale plaster wall + bright exterior blue sky & soft pine treeline + glass reflection sheen!
    const backWall = new THREE.Mesh(new THREE.PlaneGeometry(8.5, 3.6), createRoleMaterial(THREE, wallRole, wEra));
    backWall.position.set(0, 1.8, -1.65);
    backWall.receiveShadow = true;
    group.add(backWall);

    const skyTex = createSkyGradientTexture(THREE, { top: '#78A3C7', bottom: '#D6E4EE', pines: true });
    const pane = new THREE.Mesh(new THREE.PlaneGeometry(1.44, 1.12), createRoleMaterial(THREE, 'sky', era, { map: skyTex, emissiveIntensity: 0.42 }));
    pane.position.set(-0.16, 1.54, -1.635);
    group.add(pane);
    const glassPane = new THREE.Mesh(new THREE.PlaneGeometry(1.44, 1.12), createRoleMaterial(THREE, 'glass.clear', 'D'));
    glassPane.position.set(-0.16, 1.54, -1.615);
    group.add(glassPane);

    const frameMat = createRoleMaterial(THREE, 'wood.varnished', era, { variant: 'dark' });
    const bars = [
      [1.56, 0.06, 0.12, -0.16, 2.12, -1.58],
      [1.64, 0.05, 0.15, -0.16, 0.96, -1.56],
      [0.06, 1.22, 0.12, -0.91, 1.54, -1.58],
      [0.06, 1.22, 0.12, 0.59, 1.54, -1.58],
      [1.44, 0.03, 0.05, -0.16, 1.54, -1.59],
      [0.03, 1.12, 0.05, -0.16, 1.54, -1.59]
    ];
    for (const [w, h, d, x, y, z] of bars) {
      const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), frameMat);
      b.position.set(x, y, z);
      group.add(b);
    }
    group.add(buildBookshelf(THREE, era, 1.52, -1.48));
  }

  // Grounded crafted archival desk (distinct wood variants + optional blotter pad to break repetition!)
  const deskGroup = createSemanticShell(THREE, 'room.desk', { era, deskRole, deskVariant });
  const topMat = deskRole === 'wood.varnished'
    ? createRoleMaterial(THREE, 'wood.varnished', era, { variant: deskVariant })
    : createRoleMaterial(THREE, deskRole, era);
  const legMat = createRoleMaterial(THREE, 'metal.painted_steel', era);
  const brassMat = createRoleMaterial(THREE, 'metal.brass', era);

  const top = new THREE.Mesh(new THREE.BoxGeometry(deskWidth, 0.040, deskDepth), topMat);
  top.position.set(0, deskHeight - 0.020, 0);
  top.receiveShadow = true;
  top.castShadow = true;
  deskGroup.add(top);

  if (blotterRole) {
    const blotter = new THREE.Mesh(
      new THREE.BoxGeometry(deskWidth * 0.56, 0.004, deskDepth * 0.64),
      createRoleMaterial(THREE, blotterRole, era, { noProcedural: true })
    );
    blotter.position.set(0.02, deskHeight + 0.001, 0.04);
    blotter.receiveShadow = true;
    deskGroup.add(blotter);
  }

  const apron = new THREE.Mesh(new THREE.BoxGeometry(deskWidth - 0.12, 0.058, deskDepth - 0.14), topMat);
  apron.position.set(0, deskHeight - 0.068, 0);
  deskGroup.add(apron);

  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const legH = deskHeight - 0.040;
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.023, 0.017, legH, 12), legMat);
      leg.position.set(sx * (deskWidth * 0.44), legH * 0.5, sz * (deskDepth * 0.40));
      leg.castShadow = true;
      deskGroup.add(leg);
      const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.019, 0.021, 0.022, 12), brassMat);
      foot.position.set(sx * (deskWidth * 0.44), 0.011, sz * (deskDepth * 0.40));
      deskGroup.add(foot);
    }
  }
  deskGroup.add(createContactShadow(THREE, deskWidth * 0.96, deskDepth * 0.96, 0.30));
  group.add(deskGroup);

  if (hasLamp) {
    const lamp = buildArticulatedDeskLamp(THREE, era, { shadeRole: lampShadeRole, scale: lampScale });
    lamp.position.set(lampPos[0], deskHeight + lampHeightOffset, lampPos[1]);
    lamp.rotation.y = lampRotY;
    group.add(lamp);
  }

  return { group, deskY: deskHeight };
}
