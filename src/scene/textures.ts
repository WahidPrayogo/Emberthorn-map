import * as THREE from 'three';

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  return [c, ctx];
}

function finalizeTexture(
  canvas: HTMLCanvasElement,
  isColor: boolean,
  anisotropy: number,
  repeatX = 1,
  repeatY = 1
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = Math.min(anisotropy, 8);
  tex.needsUpdate = true;
  return tex;
}

export interface TextureSet {
  stoneMap: THREE.CanvasTexture;
  stoneBump: THREE.CanvasTexture;
  cobbleMap: THREE.CanvasTexture;
  cobbleBump: THREE.CanvasTexture;
  plasterMap: THREE.CanvasTexture;
  plasterBump: THREE.CanvasTexture;
  woodMap: THREE.CanvasTexture;
  woodBump: THREE.CanvasTexture;
  plankMap: THREE.CanvasTexture;
  plankBump: THREE.CanvasTexture;
  shingleMap: THREE.CanvasTexture;
  shingleBump: THREE.CanvasTexture;
  grassMap: THREE.CanvasTexture;
  grassBump: THREE.CanvasTexture;
  earthMap: THREE.CanvasTexture;
  coalMap: THREE.CanvasTexture;
  coalEmissive: THREE.CanvasTexture;
  signMap: THREE.CanvasTexture;
  windowMap: THREE.CanvasTexture;
  blueprintMap: THREE.CanvasTexture;
  runeCircleMap: THREE.CanvasTexture;
  magicWindowMap: THREE.CanvasTexture;
  grimoireMap: THREE.CanvasTexture;
  magicShingleMap: THREE.CanvasTexture;
  awningRedMap: THREE.CanvasTexture;
  awningGoldMap: THREE.CanvasTexture;
  awningTealMap: THREE.CanvasTexture;
  awningPlumMap: THREE.CanvasTexture;
  noticeBoardMap: THREE.CanvasTexture;
  soilMap: THREE.CanvasTexture;
  roofTerracottaMap: THREE.CanvasTexture;
  glowSprite: THREE.CanvasTexture;
  smokeSprite: THREE.CanvasTexture;
  sparkSprite: THREE.CanvasTexture;
  shadowSprite: THREE.CanvasTexture;
  dispose: () => void;
}

