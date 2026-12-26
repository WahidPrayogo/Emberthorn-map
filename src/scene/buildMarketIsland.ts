import * as THREE from 'three';
import { MaterialLibrary } from './materials';

function createMarketTree(
  mats: MaterialLibrary,
  scale = 1,
  variant: 'autumn' | 'emerald' = 'autumn'
): THREE.Group {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.3, 2.3, 7),
    mats.darkOak
  );
  trunk.position.y = 1.15;
  trunk.rotation.z = -0.05;
  trunk.castShadow = true;
  trunk.receiveShadow = true;
  g.add(trunk);

  const primary = variant === 'autumn' ? mats.foliageAutumn : mats.foliageMid;
  const secondary = variant === 'autumn' ? mats.clothGold : mats.foliageLight;

  const puffs: Array<[number, number, number, number, boolean]> = [
    [0.0, 2.85, 0.0, 1.05, false],
    [0.78, 2.45, 0.25, 0.72, true],
    [-0.72, 2.55, -0.2, 0.76, false],
    [0.12, 3.55, -0.15, 0.68, true],
    [-0.25, 2.35, 0.65, 0.62, false],
  ];
  puffs.forEach(([x, y, z, r, alt]) => {
    const p = new THREE.Mesh(
      new THREE.IcosahedronGeometry(r, 1),
      alt ? secondary : primary
    );
    p.position.set(x, y, z);
    p.scale.set(1.12, 0.8, 1.06);
    p.castShadow = true;
    p.receiveShadow = true;
    g.add(p);
  });

  g.scale.setScalar(scale);
  return g;
}

function createBarrel(mats: MaterialLibrary, scale = 1): THREE.Group {
  const g = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.26, 0.62, 10),
    mats.plank
  );
  body.position.y = 0.31;
  body.castShadow = true;
  body.receiveShadow = true;
  g.add(body);
  for (const hy of [0.14, 0.48]) {
    const hoop = new THREE.Mesh(
      new THREE.TorusGeometry(0.255, 0.018, 6, 12),
      mats.darkIron
    );
    hoop.rotation.x = Math.PI / 2;
    hoop.position.y = hy;
    g.add(hoop);
  }
  g.scale.setScalar(scale);
  return g;
}

function createBurlapSack(mats: MaterialLibrary, scale = 1): THREE.Group {
  const g = new THREE.Group();
  const bag = new THREE.Mesh(new THREE.SphereGeometry(0.24, 8, 8), mats.burlap);
  bag.scale.set(1.0, 1.18, 0.9);
  bag.position.y = 0.24;
  bag.castShadow = true;
  bag.receiveShadow = true;
  g.add(bag);
  const knot = new THREE.Mesh(
    new THREE.ConeGeometry(0.1, 0.14, 6),
    mats.burlap
  );
  knot.rotation.x = Math.PI;
  knot.position.y = 0.54;
  g.add(knot);
  g.scale.setScalar(scale);
  return g;
}

function createCrate(mats: MaterialLibrary, w = 0.62, h = 0.32, d = 0.44): THREE.Group {
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mats.warmWood);
  base.position.y = h / 2;
  base.castShadow = true;
  base.receiveShadow = true;
  g.add(base);
  const rim = new THREE.Mesh(
    new THREE.BoxGeometry(w + 0.04, 0.05, d + 0.04),
    mats.darkOak
  );
  rim.position.y = h;
  g.add(rim);
  return g;
}

function createMarketLanternPost(
  mats: MaterialLibrary,
  lanternGlassMeshes: THREE.Mesh[],
  armDir = 1
): THREE.Group {
  const g = new THREE.Group();
  const post = new THREE.Mesh(
    new THREE.CylinderGeometry(0.06, 0.09, 3.1, 6),
    mats.darkIron
  );
  post.position.y = 1.55;
  post.castShadow = true;
  g.add(post);

  const plinth = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.24, 0.26, 6),
    mats.stoneDark
  );
  plinth.position.y = 0.13;
  g.add(plinth);

  const arm = new THREE.Mesh(
    new THREE.BoxGeometry(0.75, 0.06, 0.06),
    mats.darkIron
  );
  arm.position.set(armDir * 0.36, 2.98, 0);
  g.add(arm);

  const glass = new THREE.Mesh(
    new THREE.BoxGeometry(0.22, 0.28, 0.22),
    mats.lanternGlass
  );
  glass.position.set(armDir * 0.68, 2.74, 0);
  lanternGlassMeshes.push(glass);
  g.add(glass);

  const cap = new THREE.Mesh(
    new THREE.ConeGeometry(0.21, 0.16, 4),
    mats.darkIron
  );
  cap.rotation.y = Math.PI / 4;
  cap.position.set(armDir * 0.68, 2.93, 0);
  g.add(cap);

  return g;
}

