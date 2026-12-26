import * as THREE from 'three';
import { MaterialLibrary } from './materials';

function createFramedWindow(
  mats: MaterialLibrary,
  windowGlassMeshes: THREE.Mesh[],
  w = 0.92,
  h = 1.18
): THREE.Group {
  const g = new THREE.Group();

  // glowing leaded pane
  const pane = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.06), mats.windowGlow);
  windowGlassMeshes.push(pane);
  g.add(pane);

  // timber frame
  const fTop = new THREE.Mesh(new THREE.BoxGeometry(w + 0.24, 0.12, 0.16), mats.darkOak);
  fTop.position.set(0, h / 2 + 0.05, 0.04);
  const fBot = new THREE.Mesh(new THREE.BoxGeometry(w + 0.3, 0.13, 0.22), mats.darkOak);
  fBot.position.set(0, -h / 2 - 0.05, 0.06);
  const fL = new THREE.Mesh(new THREE.BoxGeometry(0.11, h + 0.04, 0.14), mats.darkOak);
  fL.position.set(-w / 2 - 0.05, 0, 0.03);
  const fR = new THREE.Mesh(new THREE.BoxGeometry(0.11, h + 0.04, 0.14), mats.darkOak);
  fR.position.set(w / 2 + 0.05, 0, 0.03);
  g.add(fTop, fBot, fL, fR);

  // wooden shutters angled slightly open
  for (const side of [-1, 1]) {
    const shutter = new THREE.Mesh(
      new THREE.BoxGeometry(w * 0.42, h, 0.05),
      mats.warmWood
    );
    shutter.position.set(side * (w / 2 + 0.27), 0, 0.1);
    shutter.rotation.y = side * -0.42;
    shutter.castShadow = true;
    g.add(shutter);
  }

  return g;
}

function createHangingLantern(
  mats: MaterialLibrary,
  lanternGlassMeshes: THREE.Mesh[],
  chainLen = 0.34
): THREE.Group {
  const g = new THREE.Group();
  const chain = new THREE.Mesh(
    new THREE.CylinderGeometry(0.02, 0.02, chainLen, 6),
    mats.iron
  );
  chain.position.y = -chainLen / 2;
  g.add(chain);

  const hood = new THREE.Mesh(
    new THREE.ConeGeometry(0.2, 0.15, 4),
    mats.darkIron
  );
  hood.position.y = -chainLen - 0.04;
  hood.rotation.y = Math.PI / 4;
  g.add(hood);

  const glass = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.09, 0.22, 6),
    mats.lanternGlass
  );
  glass.position.y = -chainLen - 0.18;
  lanternGlassMeshes.push(glass);
  g.add(glass);

  const foot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.13, 0.1, 0.06, 6),
    mats.darkIron
  );
  foot.position.y = -chainLen - 0.32;
  g.add(foot);

  return g;
}

export interface ShopBuild {
  group: THREE.Group;
  signPivot: THREE.Object3D;
  hangingLanterns: THREE.Object3D[];
  pennantPivot: THREE.Object3D;
  chimneyTop: THREE.Vector3;
}