export function createProceduralTextures(maxAnisotropy: number): TextureSet {
  const all: THREE.Texture[] = [];
  const track = <T extends THREE.Texture>(t: T): T => {
    all.push(t);
    return t;
  };

  // 1. Stone Masonry (walls & chimney)
  const [stC, st] = makeCanvas(512, 512);
  const [stBC, stB] = makeCanvas(512, 512);
  {
    const rand = mulberry32(101);
    st.fillStyle = '#47433e';
    st.fillRect(0, 0, 512, 512);
    stB.fillStyle = '#1d1d1d';
    stB.fillRect(0, 0, 512, 512);

    const rows = 8;
    const rowH = 512 / rows;
    for (let r = 0; r < rows; r++) {
      let x = (r % 2) * -32;
      while (x < 544) {
        const w = 54 + Math.floor(rand() * 44);
        const h = rowH - 6 - rand() * 3;
        const y = r * rowH + 3;
        const shade = Math.floor(110 + rand() * 46);
        const warm = Math.floor(rand() * 18 - 6);
        const greenShift = Math.floor(rand() * 10);
        const cr = Math.min(255, Math.max(0, shade + warm));
        const cg = Math.min(255, Math.max(0, shade + Math.floor(warm * 0.6) + greenShift * 0.3));
        const cb = Math.min(255, Math.max(0, shade - warm * 0.4 + 4));

        st.fillStyle = `rgb(${cr},${cg},${cb})`;
        st.beginPath();
        st.roundRect(x + 3, y, w - 6, h, 8);
        st.fill();

        const bVal = Math.floor(155 + rand() * 75);
        stB.fillStyle = `rgb(${bVal},${bVal},${bVal})`;
        stB.beginPath();
        stB.roundRect(x + 4, y + 1, w - 8, h - 2, 8);
        stB.fill();

        // subtle surface speckles
        for (let i = 0; i < 20; i++) {
          const sx = x + 6 + rand() * (w - 12);
          const sy = y + 4 + rand() * (h - 8);
          const sr = 1 + rand() * 3;
          st.fillStyle = rand() > 0.5 ? 'rgba(255,250,240,0.08)' : 'rgba(20,18,16,0.14)';
          st.beginPath();
          st.arc(sx, sy, sr, 0, Math.PI * 2);
          st.fill();
        }
        // top bevel highlight
        st.fillStyle = 'rgba(255,245,230,0.09)';
        st.fillRect(x + 8, y + 2, w - 16, 4);
        // bottom shadow
        st.fillStyle = 'rgba(15,12,10,0.18)';
        st.fillRect(x + 8, y + h - 5, w - 16, 4);

        x += w;
      }
    }
    // subtle moss flecks near cracks
    for (let i = 0; i < 45; i++) {
      st.fillStyle = 'rgba(72,96,54,0.22)';
      st.beginPath();
      st.arc(rand() * 512, rand() * 512, 3 + rand() * 7, 0, Math.PI * 2);
      st.fill();
    }
  }

  // 2. Cobblestone Ground
  const [cbC, cb] = makeCanvas(512, 512);
  const [cbBC, cbB] = makeCanvas(512, 512);
  {
    const rand = mulberry32(202);
    cb.fillStyle = '#3b352c';
    cb.fillRect(0, 0, 512, 512);
    cbB.fillStyle = '#202020';
    cbB.fillRect(0, 0, 512, 512);

    const grid = 9;
    const cell = 512 / grid;
    for (let gy = 0; gy < grid; gy++) {
      for (let gx = 0; gx < grid; gx++) {
        const cx = (gx + 0.5 + (rand() - 0.5) * 0.25) * cell;
        const cy = (gy + 0.5 + (rand() - 0.5) * 0.25) * cell;
        const rx = cell * (0.36 + rand() * 0.1);
        const ry = cell * (0.32 + rand() * 0.11);
        const rot = rand() * Math.PI;
        const v = 96 + Math.floor(rand() * 48);
        const w = Math.floor(rand() * 20 - 6);

        cb.save();
        cb.translate(cx, cy);
        cb.rotate(rot);
        cb.fillStyle = `rgb(${v + w}, ${v + Math.floor(w * 0.55)}, ${v - Math.floor(w * 0.35)})`;
        cb.beginPath();
        cb.roundRect(-rx, -ry, rx * 2, ry * 2, 10);
        cb.fill();
        cb.strokeStyle = 'rgba(255,245,225,0.08)';
        cb.lineWidth = 2;
        cb.stroke();
        cb.restore();

        cbB.save();
        cbB.translate(cx, cy);
        cbB.rotate(rot);
        const bv = 165 + Math.floor(rand() * 75);
        cbB.fillStyle = `rgb(${bv},${bv},${bv})`;
        cbB.beginPath();
        cbB.roundRect(-rx + 1, -ry + 1, rx * 2 - 2, ry * 2 - 2, 10);
        cbB.fill();
        cbB.restore();
      }
    }
    for (let i = 0; i < 65; i++) {
      cb.fillStyle = 'rgba(65,88,46,0.18)';
      cb.beginPath();
      cb.arc(rand() * 512, rand() * 512, 2 + rand() * 6, 0, Math.PI * 2);
      cb.fill();
    }
  }

  // 3. Aged Plaster (half-timber walls)
  const [plC, pl] = makeCanvas(512, 512);
  const [plBC, plB] = makeCanvas(512, 512);
  {
    const rand = mulberry32(303);
    pl.fillStyle = '#d3c2a7';
    pl.fillRect(0, 0, 512, 512);
    plB.fillStyle = '#808080';
    plB.fillRect(0, 0, 512, 512);

    for (let i = 0; i < 380; i++) {
      const x = rand() * 512;
      const y = rand() * 512;
      const r = 10 + rand() * 38;
      pl.fillStyle =
        rand() > 0.5 ? 'rgba(176,154,122,0.08)' : 'rgba(244,234,214,0.08)';
      pl.beginPath();
      pl.arc(x, y, r, 0, Math.PI * 2);
      pl.fill();

      const bv = Math.floor(110 + rand() * 40);
      plB.fillStyle = `rgba(${bv},${bv},${bv},0.16)`;
      plB.beginPath();
      plB.arc(x, y, r * 0.8, 0, Math.PI * 2);
      plB.fill();
    }
    // subtle trowel streaks
    for (let i = 0; i < 160; i++) {
      pl.strokeStyle = 'rgba(120,100,76,0.06)';
      pl.lineWidth = 1 + rand() * 2;
      const sx = rand() * 512;
      const sy = rand() * 512;
      pl.beginPath();
      pl.moveTo(sx, sy);
      pl.lineTo(sx + 20 + rand() * 40, sy + (rand() - 0.5) * 14);
      pl.stroke();
    }
    // light weathering gradient
    const g = pl.createLinearGradient(0, 0, 0, 512);
    g.addColorStop(0, 'rgba(65,50,36,0.16)');
    g.addColorStop(0.25, 'rgba(65,50,36,0.0)');
    g.addColorStop(0.8, 'rgba(65,50,36,0.0)');
    g.addColorStop(1, 'rgba(55,44,32,0.22)');
    pl.fillStyle = g;
    pl.fillRect(0, 0, 512, 512);
  }

  // 4. Aged Dark Oak Timber (beams & posts)
  const [wdC, wd] = makeCanvas(512, 512);
  const [wdBC, wdB] = makeCanvas(512, 512);
  {
    const rand = mulberry32(404);
    wd.fillStyle = '#533722';
    wd.fillRect(0, 0, 512, 512);
    wdB.fillStyle = '#7c7c7c';
    wdB.fillRect(0, 0, 512, 512);

    for (let i = 0; i < 240; i++) {
      const y = rand() * 512;
      const h = 1 + rand() * 4;
      const tone = rand();
      wd.fillStyle =
        tone > 0.6
          ? 'rgba(116,78,48,0.28)'
          : tone > 0.25
          ? 'rgba(42,24,14,0.34)'
          : 'rgba(84,54,32,0.22)';
      wd.fillRect(0, y, 512, h);

      const bv = tone > 0.5 ? 160 : 80;
      wdB.fillStyle = `rgba(${bv},${bv},${bv},0.28)`;
      wdB.fillRect(0, y, 512, h);
    }
    // subtle knots
    for (let k = 0; k < 5; k++) {
      const kx = 60 + rand() * 392;
      const ky = 50 + rand() * 412;
      wd.strokeStyle = 'rgba(32,18,10,0.42)';
      wd.lineWidth = 2;
      for (let r = 6; r <= 18; r += 5) {
        wd.beginPath();
        wd.ellipse(kx, ky, r * 2.2, r * 0.65, 0, 0, Math.PI * 2);
        wd.stroke();
      }
    }
  }

  // 5. Wood Planks (doors, crates, workbench)
  const [pkC, pk] = makeCanvas(512, 512);
  const [pkBC, pkB] = makeCanvas(512, 512);
  {
    const rand = mulberry32(505);
    const planks = 6;
    const ph = 512 / planks;
    pkB.fillStyle = '#1f1f1f';
    pkB.fillRect(0, 0, 512, 512);

    for (let p = 0; p < planks; p++) {
      const y = p * ph;
      const rCol = 104 + Math.floor(rand() * 26);
      const gCol = 69 + Math.floor(rand() * 20);
      const bCol = 42 + Math.floor(rand() * 14);
      pk.fillStyle = `rgb(${rCol},${gCol},${bCol})`;
      pk.fillRect(0, y + 2, 512, ph - 4);
      pk.fillStyle = '#24160d';
      pk.fillRect(0, y, 512, 3);

      pkB.fillStyle = `rgb(${150 + Math.floor(rand() * 40)},${150 + Math.floor(rand() * 40)},${150 + Math.floor(rand() * 40)})`;
      pkB.fillRect(0, y + 3, 512, ph - 6);

      for (let i = 0; i < 42; i++) {
        pk.fillStyle = rand() > 0.5 ? 'rgba(255,220,180,0.06)' : 'rgba(28,16,8,0.16)';
        pk.fillRect(0, y + 4 + rand() * (ph - 8), 512, 1 + rand() * 2.5);
      }
      // nail heads
      pk.fillStyle = '#1b1a19';
      for (const nx of [18, 494]) {
        pk.beginPath();
        pk.arc(nx, y + ph * 0.25, 3, 0, Math.PI * 2);
        pk.arc(nx, y + ph * 0.75, 3, 0, Math.PI * 2);
        pk.fill();
      }
    }
  }

  // 6. Roof Shingles (layered medieval slate/terracotta-brown)
  const [shC, sh] = makeCanvas(512, 512);
  const [shBC, shB] = makeCanvas(512, 512);
  {
    const rand = mulberry32(606);
    sh.fillStyle = '#271e1e';
    sh.fillRect(0, 0, 512, 512);
    shB.fillStyle = '#1c1c1c';
    shB.fillRect(0, 0, 512, 512);

    const rows = 12;
    const rh = 512 / rows;
    const cols = 10;
    const cw = 512 / cols;
    for (let r = 0; r < rows; r++) {
      const off = (r % 2) * (cw * 0.5);
      for (let c = -1; c <= cols; c++) {
        const x = c * cw + off;
        const y = r * rh;
        // muted slate-indigo & weathered cedar mix for medieval fantasy charm
        const mix = rand();
        const rr = mix > 0.22 ? 58 + Math.floor(rand() * 26) : 82 + Math.floor(rand() * 20);
        const gg = mix > 0.22 ? 64 + Math.floor(rand() * 24) : 56 + Math.floor(rand() * 18);
        const bb = mix > 0.22 ? 78 + Math.floor(rand() * 28) : 52 + Math.floor(rand() * 16);

        sh.fillStyle = `rgb(${rr},${gg},${bb})`;
        sh.beginPath();
        sh.roundRect(x + 2, y + 1, cw - 4, rh + 2, [2, 2, 10, 10]);
        sh.fill();

        // bottom shadow lip
        sh.fillStyle = 'rgba(12,10,14,0.42)';
        sh.fillRect(x + 3, y + rh - 5, cw - 6, 6);
        // top highlight
        sh.fillStyle = 'rgba(220,230,255,0.08)';
        sh.fillRect(x + 6, y + 2, cw - 12, 3);

        const bv = 140 + Math.floor(rand() * 85);
        shB.fillStyle = `rgb(${bv},${bv},${bv})`;
        shB.beginPath();
        shB.roundRect(x + 3, y + 1, cw - 6, rh - 1, [2, 2, 10, 10]);
        shB.fill();
      }
    }
    // subtle moss patches
    for (let i = 0; i < 42; i++) {
      sh.fillStyle = 'rgba(72,98,52,0.22)';
      sh.beginPath();
      sh.arc(rand() * 512, rand() * 512, 4 + rand() * 11, 0, Math.PI * 2);
      sh.fill();
    }
  }

  // 7. Mossy Grass
  const [grC, gr] = makeCanvas(512, 512);
  const [grBC, grB] = makeCanvas(512, 512);
  {
    const rand = mulberry32(707);
    gr.fillStyle = '#476136';
    gr.fillRect(0, 0, 512, 512);
    grB.fillStyle = '#707070';
    grB.fillRect(0, 0, 512, 512);

    for (let i = 0; i < 180; i++) {
      const x = rand() * 512;
      const y = rand() * 512;
      const rad = 12 + rand() * 34;
      gr.fillStyle =
        rand() > 0.45 ? 'rgba(92,122,56,0.22)' : 'rgba(54,74,38,0.24)';
      gr.beginPath();
      gr.arc(x, y, rad, 0, Math.PI * 2);
      gr.fill();
    }
    for (let i = 0; i < 900; i++) {
      const x = rand() * 512;
      const y = rand() * 512;
      gr.strokeStyle =
        rand() > 0.5 ? 'rgba(128,158,76,0.35)' : 'rgba(42,60,28,0.32)';
      gr.lineWidth = 1.5;
      gr.beginPath();
      gr.moveTo(x, y);
      gr.lineTo(x + (rand() - 0.5) * 6, y - 4 - rand() * 7);
      gr.stroke();

      const bv = rand() > 0.5 ? 185 : 70;
      grB.strokeStyle = `rgb(${bv},${bv},${bv})`;
      grB.beginPath();
      grB.moveTo(x, y);
      grB.lineTo(x, y - 5);
      grB.stroke();
    }
  }

  // 8. Stratified Earth Cutaway
  const [eaC, ea] = makeCanvas(512, 256);
  {
    const rand = mulberry32(808);
    const g = ea.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, '#5a3d28');
    g.addColorStop(0.28, '#4d3525');
    g.addColorStop(0.55, '#3b332e');
    g.addColorStop(1, '#262426');
    ea.fillStyle = g;
    ea.fillRect(0, 0, 512, 256);

    for (let i = 0; i < 14; i++) {
      const y = 20 + i * 17;
      ea.strokeStyle = i < 6 ? 'rgba(38,24,14,0.35)' : 'rgba(88,82,78,0.22)';
      ea.lineWidth = 3 + rand() * 5;
      ea.beginPath();
      ea.moveTo(0, y);
      for (let x = 0; x <= 512; x += 32) {
        ea.lineTo(x, y + Math.sin(x * 0.04 + i) * 6);
      }
      ea.stroke();
    }
    for (let i = 0; i < 120; i++) {
      ea.fillStyle = rand() > 0.5 ? 'rgba(110,98,88,0.24)' : 'rgba(20,16,14,0.3)';
      ea.beginPath();
      ea.ellipse(rand() * 512, rand() * 256, 3 + rand() * 11, 2 + rand() * 6, rand() * Math.PI, 0, Math.PI * 2);
      ea.fill();
    }
  }

  // 9. Glowing Coal Bed
  const [coC, co] = makeCanvas(256, 256);
  const [coEC, coE] = makeCanvas(256, 256);
  {
    const rand = mulberry32(909);
    co.fillStyle = '#181414';
    co.fillRect(0, 0, 256, 256);
    coE.fillStyle = '#330800';
    coE.fillRect(0, 0, 256, 256);

    for (let i = 0; i < 60; i++) {
      const x = 16 + rand() * 224;
      const y = 16 + rand() * 224;
      const r = 10 + rand() * 18;
      const hot = rand();
      const grad = coE.createRadialGradient(x, y, 2, x, y, r);
      if (hot > 0.35) {
        grad.addColorStop(0, '#fff29c');
        grad.addColorStop(0.45, '#ff6e14');
        grad.addColorStop(1, 'rgba(180,25,0,0)');
      } else {
        grad.addColorStop(0, '#ff8d24');
        grad.addColorStop(1, 'rgba(90,10,0,0)');
      }
      coE.fillStyle = grad;
      coE.beginPath();
      coE.arc(x, y, r, 0, Math.PI * 2);
      coE.fill();

      // coal chunk top
      co.fillStyle = hot > 0.6 ? '#2a1610' : '#1b1615';
      co.beginPath();
      co.ellipse(x, y, r * 0.62, r * 0.48, rand() * Math.PI, 0, Math.PI * 2);
      co.fill();
    }
  }

  // 10. Hanging Medieval Guild Sign Crest
  const [sgC, sg] = makeCanvas(512, 384);
  {
    sg.fillStyle = '#40291a';
    sg.fillRect(0, 0, 512, 384);
    for (let i = 0; i < 60; i++) {
      sg.fillStyle = i % 2 === 0 ? 'rgba(96,64,38,0.22)' : 'rgba(22,12,6,0.24)';
      sg.fillRect(0, i * 6.4, 512, 3);
    }
    // iron border frame
    sg.strokeStyle = '#c89b4b';
    sg.lineWidth = 14;
    sg.strokeRect(20, 20, 472, 344);
    sg.strokeStyle = '#241a14';
    sg.lineWidth = 6;
    sg.strokeRect(32, 32, 448, 320);

    // shield backdrop
    sg.fillStyle = '#231c1d';
    sg.beginPath();
    sg.moveTo(256, 62);
    sg.lineTo(356, 98);
    sg.lineTo(340, 224);
    sg.quadraticCurveTo(256, 286, 256, 286);
    sg.quadraticCurveTo(172, 224, 172, 224);
    sg.lineTo(156, 98);
    sg.closePath();
    sg.fill();
    sg.strokeStyle = '#d9a44a';
    sg.lineWidth = 6;
    sg.stroke();

    // anvil emblem
    sg.fillStyle = '#e5bc69';
    sg.beginPath();
    sg.moveTo(196, 176);
    sg.lineTo(314, 176);
    sg.lineTo(336, 162);
    sg.lineTo(298, 162);
    sg.lineTo(298, 198);
    sg.lineTo(278, 206);
    sg.lineTo(288, 232);
    sg.lineTo(222, 232);
    sg.lineTo(232, 206);
    sg.lineTo(212, 198);
    sg.closePath();
    sg.fill();

    // crossed hammer
    sg.save();
    sg.translate(256, 134);
    sg.rotate(-0.42);
    sg.fillStyle = '#a47548';
    sg.fillRect(-5, -24, 10, 68);
    sg.fillStyle = '#f2cc7b';
    sg.fillRect(-24, -36, 48, 20);
    sg.restore();

    // glowing ember spark
    sg.fillStyle = '#ff9238';
    sg.beginPath();
    sg.arc(285, 114, 6, 0, Math.PI * 2);
    sg.fill();

    // label text
    sg.fillStyle = '#f2d394';
    sg.font = '700 42px Georgia, serif';
    sg.textAlign = 'center';
    sg.fillText('EMBERTHORN', 256, 332);
  }

  // 11. Leaded Glowing Amber Window
  const [wnC, wn] = makeCanvas(256, 320);
  {
    const g = wn.createLinearGradient(0, 0, 0, 320);
    g.addColorStop(0, '#ffe49e');
    g.addColorStop(0.55, '#f29f38');
    g.addColorStop(1, '#c7641d');
    wn.fillStyle = g;
    wn.fillRect(0, 0, 256, 320);

    // subtle diamond lead lattice
    wn.strokeStyle = '#2b2019';
    wn.lineWidth = 6;
    for (let i = -256; i < 512; i += 48) {
      wn.beginPath();
      wn.moveTo(i, 0);
      wn.lineTo(i + 260, 320);
      wn.stroke();
      wn.beginPath();
      wn.moveTo(i + 260, 0);
      wn.lineTo(i, 320);
      wn.stroke();
    }
    // central cross muntin
    wn.lineWidth = 10;
    wn.beginPath();
    wn.moveTo(128, 0);
    wn.lineTo(128, 320);
    wn.moveTo(0, 160);
    wn.lineTo(256, 160);
    wn.stroke();
  }

  // 12. Parchment Blueprint
  const [bpC, bp] = makeCanvas(256, 192);
  {
    bp.fillStyle = '#e3cfa1';
    bp.fillRect(0, 0, 256, 192);
    bp.strokeStyle = '#9f7d4c';
    bp.lineWidth = 6;
    bp.strokeRect(8, 8, 240, 176);

    // sketched sword blueprint
    bp.strokeStyle = '#3b2b1d';
    bp.lineWidth = 3;
    bp.beginPath();
    bp.moveTo(36, 96);
    bp.lineTo(192, 96);
    bp.lineTo(220, 96);
    bp.moveTo(86, 62);
    bp.lineTo(86, 130);
    bp.stroke();
    bp.beginPath();
    bp.moveTo(92, 82);
    bp.lineTo(188, 86);
    bp.lineTo(222, 96);
    bp.lineTo(188, 106);
    bp.lineTo(92, 110);
    bp.stroke();
    // runes
    bp.fillStyle = '#3d6ea6';
    bp.font = 'bold 16px Georgia, serif';
    bp.fillText('RUNE BLADE', 110, 48);
    bp.fillStyle = '#6c5132';
    bp.fillRect(108, 146, 104, 3);
    bp.fillRect(108, 158, 72, 3);
  }

  // 13. Particle Sprites (Glow, Smoke, Spark, Contact Shadow)
  const [glC, gl] = makeCanvas(128, 128);
  {
    const g = gl.createRadialGradient(64, 64, 2, 64, 64, 62);
    g.addColorStop(0, 'rgba(255,250,220,1)');
    g.addColorStop(0.28, 'rgba(255,168,68,0.85)');
    g.addColorStop(0.65, 'rgba(255,92,22,0.28)');
    g.addColorStop(1, 'rgba(255,60,10,0)');
    gl.fillStyle = g;
    gl.fillRect(0, 0, 128, 128);
  }

  const [smC, sm] = makeCanvas(128, 128);
  {
    const rand = mulberry32(1111);
    for (let i = 0; i < 6; i++) {
      const cx = 64 + (rand() - 0.5) * 26;
      const cy = 64 + (rand() - 0.5) * 26;
      const r = 34 + rand() * 20;
      const g = sm.createRadialGradient(cx, cy, 4, cx, cy, r);
      g.addColorStop(0, 'rgba(218,214,210,0.42)');
      g.addColorStop(0.6, 'rgba(170,166,164,0.22)');
      g.addColorStop(1, 'rgba(120,118,120,0)');
      sm.fillStyle = g;
      sm.beginPath();
      sm.arc(cx, cy, r, 0, Math.PI * 2);
      sm.fill();
    }
  }

  const [spC, sp] = makeCanvas(64, 64);
  {
    const g = sp.createRadialGradient(32, 32, 1, 32, 32, 30);
    g.addColorStop(0, 'rgba(255,255,240,1)');
    g.addColorStop(0.35, 'rgba(255,204,92,0.95)');
    g.addColorStop(0.75, 'rgba(255,112,24,0.4)');
    g.addColorStop(1, 'rgba(255,80,10,0)');
    sp.fillStyle = g;
    sp.fillRect(0, 0, 64, 64);
  }

  const [csC, cs] = makeCanvas(256, 256);
  {
    const g = cs.createRadialGradient(128, 128, 20, 128, 128, 124);
    g.addColorStop(0, 'rgba(0,0,0,0.52)');
    g.addColorStop(0.55, 'rgba(0,0,0,0.24)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    cs.fillStyle = g;
    cs.fillRect(0, 0, 256, 256);
  }

  // 14. Glowing Arcane Training Rune Circle
  const [rcC, rc] = makeCanvas(512, 512);
  {
    rc.fillStyle = '#252630';
    rc.fillRect(0, 0, 512, 512);

    // Subtle stone concentric radial base
    const g = rc.createRadialGradient(256, 256, 20, 256, 256, 256);
    g.addColorStop(0, '#2a3548');
    g.addColorStop(0.6, '#232634');
    g.addColorStop(1, '#1b1d26');
    rc.fillStyle = g;
    rc.beginPath();
    rc.arc(256, 256, 254, 0, Math.PI * 2);
    rc.fill();

    // Glowing arcane cyan-violet rings
    const drawRing = (r: number, width: number, color: string) => {
      rc.strokeStyle = color;
      rc.lineWidth = width;
      rc.beginPath();
      rc.arc(256, 256, r, 0, Math.PI * 2);
      rc.stroke();
    };
    drawRing(236, 8, '#55d8ff');
    drawRing(218, 4, '#a27bff');
    drawRing(168, 6, '#55d8ff');
    drawRing(102, 5, '#7de7ff');

    // Six-pointed arcane hexagram
    rc.strokeStyle = '#7bdfff';
    rc.lineWidth = 4;
    for (let rot = 0; rot < 2; rot++) {
      rc.beginPath();
      for (let i = 0; i <= 3; i++) {
        const a = (i / 3) * Math.PI * 2 + rot * (Math.PI / 3) - Math.PI / 2;
        const x = 256 + Math.cos(a) * 165;
        const y = 256 + Math.sin(a) * 165;
        if (i === 0) rc.moveTo(x, y);
        else rc.lineTo(x, y);
      }
      rc.stroke();
    }

    // Radial rune ticks around outer band
    rc.save();
    rc.translate(256, 256);
    for (let i = 0; i < 24; i++) {
      rc.rotate((Math.PI * 2) / 24);
      rc.fillStyle = i % 2 === 0 ? '#a9f0ff' : '#c09eff';
      rc.fillRect(-3, -206, 6, 26);
      rc.fillRect(-8, -196, 16, 4);
    }
    rc.restore();

    // Central star burst
    const cg = rc.createRadialGradient(256, 256, 4, 256, 256, 72);
    cg.addColorStop(0, 'rgba(130,242,255,0.68)');
    cg.addColorStop(0.5, 'rgba(145,105,255,0.3)');
    cg.addColorStop(1, 'rgba(0,0,0,0)');
    rc.fillStyle = cg;
    rc.beginPath();
    rc.arc(256, 256, 72, 0, Math.PI * 2);
    rc.fill();
  }

  // 15. Wizard Tower Stained-Glass Window (Arcane Cyan & Violet)
  const [mwC, mw] = makeCanvas(256, 320);
  {
    const g = mw.createLinearGradient(0, 0, 0, 320);
    g.addColorStop(0, '#c6f6ff');
    g.addColorStop(0.45, '#59b9ff');
    g.addColorStop(1, '#7a52d4');
    mw.fillStyle = g;
    mw.fillRect(0, 0, 256, 320);
    mw.strokeStyle = '#1f1c2b';
    mw.lineWidth = 7;
    for (let i = -256; i < 512; i += 48) {
      mw.beginPath();
      mw.moveTo(i, 0);
      mw.lineTo(i + 260, 320);
      mw.stroke();
      mw.beginPath();
      mw.moveTo(i + 260, 0);
      mw.lineTo(i, 320);
      mw.stroke();
    }
    mw.strokeStyle = '#d4aa52';
    mw.lineWidth = 10;
    mw.beginPath();
    mw.arc(128, 128, 52, 0, Math.PI * 2);
    mw.stroke();
    mw.strokeStyle = '#1f1c2b';
    mw.lineWidth = 9;
    mw.beginPath();
    mw.moveTo(128, 0);
    mw.lineTo(128, 320);
    mw.moveTo(0, 172);
    mw.lineTo(256, 172);
    mw.stroke();
  }

  // 16. Open Grimoire Spellbook Page
  const [gmC, gm] = makeCanvas(256, 192);
  {
    gm.fillStyle = '#eadbb7';
    gm.fillRect(0, 0, 256, 192);
    gm.fillStyle = 'rgba(110,84,52,0.35)';
    gm.fillRect(124, 0, 8, 192);
    // Left page arcane circle diagram
    gm.strokeStyle = '#2d6ea8';
    gm.lineWidth = 3;
    gm.beginPath();
    gm.arc(62, 86, 34, 0, Math.PI * 2);
    gm.stroke();
    gm.beginPath();
    gm.moveTo(62, 52);
    gm.lineTo(92, 108);
    gm.lineTo(32, 108);
    gm.closePath();
    gm.stroke();
    // Right page spell script lines
    gm.fillStyle = '#5e3c24';
    for (let y = 34; y < 156; y += 16) {
      gm.fillRect(146, y, 76 - ((y * 7) % 24), 4);
    }
    gm.fillStyle = '#7e48d1';
    gm.fillRect(146, 152, 42, 6);
  }

  // 17. Royal Indigo/Midnight Slate Roof Shingles (Magic Tower)
  const [msC, ms] = makeCanvas(512, 512);
  {
    const rand = mulberry32(1707);
    ms.fillStyle = '#181c33';
    ms.fillRect(0, 0, 512, 512);
    const rows = 12;
    const rh = 512 / rows;
    const cols = 10;
    const cw = 512 / cols;
    for (let r = 0; r < rows; r++) {
      const off = (r % 2) * (cw * 0.5);
      for (let c = -1; c <= cols; c++) {
        const x = c * cw + off;
        const y = r * rh;
        const rr = 34 + Math.floor(rand() * 24);
        const gg = 46 + Math.floor(rand() * 28);
        const bb = 98 + Math.floor(rand() * 44);
        ms.fillStyle = `rgb(${rr},${gg},${bb})`;
        ms.beginPath();
        ms.roundRect(x + 2, y + 1, cw - 4, rh + 2, [2, 2, 11, 11]);
        ms.fill();
        ms.fillStyle = 'rgba(10,12,24,0.45)';
        ms.fillRect(x + 3, y + rh - 5, cw - 6, 5);
        if (rand() > 0.91) {
          // occasional gold-leaf celestial accent shingle
          ms.fillStyle = 'rgba(218,176,88,0.42)';
          ms.fillRect(x + 8, y + 6, cw - 16, rh - 14);
        }
      }
    }
  }

  // 18. Market Striped Fabric Awnings (woven canvas texture with subtle seam shading)
  const makeAwningCanvas = (primary: string, cream: string, seed: number): HTMLCanvasElement => {
    const [c, ctx] = makeCanvas(256, 256);
    const rand = mulberry32(seed);
    const stripes = 8;
    const sw = 256 / stripes;
    for (let i = 0; i < stripes; i++) {
      ctx.fillStyle = i % 2 === 0 ? primary : cream;
      ctx.fillRect(i * sw, 0, sw, 256);
      ctx.fillStyle = 'rgba(0,0,0,0.08)';
      ctx.fillRect(i * sw, 0, 2, 256);
    }
    // subtle cloth weave lines
    for (let y = 0; y < 256; y += 6) {
      ctx.fillStyle = y % 12 === 0 ? 'rgba(255,255,255,0.05)' : 'rgba(25,18,14,0.06)';
      ctx.fillRect(0, y, 256, 2);
    }
    // gentle weathering flecks & bottom hem darkening
    for (let i = 0; i < 65; i++) {
      ctx.fillStyle = rand() > 0.5 ? 'rgba(48,32,20,0.08)' : 'rgba(255,245,220,0.07)';
      ctx.fillRect(rand() * 256, rand() * 256, 4 + rand() * 8, 2 + rand() * 4);
    }
    const g = ctx.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, 'rgba(0,0,0,0.12)');
    g.addColorStop(0.5, 'rgba(0,0,0,0)');
    g.addColorStop(1, 'rgba(28,18,12,0.28)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
    return c;
  };
  const awRedC = makeAwningCanvas('#9d3430', '#e8d7b8', 1801);
  const awGoldC = makeAwningCanvas('#c28b2c', '#eee0c4', 1802);
  const awTealC = makeAwningCanvas('#2c6b6a', '#e6dac0', 1803);
  const awPlumC = makeAwningCanvas('#6b3868', '#e5d4be', 1804);

  // 19. Town Market Notice Board (pinned parchment scrolls & guild seal)
  const [nbC, nb] = makeCanvas(512, 320);
  {
    const rand = mulberry32(1901);
    nb.fillStyle = '#5a3d27';
    nb.fillRect(0, 0, 512, 320);
    for (let p = 0; p < 5; p++) {
      nb.fillStyle = p % 2 === 0 ? 'rgba(110,76,48,0.32)' : 'rgba(28,18,10,0.28)';
      nb.fillRect(0, p * 64, 512, 3);
    }
    // Pinned parchment flyers
    const notes: Array<[number, number, number, number, string, number]> = [
      [34, 34, 128, 152, '#eadab2', -0.06],
      [186, 28, 148, 174, '#f0e3c0', 0.04],
      [356, 42, 120, 134, '#e3d0a5', -0.03],
      [88, 186, 136, 102, '#e8d8b0', 0.05],
      [284, 198, 156, 94, '#dfc99b', -0.04],
    ];
    notes.forEach(([x, y, w, h, col, rot]) => {
      nb.save();
      nb.translate(x + w / 2, y + h / 2);
      nb.rotate(rot);
      nb.fillStyle = 'rgba(0,0,0,0.25)';
      nb.fillRect(-w / 2 + 4, -h / 2 + 5, w, h);
      nb.fillStyle = col;
      nb.fillRect(-w / 2, -h / 2, w, h);
      nb.strokeStyle = '#a68757';
      nb.lineWidth = 3;
      nb.strokeRect(-w / 2 + 4, -h / 2 + 4, w - 8, h - 8);
      // inked text lines
      nb.fillStyle = '#4c3420';
      for (let ly = -h / 2 + 24; ly < h / 2 - 16; ly += 14) {
        nb.fillRect(-w / 2 + 16, ly, (w - 32) * (0.58 + rand() * 0.36), 4);
      }
      // red wax seal / pin
      nb.fillStyle = '#a8342e';
      nb.beginPath();
      nb.arc(0, -h / 2 + 10, 6, 0, Math.PI * 2);
      nb.fill();
      nb.restore();
    });
  }

  // 20. Tilled Farmland Soil Furrows
  const [slC, sl] = makeCanvas(256, 256);
  {
    const rand = mulberry32(2001);
    sl.fillStyle = '#3c291b';
    sl.fillRect(0, 0, 256, 256);
    const furrows = 6;
    const fh = 256 / furrows;
    for (let i = 0; i < furrows; i++) {
      const y = i * fh;
      const g = sl.createLinearGradient(0, y, 0, y + fh);
      g.addColorStop(0, '#2a1c12');
      g.addColorStop(0.38, '#5a3d28');
      g.addColorStop(0.65, '#4c3422');
      g.addColorStop(1, '#261910');
      sl.fillStyle = g;
      sl.fillRect(0, y, 256, fh);
    }
    for (let i = 0; i < 420; i++) {
      sl.fillStyle = rand() > 0.5 ? 'rgba(116,86,58,0.28)' : 'rgba(22,14,9,0.34)';
      sl.fillRect(rand() * 256, rand() * 256, 3 + rand() * 5, 2 + rand() * 4);
    }
  }

  // 21. Warm Terracotta Clay Roof Tiles (Hero Cottage & Windmill)
  const [rtC, rt] = makeCanvas(512, 512);
  {
    const rand = mulberry32(2101);
    rt.fillStyle = '#47251d';
    rt.fillRect(0, 0, 512, 512);
    const rows = 12;
    const rh = 512 / rows;
    const cols = 10;
    const cw = 512 / cols;
    for (let r = 0; r < rows; r++) {
      const off = (r % 2) * (cw * 0.5);
      for (let c = -1; c <= cols; c++) {
        const x = c * cw + off;
        const y = r * rh;
        const rr = 148 + Math.floor(rand() * 34);
        const gg = 72 + Math.floor(rand() * 22);
        const bb = 48 + Math.floor(rand() * 18);
        rt.fillStyle = `rgb(${rr},${gg},${bb})`;
        rt.beginPath();
        rt.roundRect(x + 2, y + 1, cw - 4, rh + 2, [2, 2, 12, 12]);
        rt.fill();
        rt.fillStyle = 'rgba(38,16,10,0.42)';
        rt.fillRect(x + 3, y + rh - 5, cw - 6, 5);
        rt.fillStyle = 'rgba(255,210,175,0.12)';
        rt.fillRect(x + 6, y + 2, cw - 12, 4);
      }
    }
  }

  return {
    stoneMap: track(finalizeTexture(stC, true, maxAnisotropy, 1.5, 1.5)),
    stoneBump: track(finalizeTexture(stBC, false, maxAnisotropy, 1.5, 1.5)),
    cobbleMap: track(finalizeTexture(cbC, true, maxAnisotropy, 3, 3)),
    cobbleBump: track(finalizeTexture(cbBC, false, maxAnisotropy, 3, 3)),
    plasterMap: track(finalizeTexture(plC, true, maxAnisotropy, 1, 1)),
    plasterBump: track(finalizeTexture(plBC, false, maxAnisotropy, 1, 1)),
    woodMap: track(finalizeTexture(wdC, true, maxAnisotropy, 1, 1)),
    woodBump: track(finalizeTexture(wdBC, false, maxAnisotropy, 1, 1)),
    plankMap: track(finalizeTexture(pkC, true, maxAnisotropy, 1, 1)),
    plankBump: track(finalizeTexture(pkBC, false, maxAnisotropy, 1, 1)),
    shingleMap: track(finalizeTexture(shC, true, maxAnisotropy, 2.2, 1.6)),
    shingleBump: track(finalizeTexture(shBC, false, maxAnisotropy, 2.2, 1.6)),
    grassMap: track(finalizeTexture(grC, true, maxAnisotropy, 3.5, 3.5)),
    grassBump: track(finalizeTexture(grBC, false, maxAnisotropy, 3.5, 3.5)),
    earthMap: track(finalizeTexture(eaC, true, maxAnisotropy, 2.5, 1)),
    coalMap: track(finalizeTexture(coC, true, maxAnisotropy, 1, 1)),
    coalEmissive: track(finalizeTexture(coEC, true, maxAnisotropy, 1, 1)),
    signMap: track(finalizeTexture(sgC, true, maxAnisotropy, 1, 1)),
    windowMap: track(finalizeTexture(wnC, true, maxAnisotropy, 1, 1)),
    blueprintMap: track(finalizeTexture(bpC, true, maxAnisotropy, 1, 1)),
    runeCircleMap: track(finalizeTexture(rcC, true, maxAnisotropy, 1, 1)),
    magicWindowMap: track(finalizeTexture(mwC, true, maxAnisotropy, 1, 1)),
    grimoireMap: track(finalizeTexture(gmC, true, maxAnisotropy, 1, 1)),
    magicShingleMap: track(finalizeTexture(msC, true, maxAnisotropy, 2.2, 1.8)),
    awningRedMap: track(finalizeTexture(awRedC, true, maxAnisotropy, 1.4, 1)),
    awningGoldMap: track(finalizeTexture(awGoldC, true, maxAnisotropy, 1.4, 1)),
    awningTealMap: track(finalizeTexture(awTealC, true, maxAnisotropy, 1.4, 1)),
    awningPlumMap: track(finalizeTexture(awPlumC, true, maxAnisotropy, 1.4, 1)),
    noticeBoardMap: track(finalizeTexture(nbC, true, maxAnisotropy, 1, 1)),
    soilMap: track(finalizeTexture(slC, true, maxAnisotropy, 2, 2)),
    roofTerracottaMap: track(finalizeTexture(rtC, true, maxAnisotropy, 2.2, 1.6)),
    glowSprite: track(finalizeTexture(glC, true, 1, 1, 1)),
    smokeSprite: track(finalizeTexture(smC, true, 1, 1, 1)),
    sparkSprite: track(finalizeTexture(spC, true, 1, 1, 1)),
    shadowSprite: track(finalizeTexture(csC, true, 1, 1, 1)),
    dispose: () => {
      all.forEach((t) => t.dispose());
    },
  };
}