function createStallFrame(
  mats: MaterialLibrary,
  awningMat: THREE.Material,
  lanternGlassMeshes: THREE.Mesh[]
): THREE.Group {
  const g = new THREE.Group();
  const w = 2.6;
  const d = 1.65;

  // Timber deck floor subtly raised for grounded feel
  const floor = new THREE.Mesh(
    new THREE.BoxGeometry(w + 0.1, 0.08, d + 0.1),
    mats.plank
  );
  floor.position.y = 0.04;
  floor.receiveShadow = true;
  g.add(floor);

  // Corner posts (back slightly taller for slanted awning)
  for (const px of [-w / 2 + 0.1, w / 2 - 0.1]) {
    const frontPost = new THREE.Mesh(
      new THREE.BoxGeometry(0.11, 2.32, 0.11),
      mats.darkOak
    );
    frontPost.position.set(px, 1.16, d / 2 - 0.1);
    frontPost.castShadow = true;
    g.add(frontPost);

    const backPost = new THREE.Mesh(
      new THREE.BoxGeometry(0.11, 2.72, 0.11),
      mats.darkOak
    );
    backPost.position.set(px, 1.36, -d / 2 + 0.1);
    backPost.castShadow = true;
    g.add(backPost);
  }

  // Front wooden counter + draped modesty panel
  const counterFront = new THREE.Mesh(
    new THREE.BoxGeometry(w - 0.08, 0.86, 0.12),
    mats.plank
  );
  counterFront.position.set(0, 0.45, d / 2 - 0.16);
  counterFront.castShadow = true;
  counterFront.receiveShadow = true;
  g.add(counterFront);

  const counterTop = new THREE.Mesh(
    new THREE.BoxGeometry(w + 0.08, 0.08, 0.66),
    mats.warmWood
  );
  counterTop.position.set(0, 0.9, d / 2 - 0.28);
  counterTop.castShadow = true;
  counterTop.receiveShadow = true;
  g.add(counterTop);

  // Side rails
  for (const sx of [-w / 2 + 0.09, w / 2 - 0.09]) {
    const side = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 0.72, d - 0.2),
      mats.darkOak
    );
    side.position.set(sx, 0.4, 0);
    g.add(side);
  }

  // Crossbar beneath awning + low back shelf
  const backBeam = new THREE.Mesh(
    new THREE.BoxGeometry(w, 0.1, 0.1),
    mats.darkOak
  );
  backBeam.position.set(0, 2.66, -d / 2 + 0.1);
  g.add(backBeam);

  const frontBeam = new THREE.Mesh(
    new THREE.BoxGeometry(w, 0.1, 0.1),
    mats.darkOak
  );
  frontBeam.position.set(0, 2.26, d / 2 - 0.1);
  g.add(frontBeam);

  // Slanted striped canvas awning
  const awning = new THREE.Mesh(
    new THREE.BoxGeometry(w + 0.36, 0.06, d + 0.62),
    awningMat
  );
  awning.position.set(0, 2.5, 0.08);
  awning.rotation.x = 0.24;
  awning.castShadow = true;
  awning.receiveShadow = true;
  g.add(awning);

  // Front scalloped valance cloth hanging lip
  const valance = new THREE.Mesh(
    new THREE.BoxGeometry(w + 0.36, 0.24, 0.04),
    awningMat
  );
  valance.position.set(0, 2.16, d / 2 + 0.28);
  valance.castShadow = true;
  g.add(valance);

  // Warm hanging stall lantern under front-left corner
  const lGlass = new THREE.Mesh(
    new THREE.BoxGeometry(0.14, 0.18, 0.14),
    mats.lanternGlass
  );
  lGlass.position.set(-w / 2 + 0.28, 2.02, d / 2 + 0.06);
  lanternGlassMeshes.push(lGlass);
  const lCap = new THREE.Mesh(
    new THREE.ConeGeometry(0.13, 0.1, 4),
    mats.darkIron
  );
  lCap.rotation.y = Math.PI / 4;
  lCap.position.set(-w / 2 + 0.28, 2.14, d / 2 + 0.06);
  g.add(lGlass, lCap);

  return g;
}