export function buildBlacksmithShop(
  mats: MaterialLibrary,
  windowGlassMeshes: THREE.Mesh[],
  lanternGlassMeshes: THREE.Mesh[]
): ShopBuild {
  const group = new THREE.Group();
  const hangingLanterns: THREE.Object3D[] = [];

  // Building core sits at X: [-5.6, 0.8] (width 6.4, center -2.4), Z: [-5.0, -0.4] (depth 4.6, center -2.7)
  const bx = -2.4;
  const bz = -2.7;
  const bw = 6.4;
  const bd = 4.6;

  // === GROUND FLOOR: Heavy Cobblestone / Masonry ===
  const lowerWall = new THREE.Mesh(
    new THREE.BoxGeometry(bw, 2.95, bd),
    mats.stone
  );
  lowerWall.position.set(bx, 1.475, bz);
  lowerWall.castShadow = true;
  lowerWall.receiveShadow = true;
  group.add(lowerWall);

  // Corner stone quoins for rich medieval silhouette
  const cornerPositions: Array<[number, number]> = [
    [bx - bw / 2, bz - bd / 2],
    [bx + bw / 2, bz - bd / 2],
    [bx - bw / 2, bz + bd / 2],
    [bx + bw / 2, bz + bd / 2],
  ];
  cornerPositions.forEach(([cx, cz]) => {
    for (let qy = 0.28; qy < 2.85; qy += 0.52) {
      const q = new THREE.Mesh(
        new THREE.BoxGeometry(0.42, 0.36, 0.42),
        mats.stoneDark
      );
      q.position.set(cx, qy, cz);
      q.castShadow = true;
      q.receiveShadow = true;
      group.add(q);
    }
  });

  // Heavy arched wooden entrance door on front-right of stone wall
  const doorFrame = new THREE.Group();
  doorFrame.position.set(-0.35, 0.14, -0.37);
  const doorArch = new THREE.Mesh(
    new THREE.BoxGeometry(1.18, 2.1, 0.18),
    mats.stoneDark
  );
  doorArch.position.y = 1.05;
  doorFrame.add(doorArch);
  const doorSlab = new THREE.Mesh(
    new THREE.BoxGeometry(0.92, 1.92, 0.1),
    mats.plank
  );
  doorSlab.position.set(0, 0.96, 0.08);
  doorSlab.castShadow = true;
  doorFrame.add(doorSlab);
  // Iron strap hinges & handle ring
  for (const hy of [0.45, 1.38]) {
    const strap = new THREE.Mesh(
      new THREE.BoxGeometry(0.76, 0.08, 0.04),
      mats.darkIron
    );
    strap.position.set(-0.08, hy, 0.14);
    doorFrame.add(strap);
  }
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.02, 6, 12), mats.brass);
  ring.position.set(0.28, 0.98, 0.16);
  doorFrame.add(ring);
  group.add(doorFrame);

  // Side lower ground window facing right (+X)
  const lowerWin = createFramedWindow(mats, windowGlassMeshes, 0.86, 0.98);
  lowerWin.position.set(0.84, 1.65, -2.6);
  lowerWin.rotation.y = Math.PI / 2;
  group.add(lowerWin);

  // === UPPER FLOOR: Overhanging Half-Timbered Story (Medieval Jetty!) ===
  const uw = bw + 0.52;
  const ud = bd + 0.5;
  const upperFloor = new THREE.Mesh(
    new THREE.BoxGeometry(uw, 2.55, ud),
    mats.plaster
  );
  upperFloor.position.set(bx, 4.22, bz);
  upperFloor.castShadow = true;
  upperFloor.receiveShadow = true;
  group.add(upperFloor);

  // Jetty floor sill beam ring
  const jettySill = new THREE.Mesh(
    new THREE.BoxGeometry(uw + 0.16, 0.28, ud + 0.16),
    mats.darkOak
  );
  jettySill.position.set(bx, 3.0, bz);
  jettySill.castShadow = true;
  group.add(jettySill);

  // Corbel brackets supporting overhanging upper story
  for (let cx = bx - uw / 2 + 0.5; cx <= bx + uw / 2 - 0.5; cx += 1.45) {
    const corb = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 0.42, 0.34),
      mats.darkOak
    );
    corb.position.set(cx, 2.74, bz + bd / 2 + 0.06);
    corb.castShadow = true;
    group.add(corb);
  }

  // Timber framing verticals & horizontals on upper story
  const beamThick = 0.2;
  // top plate
  const topPlate = new THREE.Mesh(
    new THREE.BoxGeometry(uw + 0.14, 0.22, ud + 0.14),
    mats.darkOak
  );
  topPlate.position.set(bx, 5.42, bz);
  topPlate.castShadow = true;
  group.add(topPlate);

  // front & back timber posts
  for (const sideZ of [-1, 1]) {
    const pz = bz + sideZ * (ud / 2 + 0.02);
    for (let px = bx - uw / 2; px <= bx + uw / 2 + 0.01; px += uw / 4) {
      const post = new THREE.Mesh(
        new THREE.BoxGeometry(beamThick, 2.55, 0.14),
        mats.darkOak
      );
      post.position.set(px, 4.22, pz);
      post.castShadow = true;
      group.add(post);
    }
    // horizontal waist beam
    const mid = new THREE.Mesh(
      new THREE.BoxGeometry(uw + 0.08, 0.16, 0.12),
      mats.darkOak
    );
    mid.position.set(bx, 4.08, pz);
    group.add(mid);
    // diagonal timber braces at corners
    for (const s of [-1, 1]) {
      const diag = new THREE.Mesh(
        new THREE.BoxGeometry(0.13, 1.38, 0.1),
        mats.darkOak
      );
      diag.position.set(bx + s * (uw / 2 - 0.85), 4.7, pz);
      diag.rotation.z = s * 0.62;
      group.add(diag);
    }
  }

  // left & right side timber posts
  for (const sideX of [-1, 1]) {
    const px = bx + sideX * (uw / 2 + 0.02);
    for (const pz of [bz - ud / 2, bz, bz + ud / 2]) {
      const post = new THREE.Mesh(
        new THREE.BoxGeometry(0.14, 2.55, beamThick),
        mats.darkOak
      );
      post.position.set(px, 4.22, pz);
      post.castShadow = true;
      group.add(post);
    }
    const mid = new THREE.Mesh(
      new THREE.BoxGeometry(0.12, 0.16, ud + 0.08),
      mats.darkOak
    );
    mid.position.set(px, 4.08, bz);
    group.add(mid);
  }

  // Glowing leaded upper windows
  const frontUpperWin1 = createFramedWindow(mats, windowGlassMeshes, 0.96, 1.15);
  frontUpperWin1.position.set(-1.3, 4.42, bz + ud / 2 + 0.04);
  group.add(frontUpperWin1);

  const frontUpperWin2 = createFramedWindow(mats, windowGlassMeshes, 0.82, 1.05);
  frontUpperWin2.position.set(-3.95, 4.42, bz + ud / 2 + 0.04);
  group.add(frontUpperWin2);

  const rightUpperWin = createFramedWindow(mats, windowGlassMeshes, 0.95, 1.15);
  rightUpperWin.position.set(bx + uw / 2 + 0.04, 4.42, bz);
  rightUpperWin.rotation.y = Math.PI / 2;
  group.add(rightUpperWin);

  const backUpperWin = createFramedWindow(mats, windowGlassMeshes, 0.92, 1.1);
  backUpperWin.position.set(-1.9, 4.42, bz - ud / 2 - 0.04);
  backUpperWin.rotation.y = Math.PI;
  group.add(backUpperWin);

  // Charming wooden flower boxes beneath front & right upper windows
  const addFlowerBox = (x: number, y: number, z: number, ry: number, width: number) => {
    const fb = new THREE.Group();
    fb.position.set(x, y, z);
    fb.rotation.y = ry;
    const trough = new THREE.Mesh(
      new THREE.BoxGeometry(width, 0.22, 0.26),
      mats.warmWood
    );
    trough.castShadow = true;
    fb.add(trough);
    for (const bxOff of [-width * 0.34, 0, width * 0.34]) {
      const foliage = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.13, 0),
        mats.foliageMid
      );
      foliage.position.set(bxOff, 0.14, 0.02);
      foliage.scale.set(1.15, 0.85, 0.9);
      fb.add(foliage);
      const bloom = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.055),
        bxOff === 0 ? mats.brass : mats.tunicRust
      );
      bloom.position.set(bxOff + 0.04, 0.24, 0.06);
      fb.add(bloom);
    }
    group.add(fb);
  };
  addFlowerBox(-1.3, 3.68, bz + ud / 2 + 0.19, 0, 1.04);
  addFlowerBox(bx + uw / 2 + 0.19, 3.68, bz, Math.PI / 2, 1.02);

  // === GABLED PITCHED SHINGLE ROOF ===
  const gableShape = new THREE.Shape();
  const halfSpan = ud / 2 + 0.1;
  const roofRise = 2.85;
  gableShape.moveTo(-halfSpan, 0);
  gableShape.lineTo(0, roofRise);
  gableShape.lineTo(halfSpan, 0);
  gableShape.closePath();

  const gableExtrude = new THREE.ExtrudeGeometry(gableShape, {
    depth: uw,
    bevelEnabled: false,
  });
  gableExtrude.rotateY(Math.PI / 2);
  const gable = new THREE.Mesh(gableExtrude, mats.plaster);
  gable.position.set(bx - uw / 2, 5.45, bz);
  gable.castShadow = true;
  gable.receiveShadow = true;
  group.add(gable);

  // Two sloping shingle roof planes with generous eaves overhang
  const slopeLen = Math.hypot(halfSpan + 0.55, roofRise + 0.35);
  const slopeAngle = Math.atan2(roofRise + 0.35, halfSpan + 0.55);
  const roofLengthX = uw + 0.9;

  for (const side of [-1, 1]) {
    const roofSlab = new THREE.Mesh(
      new THREE.BoxGeometry(roofLengthX, 0.24, slopeLen),
      mats.shingle
    );
    roofSlab.position.set(
      bx,
      5.45 + roofRise / 2 - 0.05,
      bz + side * ((halfSpan + 0.55) / 2)
    );
    roofSlab.rotation.x = side * slopeAngle;
    roofSlab.castShadow = true;
    roofSlab.receiveShadow = true;
    group.add(roofSlab);
  }

  // Timber ridge beam & decorative fantasy gable finials
  const ridgeBeam = new THREE.Mesh(
    new THREE.BoxGeometry(roofLengthX + 0.25, 0.26, 0.26),
    mats.darkOak
  );
  ridgeBeam.position.set(bx, 5.45 + roofRise + 0.04, bz);
  ridgeBeam.castShadow = true;
  group.add(ridgeBeam);

  for (const s of [-1, 1]) {
    const finial = new THREE.Group();
    finial.position.set(bx + s * (roofLengthX / 2 - 0.05), 5.45 + roofRise + 0.15, bz);
    const spire = new THREE.Mesh(
      new THREE.ConeGeometry(0.11, 0.72, 4),
      mats.darkIron
    );
    spire.position.y = 0.36;
    spire.rotation.y = Math.PI / 4;
    const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.1), mats.brass);
    orb.position.y = 0.08;
    finial.add(spire, orb);
    group.add(finial);
  }

  // Small front pitched dormer window for rich medieval silhouette!
  const dormer = new THREE.Group();
  dormer.position.set(-1.35, 6.45, bz + 1.42);
  const dBody = new THREE.Mesh(
    new THREE.BoxGeometry(1.32, 1.05, 1.25),
    mats.plaster
  );
  dBody.castShadow = true;
  dormer.add(dBody);
  const dWin = createFramedWindow(mats, windowGlassMeshes, 0.62, 0.72);
  dWin.position.set(0, 0.04, 0.64);
  dormer.add(dWin);
  for (const s of [-1, 1]) {
    const dRoof = new THREE.Mesh(
      new THREE.BoxGeometry(0.95, 0.12, 1.55),
      mats.shingle
    );
    dRoof.position.set(s * 0.42, 0.68, 0.06);
    dRoof.rotation.z = s * -0.58;
    dRoof.castShadow = true;
    dormer.add(dRoof);
  }
  group.add(dormer);

  // === TALL CROOKED STONE CHIMNEY (connected directly to the Forge below!) ===
  const chimney = new THREE.Group();
  chimney.position.set(-4.35, 0, -0.8);
  const baseStack = new THREE.Mesh(
    new THREE.BoxGeometry(1.65, 4.4, 1.55),
    mats.stone
  );
  baseStack.position.y = 2.2;
  baseStack.castShadow = true;
  baseStack.receiveShadow = true;
  chimney.add(baseStack);

  const midStack = new THREE.Mesh(
    new THREE.BoxGeometry(1.26, 3.0, 1.22),
    mats.stone
  );
  midStack.position.set(-0.08, 5.7, 0.0);
  midStack.rotation.z = 0.03; // slight storybook medieval tilt!
  midStack.castShadow = true;
  midStack.receiveShadow = true;
  chimney.add(midStack);

  const topStack = new THREE.Mesh(
    new THREE.BoxGeometry(1.06, 2.0, 1.04),
    mats.stoneDark
  );
  topStack.position.set(-0.12, 7.95, 0.0);
  topStack.rotation.z = -0.025;
  topStack.castShadow = true;
  chimney.add(topStack);

  // Chimney crown lip & iron reinforcement straps
  const capRim = new THREE.Mesh(
    new THREE.BoxGeometry(1.32, 0.28, 1.3),
    mats.stoneDark
  );
  capRim.position.set(-0.14, 9.0, 0);
  capRim.castShadow = true;
  chimney.add(capRim);

  const innerFlue = new THREE.Mesh(
    new THREE.BoxGeometry(0.76, 0.12, 0.74),
    mats.darkIron
  );
  innerFlue.position.set(-0.14, 9.1, 0);
  chimney.add(innerFlue);

  for (const hy of [4.2, 6.4, 8.2]) {
    const strap = new THREE.Mesh(
      new THREE.BoxGeometry(hy < 5 ? 1.72 : hy < 7 ? 1.34 : 1.14, 0.11, hy < 5 ? 1.62 : hy < 7 ? 1.3 : 1.12),
      mats.darkIron
    );
    strap.position.set(hy < 5 ? 0 : -0.1, hy, 0);
    chimney.add(strap);
  }

  // Iron chimney rain hood on four slender posts
  for (const sx of [-0.46, 0.46]) {
    for (const sz of [-0.45, 0.45]) {
      const leg = new THREE.Mesh(
        new THREE.BoxGeometry(0.06, 0.48, 0.06),
        mats.darkIron
      );
      leg.position.set(-0.14 + sx, 9.32, sz);
      chimney.add(leg);
    }
  }
  const rainHood = new THREE.Mesh(
    new THREE.ConeGeometry(0.95, 0.34, 4),
    mats.darkIron
  );
  rainHood.rotation.y = Math.PI / 4;
  rainHood.position.set(-0.14, 9.72, 0);
  rainHood.castShadow = true;
  chimney.add(rainHood);

  // Trailing green ivy clusters climbing the left masonry chimney flank
  const ivySpots: Array<[number, number, number, number]> = [
    [-0.86, 2.5, 0.25, 0.26],
    [-0.88, 3.05, 0.12, 0.22],
    [-0.85, 3.65, -0.08, 0.24],
    [-0.76, 4.35, 0.14, 0.2],
    [-0.72, 4.95, 0.02, 0.18],
    [-0.74, 5.55, -0.18, 0.17],
  ];
  ivySpots.forEach(([ix, iy, iz, ir], idx) => {
    const leaf = new THREE.Mesh(
      new THREE.IcosahedronGeometry(ir, 0),
      idx % 2 === 0 ? mats.foliageDark : mats.foliageLight
    );
    leaf.position.set(ix, iy, iz);
    leaf.scale.set(0.65, 1.0, 1.15);
    chimney.add(leaf);
  });
  group.add(chimney);

  // === FRONT OPEN-AIR LEAN-TO FORGING CANOPY ===
  const canopyRoof = new THREE.Mesh(
    new THREE.BoxGeometry(7.7, 0.18, 4.1),
    mats.shingle
  );
  canopyRoof.position.set(-1.5, 2.86, 1.48);
  canopyRoof.rotation.x = 0.21;
  canopyRoof.castShadow = true;
  canopyRoof.receiveShadow = true;
  group.add(canopyRoof);

  // Front fascia beam across canopy posts
  const fascia = new THREE.Mesh(
    new THREE.BoxGeometry(7.72, 0.2, 0.22),
    mats.darkOak
  );
  fascia.position.set(-1.5, 2.42, 3.38);
  fascia.castShadow = true;
  group.add(fascia);

  // Sturdy chamfered oak canopy posts with stone plinth bases & knee braces
  const postXs = [-5.0, -1.5, 2.0];
  postXs.forEach((px) => {
    const pBase = new THREE.Mesh(
      new THREE.BoxGeometry(0.4, 0.26, 0.4),
      mats.stoneDark
    );
    pBase.position.set(px, 0.27, 3.36);
    pBase.receiveShadow = true;
    pBase.castShadow = true;
    group.add(pBase);

    const post = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 2.1, 0.24),
      mats.darkOak
    );
    post.position.set(px, 1.42, 3.36);
    post.castShadow = true;
    group.add(post);

    // angled knee braces
    for (const dir of [-1, 1]) {
      if ((px === -5.0 && dir === -1) || (px === 2.0 && dir === 1)) continue;
      const brace = new THREE.Mesh(
        new THREE.BoxGeometry(0.58, 0.12, 0.12),
        mats.darkOak
      );
      brace.position.set(px + dir * 0.28, 2.18, 3.36);
      brace.rotation.z = dir * 0.72;
      group.add(brace);
    }
  });

  // Hanging oil lanterns under front canopy eaves
  for (const lx of [-3.25, 0.25, 1.98]) {
    const lantern = createHangingLantern(mats, lanternGlassMeshes, 0.36);
    lantern.position.set(lx, 2.42, 3.55);
    group.add(lantern);
    hangingLanterns.push(lantern);
  }

  // Side awning extending right over weapon display rack (X: 0.8 -> 4.3)
  const sideAwning = new THREE.Mesh(
    new THREE.BoxGeometry(3.6, 0.14, 2.6),
    mats.shingle
  );
  sideAwning.position.set(2.55, 2.48, -1.65);
  sideAwning.rotation.z = -0.22;
  sideAwning.castShadow = true;
  sideAwning.receiveShadow = true;
  group.add(sideAwning);

  const sideFascia = new THREE.Mesh(
    new THREE.BoxGeometry(0.18, 0.18, 2.6),
    mats.darkOak
  );
  sideFascia.position.set(4.25, 2.08, -1.65);
  group.add(sideFascia);

  for (const sz of [-2.75, -0.55]) {
    const sPost = new THREE.Mesh(
      new THREE.BoxGeometry(0.2, 2.06, 0.2),
      mats.darkOak
    );
    sPost.position.set(4.22, 1.03, sz);
    sPost.castShadow = true;
    group.add(sPost);
  }

  // === SWAYING WROUGHT-IRON GUILD SIGN ("EMBERTHORN") ===
  const bracket = new THREE.Group();
  bracket.position.set(1.06, 4.1, -0.02);
  const armBar = new THREE.Mesh(
    new THREE.BoxGeometry(1.18, 0.08, 0.08),
    mats.darkIron
  );
  armBar.position.set(0.58, 0, 0);
  bracket.add(armBar);
  const scroll = new THREE.Mesh(
    new THREE.TorusGeometry(0.22, 0.03, 6, 12, Math.PI * 1.4),
    mats.darkIron
  );
  scroll.position.set(0.32, 0.2, 0);
  bracket.add(scroll);
  const tip = new THREE.Mesh(
    new THREE.ConeGeometry(0.06, 0.16, 4),
    mats.brass
  );
  tip.rotation.z = -Math.PI / 2;
  tip.position.set(1.22, 0, 0);
  bracket.add(tip);

  const signPivot = new THREE.Group();
  signPivot.position.set(0.68, -0.06, 0);
  for (const cx of [-0.34, 0.34]) {
    const chain = new THREE.Mesh(
      new THREE.CylinderGeometry(0.022, 0.022, 0.24, 6),
      mats.iron
    );
    chain.position.set(cx, -0.12, 0);
    signPivot.add(chain);
  }
  const signBoard = new THREE.Mesh(
    new THREE.BoxGeometry(1.08, 0.8, 0.09),
    [
      mats.darkOak,
      mats.darkOak,
      mats.darkOak,
      mats.darkOak,
      mats.signFace,
      mats.signFace,
    ]
  );
  signBoard.position.y = -0.62;
  signBoard.castShadow = true;
  signPivot.add(signBoard);

  bracket.add(signPivot);
  group.add(bracket);

  // Fluttering crimson medieval guild pennant banner above the right gable
  const bannerPole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.032, 0.038, 1.85, 6),
    mats.darkIron
  );
  bannerPole.position.set(bx + roofLengthX / 2 - 0.05, 5.45 + roofRise + 0.92, bz);
  group.add(bannerPole);

  const pennantPivot = new THREE.Group();
  pennantPivot.position.set(bx + roofLengthX / 2 - 0.05, 5.45 + roofRise + 1.62, bz);
  const pShape = new THREE.Shape();
  pShape.moveTo(0, 0.22);
  pShape.lineTo(1.22, 0.02);
  pShape.lineTo(0, -0.22);
  pShape.closePath();
  const pGeo = new THREE.ExtrudeGeometry(pShape, {
    depth: 0.024,
    bevelEnabled: false,
  });
  pGeo.translate(0, 0, -0.012);
  const pennantMesh = new THREE.Mesh(pGeo, mats.tunicRust);
  pennantMesh.castShadow = true;
  pennantPivot.add(pennantMesh);
  const stripe = new THREE.Mesh(
    new THREE.BoxGeometry(0.45, 0.07, 0.035),
    mats.brass
  );
  stripe.position.set(0.32, 0, 0);
  pennantPivot.add(stripe);
  group.add(pennantPivot);

  return {
    group,
    signPivot,
    hangingLanterns,
    pennantPivot,
    chimneyTop: new THREE.Vector3(-4.49, 9.28, -0.8),
  };
}