function createBuntingString(
  start: THREE.Vector3,
  end: THREE.Vector3,
  sag: number,
  mats: MaterialLibrary
): THREE.Group {
  const g = new THREE.Group();
  const segments = 10;
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const p = new THREE.Vector3().lerpVectors(start, end, t);
    p.y -= Math.sin(t * Math.PI) * sag;
    pts.push(p);
  }
  const curve = new THREE.CatmullRomCurve3(pts);
  const rope = new THREE.Mesh(
    new THREE.TubeGeometry(curve, 14, 0.018, 5, false),
    mats.burlap
  );
  g.add(rope);

  const flagMats = [mats.appleRed, mats.clothGold, mats.clothTeal, mats.clothPlum];
  const flagCount = 7;
  for (let i = 1; i <= flagCount; i++) {
    const t = i / (flagCount + 1);
    const pos = curve.getPoint(t);
    const tan = curve.getTangent(t);
    const flag = new THREE.Mesh(
      new THREE.ConeGeometry(0.12, 0.28, 3),
      flagMats[i % flagMats.length]
    );
    flag.position.set(pos.x, pos.y - 0.13, pos.z);
    flag.rotation.x = Math.PI;
    flag.rotation.y = Math.atan2(tan.x, tan.z);
    flag.scale.set(1.0, 1.0, 0.25);
    g.add(flag);
  }
  return g;
}

export interface MarketIslandBuild {
  group: THREE.Group;
  fountainRing: THREE.Mesh;
  fountainJet: THREE.Mesh;
  marketBellPivot: THREE.Group;
  buntingGroup: THREE.Group;
  swayTrees: THREE.Object3D[];
  fountainPos: THREE.Vector3;
  clickableTargets: Array<{ obj: THREE.Object3D; preset: 'market' | 'stalls' }>;
}

export function buildMarketIsland(
  mats: MaterialLibrary,
  lanternGlassMeshes: THREE.Mesh[]
): MarketIslandBuild {
  const group = new THREE.Group();
  const swayTrees: THREE.Object3D[] = [];
  const clickableTargets: MarketIslandBuild['clickableTargets'] = [];

  // Market island sits west of Blacksmith Island (X: -20.2, Z: -0.8)
  const mx = -20.2;
  const mz = -0.8;

  // === 1. CONNECTING WEST STONE ARCH FOOTBRIDGE (Market X=-12.95 -> Blacksmith X=-8.75, Z=-0.6) ===
  const bridge = new THREE.Group();
  bridge.position.set(-10.85, 0, -0.6);
  const segCount = 9;
  const span = 4.2;
  for (let i = 0; i < segCount; i++) {
    const t = i / (segCount - 1) - 0.5;
    const x = t * span;
    const y = Math.cos(t * Math.PI) * 0.58 - 0.08;
    const slope = -Math.sin(t * Math.PI) * 0.36;
    const deck = new THREE.Mesh(
      new THREE.BoxGeometry(0.58, 0.28, 2.25),
      i % 2 === 0 ? mats.stone : mats.stoneDark
    );
    deck.position.set(x, y, 0);
    deck.rotation.z = slope;
    deck.castShadow = true;
    deck.receiveShadow = true;
    bridge.add(deck);

    for (const sz of [-1.02, 1.02]) {
      const parapet = new THREE.Mesh(
        new THREE.BoxGeometry(0.5, 0.52, 0.22),
        mats.stone
      );
      parapet.position.set(x, y + 0.34, sz);
      parapet.rotation.z = slope;
      parapet.castShadow = true;
      bridge.add(parapet);
    }

    if (i > 0 && i < segCount - 1) {
      const archStone = new THREE.Mesh(
        new THREE.BoxGeometry(0.46, 0.5, 1.95),
        mats.plinthStone
      );
      archStone.position.set(x, y - 0.36, 0);
      archStone.rotation.z = slope;
      bridge.add(archStone);
    }
  }

  for (const bx of [-1.95, 1.95]) {
    for (const bz of [-1.02, 1.02]) {
      const post = new THREE.Mesh(
        new THREE.BoxGeometry(0.28, 1.22, 0.28),
        mats.stoneDark
      );
      post.position.set(bx, 0.55, bz);
      post.castShadow = true;
      bridge.add(post);
      if (bx === -1.95 || bz === 1.02) {
        const lGlass = new THREE.Mesh(
          new THREE.BoxGeometry(0.18, 0.24, 0.18),
          mats.lanternGlass
        );
        lGlass.position.set(bx, 1.28, bz);
        lanternGlassMeshes.push(lGlass);
        const cap = new THREE.Mesh(
          new THREE.ConeGeometry(0.18, 0.14, 4),
          mats.darkIron
        );
        cap.rotation.y = Math.PI / 4;
        cap.position.set(bx, 1.46, bz);
        bridge.add(lGlass, cap);
      }
    }
  }

  for (const [px, py, pz, r] of [
    [-0.9, -1.0, 1.45, 0.18],
    [0.8, -1.25, -1.35, 0.16],
    [0.0, -1.5, 0.65, 0.2],
  ]) {
    const pebble = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 0), mats.stoneDark);
    pebble.position.set(px, py, pz);
    bridge.add(pebble);
  }
  group.add(bridge);

  // === 2. PUBLIC MARKET ISLAND CUTAWAY PLINTH ===
  const shape = new THREE.Shape();
  const rx = 8.4;
  const rz = 7.4;
  const pts = 32;
  for (let i = 0; i <= pts; i++) {
    const a = (i / pts) * Math.PI * 2;
    const wobble = 1 + Math.sin(a * 3 - 0.6) * 0.045 + Math.cos(a * 4 + 0.9) * 0.03;
    const x = Math.cos(a) * rx * wobble;
    const y = Math.sin(a) * rz * wobble;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }

  const grassGeo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.34,
    bevelEnabled: true,
    bevelThickness: 0.08,
    bevelSize: 0.12,
    bevelSegments: 2,
  });
  grassGeo.rotateX(Math.PI / 2);
  const grassMesh = new THREE.Mesh(grassGeo, mats.grass);
  grassMesh.position.set(mx, 0.08, mz);
  grassMesh.receiveShadow = true;
  group.add(grassMesh);

  const earthGeo = new THREE.ExtrudeGeometry(shape, {
    depth: 1.55,
    bevelEnabled: true,
    bevelThickness: 0.1,
    bevelSize: -0.18,
    bevelSegments: 2,
  });
  earthGeo.rotateX(Math.PI / 2);
  const earthMesh = new THREE.Mesh(earthGeo, mats.earth);
  earthMesh.position.set(mx, -0.26, mz);
  earthMesh.scale.set(0.985, 1, 0.985);
  group.add(earthMesh);

  const basePlinth = new THREE.Mesh(
    new THREE.CylinderGeometry(7.9, 6.8, 0.62, 16),
    mats.plinthStone
  );
  basePlinth.position.set(mx, -2.02, mz);
  basePlinth.scale.set(1.04, 1, 0.92);
  group.add(basePlinth);

  const trim = new THREE.Mesh(
    new THREE.TorusGeometry(7.55, 0.075, 8, 48),
    mats.brass
  );
  trim.rotation.x = Math.PI / 2;
  trim.position.set(mx, -1.72, mz);
  trim.scale.set(1.08, 0.94, 1);
  group.add(trim);

  // Cobblestone market square plaza + connecting walkway to bridge
  const plaza = new THREE.Mesh(
    new THREE.CylinderGeometry(5.65, 5.85, 0.12, 12),
    mats.cobble
  );
  plaza.position.set(-20.0, 0.06, -0.6);
  plaza.receiveShadow = true;
  group.add(plaza);

  const walkway = new THREE.Mesh(
    new THREE.BoxGeometry(5.2, 0.12, 2.3),
    mats.cobble
  );
  walkway.position.set(-14.4, 0.06, -0.6);
  walkway.receiveShadow = true;
  group.add(walkway);

  // === 3. CENTRAL STONE WISHING FOUNTAIN ===
  const fountain = new THREE.Group();
  fountain.position.set(-20.0, 0.12, -0.6);

  const stepBase = new THREE.Mesh(
    new THREE.CylinderGeometry(1.75, 1.88, 0.14, 8),
    mats.stoneDark
  );
  stepBase.position.y = 0.07;
  stepBase.receiveShadow = true;
  fountain.add(stepBase);

  const basinRim = new THREE.Mesh(
    new THREE.CylinderGeometry(1.45, 1.38, 0.56, 8),
    mats.stone
  );
  basinRim.position.y = 0.36;
  basinRim.castShadow = true;
  basinRim.receiveShadow = true;
  fountain.add(basinRim);

  const waterPool = new THREE.Mesh(
    new THREE.CylinderGeometry(1.22, 1.22, 0.08, 12),
    mats.water
  );
  waterPool.position.y = 0.63;
  fountain.add(waterPool);

  const fountainRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.55, 0.025, 6, 18),
    mats.runeCrystal
  );
  fountainRing.rotation.x = Math.PI / 2;
  fountainRing.position.y = 0.68;
  fountain.add(fountainRing);

  const spoutCol = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.3, 0.92, 8),
    mats.stoneDark
  );
  spoutCol.position.y = 1.0;
  spoutCol.castShadow = true;
  fountain.add(spoutCol);

  const topBowl = new THREE.Mesh(
    new THREE.CylinderGeometry(0.55, 0.24, 0.24, 8),
    mats.stone
  );
  topBowl.position.y = 1.48;
  topBowl.castShadow = true;
  fountain.add(topBowl);

  const finial = new THREE.Mesh(
    new THREE.SphereGeometry(0.15, 8, 8),
    mats.brass
  );
  finial.position.y = 1.72;
  fountain.add(finial);

  const fountainJet = new THREE.Mesh(
    new THREE.ConeGeometry(0.32, 0.85, 8, 1, true),
    mats.water
  );
  fountainJet.position.y = 1.15;
  fountain.add(fountainJet);

  group.add(fountain);
  clickableTargets.push({ obj: fountain, preset: 'market' });

  // Wooden benches flanking fountain
  for (const [bx, bz, rot] of [
    [-18.3, 1.0, -0.78],
    [-21.7, 1.0, 0.78],
  ]) {
    const bench = new THREE.Group();
    const seat = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.08, 0.36), mats.plank);
    seat.position.y = 0.42;
    seat.castShadow = true;
    bench.add(seat);
    for (const lx of [-0.45, 0.45]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.42, 0.32), mats.darkOak);
      leg.position.set(lx, 0.21, 0);
      bench.add(leg);
    }
    bench.position.set(bx, 0.12, bz);
    bench.rotation.y = rot;
    group.add(bench);
  }

  // === 4. FOUR COLORFUL MEDIEVAL MARKET STALLS ===
  const stallsGroup = new THREE.Group();

  // Stall A: Produce (Kios Buah & Sayur) — Crimson/Cream awning
  const produceStall = createStallFrame(mats, mats.awningRed, lanternGlassMeshes);
  produceStall.position.set(-23.2, 0.12, -3.7);
  produceStall.rotation.y = 0.55;
  {
    const c1 = createCrate(mats, 0.65, 0.22, 0.42);
    c1.position.set(-0.72, 0.94, 0.5);
    produceStall.add(c1);
    for (let i = 0; i < 6; i++) {
      const apple = new THREE.Mesh(new THREE.SphereGeometry(0.08, 7, 7), mats.appleRed);
      apple.position.set(-0.9 + (i % 3) * 0.18, 1.18, 0.42 + Math.floor(i / 3) * 0.16);
      produceStall.add(apple);
    }
    const c2 = createCrate(mats, 0.65, 0.22, 0.42);
    c2.position.set(0.0, 0.94, 0.5);
    produceStall.add(c2);
    for (let i = 0; i < 4; i++) {
      const pumpkin = new THREE.Mesh(
        new THREE.SphereGeometry(0.11, 8, 8),
        mats.pumpkinOrange
      );
      pumpkin.scale.set(1.1, 0.8, 1.1);
      pumpkin.position.set(-0.14 + (i % 2) * 0.28, 1.19, 0.42 + Math.floor(i / 2) * 0.18);
      produceStall.add(pumpkin);
    }
    const c3 = createCrate(mats, 0.65, 0.22, 0.42);
    c3.position.set(0.72, 0.94, 0.5);
    produceStall.add(c3);
    for (let i = 0; i < 4; i++) {
      const cab = new THREE.Mesh(
        new THREE.IcosahedronGeometry(0.1, 0),
        mats.cabbageGreen
      );
      cab.position.set(0.58 + (i % 2) * 0.26, 1.19, 0.42 + Math.floor(i / 2) * 0.18);
      produceStall.add(cab);
    }
    const sack = createBurlapSack(mats, 1.0);
    sack.position.set(-1.55, 0, 0.35);
    produceStall.add(sack);
  }
  stallsGroup.add(produceStall);

  // Stall B: Bakery (Kios Roti & Keju) — Gold/Cream awning
  const bakeryStall = createStallFrame(mats, mats.awningGold, lanternGlassMeshes);
  bakeryStall.position.set(-19.4, 0.12, -4.6);
  bakeryStall.rotation.y = 0.04;
  {
    // Bread loaves on wooden trays
    for (const [lx, lz] of [
      [-0.78, 0.48],
      [-0.45, 0.52],
      [-0.12, 0.46],
    ]) {
      const loaf = new THREE.Mesh(new THREE.SphereGeometry(0.13, 8, 6), mats.breadCrust);
      loaf.scale.set(1.25, 0.62, 0.78);
      loaf.position.set(lx, 1.0, lz);
      loaf.castShadow = true;
      bakeryStall.add(loaf);
    }
    // Stacked golden cheese wheels
    const w1 = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.16, 12), mats.cheeseGold);
    w1.position.set(0.42, 1.02, 0.5);
    const w2 = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.14, 12), mats.cheeseGold);
    w2.position.set(0.42, 1.17, 0.5);
    const w3 = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.14, 12), mats.breadCrust);
    w3.position.set(0.88, 1.01, 0.5);
    bakeryStall.add(w1, w2, w3);

    // Flour sacks beside bakery
    const s1 = createBurlapSack(mats, 1.05);
    s1.position.set(1.52, 0, 0.18);
    const b1 = createBarrel(mats, 0.92);
    b1.position.set(-1.55, 0, -0.05);
    bakeryStall.add(s1, b1);
  }
  stallsGroup.add(bakeryStall);

  // Stall C: Textiles & Crafts (Kios Kain & Kerajinan) — Teal/Cream awning
  const textileStall = createStallFrame(mats, mats.awningTeal, lanternGlassMeshes);
  textileStall.position.set(-15.9, 0.12, -3.4);
  textileStall.rotation.y = -0.58;
  {
    const bolts: Array<[number, THREE.Material]> = [
      [-0.78, mats.appleRed],
      [-0.42, mats.clothGold],
      [-0.06, mats.clothTeal],
      [0.3, mats.clothPlum],
    ];
    bolts.forEach(([bx, bm]) => {
      const roll = new THREE.Mesh(
        new THREE.CylinderGeometry(0.1, 0.1, 0.56, 8),
        bm
      );
      roll.rotation.x = Math.PI / 2;
      roll.position.set(bx, 1.04, 0.5);
      roll.castShadow = true;
      textileStall.add(roll);
    });
    // Hanging silk drape banners
    for (const [dx, bm] of [
      [-0.75, mats.clothPlum],
      [0.82, mats.clothGold],
    ] as Array<[number, THREE.Material]>) {
      const drape = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.92, 0.04), bm);
      drape.position.set(dx, 1.62, -0.58);
      textileStall.add(drape);
    }
    const brassUrn = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 0.28, 8), mats.brass);
    brassUrn.position.set(0.84, 1.08, 0.5);
    textileStall.add(brassUrn);
  }
  stallsGroup.add(textileStall);

  // Stall D: Spices & Curios (Kios Rempah & Ramuan) — Plum/Cream awning
  const spiceStall = createStallFrame(mats, mats.awningPlum, lanternGlassMeshes);
  spiceStall.position.set(-23.9, 0.12, 1.3);
  spiceStall.rotation.y = 1.32;
  {
    const bowls: Array<[number, THREE.Material]> = [
      [-0.72, mats.pumpkinOrange],
      [-0.28, mats.cheeseGold],
      [0.16, mats.appleRed],
      [0.6, mats.cabbageGreen],
    ];
    bowls.forEach(([sx, sm]) => {
      const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.11, 0.12, 8), mats.darkOak);
      bowl.position.set(sx, 1.0, 0.52);
      const spice = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.14, 7), sm);
      spice.position.set(sx, 1.1, 0.52);
      spiceStall.add(bowl, spice);
    });
    // Tiny glowing curiosity vials along edge
    for (const [vx, vm] of [
      [-0.5, mats.potionRuby],
      [-0.06, mats.potionGreen],
      [0.88, mats.potionAmber],
    ] as Array<[number, THREE.Material]>) {
      const vial = new THREE.Mesh(new THREE.SphereGeometry(0.07, 7, 7), vm);
      vial.position.set(vx, 1.01, 0.24);
      spiceStall.add(vial);
    }
    const barrel = createBarrel(mats, 0.9);
    barrel.position.set(1.5, 0, 0.25);
    spiceStall.add(barrel);
  }
  stallsGroup.add(spiceStall);

  group.add(stallsGroup);
  clickableTargets.push({ obj: stallsGroup, preset: 'stalls' });

  // === 5. MERCHANT COVERED HANDCART / WAGON ===
  const cart = new THREE.Group();
  cart.position.set(-15.9, 0.12, 2.2);
  cart.rotation.y = -0.68;

  const bed = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.16, 1.35), mats.plank);
  bed.position.y = 0.58;
  bed.castShadow = true;
  cart.add(bed);

  for (const sz of [-0.64, 0.64]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.36, 0.08), mats.darkOak);
    rail.position.set(0, 0.82, sz);
    cart.add(rail);
  }
  // Spoked wheels resting cleanly on ground (radius 0.5)
  for (const wx of [-0.72, 0.72]) {
    for (const wz of [-0.74, 0.74]) {
      const wheel = new THREE.Mesh(
        new THREE.TorusGeometry(0.46, 0.055, 6, 14),
        mats.darkOak
      );
      wheel.position.set(wx, 0.52, wz);
      wheel.castShadow = true;
      cart.add(wheel);
      const hub = new THREE.Mesh(
        new THREE.CylinderGeometry(0.08, 0.08, 0.14, 8),
        mats.darkIron
      );
      hub.rotation.x = Math.PI / 2;
      hub.position.set(wx, 0.52, wz);
      cart.add(hub);
    }
  }
  // Pulling shafts extending forward
  for (const sz of [-0.42, 0.42]) {
    const shaft = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.07, 0.07), mats.warmWood);
    shaft.position.set(1.55, 0.52, sz);
    shaft.rotation.z = -0.14;
    cart.add(shaft);
  }
  // Arched canvas wagon canopy
  const canopy = new THREE.Mesh(
    new THREE.CylinderGeometry(0.76, 0.76, 2.0, 10, 1, true, 0, Math.PI),
    mats.tunicCream
  );
  canopy.rotation.z = Math.PI / 2;
  canopy.rotation.y = Math.PI / 2;
  canopy.position.set(-0.08, 1.0, 0);
  canopy.castShadow = true;
  // double-sided fabric canvas look
  canopy.material = mats.awningGold;
  cart.add(canopy);

  const cargoBarrel = createBarrel(mats, 0.85);
  cargoBarrel.position.set(-0.55, 0.66, 0.15);
  const cargoSack = createBurlapSack(mats, 0.9);
  cargoSack.position.set(0.32, 0.66, -0.15);
  cart.add(cargoBarrel, cargoSack);
  group.add(cart);
  clickableTargets.push({ obj: cart, preset: 'market' });

  // === 6. TOWN NOTICE BOARD & HANGING MARKET BELL ===
  const boardGroup = new THREE.Group();
  boardGroup.position.set(-19.9, 0.12, 3.6);
  boardGroup.rotation.y = -0.1;

  for (const px of [-0.95, 0.95]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.15, 0.14), mats.darkOak);
    post.position.set(px, 1.075, 0);
    post.castShadow = true;
    boardGroup.add(post);
  }
  const boardFrame = new THREE.Mesh(new THREE.BoxGeometry(1.88, 1.12, 0.12), mats.darkOak);
  boardFrame.position.set(0, 1.28, 0);
  boardFrame.castShadow = true;
  boardGroup.add(boardFrame);

  const boardFace = new THREE.Mesh(new THREE.PlaneGeometry(1.68, 0.94), mats.noticeBoard);
  boardFace.position.set(0, 1.28, 0.065);
  const boardBack = boardFace.clone();
  boardBack.position.z = -0.065;
  boardBack.rotation.y = Math.PI;
  boardGroup.add(boardFace, boardBack);

  const roofCap = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.12, 0.68), mats.shingle);
  roofCap.position.set(0, 2.18, 0);
  roofCap.rotation.x = 0.12;
  roofCap.castShadow = true;
  boardGroup.add(roofCap);

  // Side timber arm holding swinging brass market bell
  const bellArm = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.09, 0.09), mats.darkOak);
  bellArm.position.set(1.24, 1.98, 0);
  boardGroup.add(bellArm);

  const marketBellPivot = new THREE.Group();
  marketBellPivot.position.set(1.44, 1.94, 0);
  const bell = new THREE.Mesh(
    new THREE.CylinderGeometry(0.08, 0.19, 0.28, 10),
    mats.brass
  );
  bell.position.y = -0.18;
  bell.castShadow = true;
  const clapper = new THREE.Mesh(new THREE.SphereGeometry(0.045, 6, 6), mats.darkIron);
  clapper.position.y = -0.34;
  marketBellPivot.add(bell, clapper);
  boardGroup.add(marketBellPivot);

  group.add(boardGroup);
  clickableTargets.push({ obj: boardGroup, preset: 'market' });

  // === 7. LANTERN POSTS & OVERHEAD BUNTING STRINGS ===
  const lpCoords: Array<[number, number, number, number]> = [
    [-16.4, -0.15, 0, -1],
    [-23.6, -1.35, 0, 1],
    [-17.2, -5.2, 0, -1],
    [-22.2, 3.3, 0, 1],
  ];
  lpCoords.forEach(([lx, lz, rot, dir]) => {
    const lp = createMarketLanternPost(mats, lanternGlassMeshes, dir);
    lp.position.set(lx, 0.12, lz);
    lp.rotation.y = rot;
    group.add(lp);
  });

  const buntingGroup = new THREE.Group();
  buntingGroup.add(
    createBuntingString(
      new THREE.Vector3(-22.8, 2.75, -3.5),
      new THREE.Vector3(-19.4, 2.78, -4.4),
      0.34,
      mats
    ),
    createBuntingString(
      new THREE.Vector3(-19.4, 2.78, -4.4),
      new THREE.Vector3(-16.1, 2.75, -3.2),
      0.32,
      mats
    ),
    createBuntingString(
      new THREE.Vector3(-23.6, 2.95, -1.35),
      new THREE.Vector3(-23.4, 2.72, 1.3),
      0.28,
      mats
    ),
    createBuntingString(
      new THREE.Vector3(-16.4, 2.95, -0.15),
      new THREE.Vector3(-16.0, 2.72, -3.1),
      0.3,
      mats
    )
  );
  group.add(buntingGroup);

  // === 8. TREES, BOULDERS & PERIMETER DECOR ===
  const tree1 = createMarketTree(mats, 1.05, 'autumn');
  tree1.position.set(-25.8, 0, -4.5);
  group.add(tree1);
  swayTrees.push(tree1);

  const tree2 = createMarketTree(mats, 0.96, 'emerald');
  tree2.position.set(-25.6, 0, 3.8);
  group.add(tree2);
  swayTrees.push(tree2);

  const tree3 = createMarketTree(mats, 0.82, 'autumn');
  tree3.position.set(-14.6, 0, 4.1);
  group.add(tree3);
  swayTrees.push(tree3);

  for (const [rxp, rzp, rr] of [
    [-26.8, -0.6, 0.78],
    [-22.6, 5.2, 0.68],
    [-16.2, -5.8, 0.72],
    [-13.8, -3.8, 0.56],
  ]) {
    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(rr, 1), mats.stoneDark);
    rock.position.set(rxp, 0.2, rzp);
    rock.scale.set(1.25, 0.62, 1.05);
    rock.castShadow = true;
    rock.receiveShadow = true;
    group.add(rock);
  }

  // Barrel & crate stack welcoming visitors at the west bridge entrance
  const bA = createBarrel(mats, 0.92);
  bA.position.set(-13.8, 0.12, -2.0);
  const bB = createBarrel(mats, 0.78);
  bB.position.set(-13.2, 0.12, -2.35);
  const cS = createCrate(mats, 0.66, 0.34, 0.46);
  cS.position.set(-13.8, 0.12, 0.85);
  group.add(bA, bB, cS);

  return {
    group,
    fountainRing,
    fountainJet,
    marketBellPivot,
    buntingGroup,
    swayTrees,
    fountainPos: new THREE.Vector3(-20.0, 1.25, -0.6),
    clickableTargets,
  };
}
