import * as THREE from 'three';
import { MaterialLibrary } from './materials';

function createFruitTree(
  mats: MaterialLibrary,
  scale = 1,
  withApples = true
): THREE.Group {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.28, 2.1, 7),
    mats.darkOak
  );
  trunk.position.y = 1.05;
  trunk.castShadow = true;
  trunk.receiveShadow = true;
  g.add(trunk);

  const puffs: Array<[number, number, number, number]> = [
    [0.0, 2.65, 0.0, 0.98],
    [0.72, 2.35, 0.2, 0.68],
    [-0.68, 2.42, -0.18, 0.7],
    [0.14, 3.25, -0.12, 0.62],
  ];
  puffs.forEach(([x, y, z, r], i) => {
    const p = new THREE.Mesh(
      new THREE.IcosahedronGeometry(r, 1),
      i === 3 ? mats.foliageLight : mats.foliageMid
    );
    p.position.set(x, y, z);
    p.scale.set(1.1, 0.8, 1.06);
    p.castShadow = true;
    p.receiveShadow = true;
    g.add(p);
  });

  if (withApples) {
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + 0.3;
      const apple = new THREE.Mesh(
        new THREE.SphereGeometry(0.085, 6, 6),
        mats.appleRed
      );
      apple.position.set(Math.cos(a) * 0.82, 2.35 + (i % 2) * 0.32, Math.sin(a) * 0.74);
      g.add(apple);
    }
  }

  g.scale.setScalar(scale);
  return g;
}

function createFenceRun(mats: MaterialLibrary, length: number): THREE.Group {
  const g = new THREE.Group();
  const count = Math.max(2, Math.round(length / 1.15) + 1);
  for (let i = 0; i < count; i++) {
    const x = -length / 2 + (i / (count - 1)) * length;
    const post = new THREE.Mesh(
      new THREE.BoxGeometry(0.11, 0.76, 0.11),
      mats.warmWood
    );
    post.position.set(x, 0.38, 0);
    post.castShadow = true;
    g.add(post);
  }
  for (const ry of [0.28, 0.58]) {
    const rail = new THREE.Mesh(
      new THREE.BoxGeometry(length + 0.08, 0.07, 0.06),
      mats.darkOak
    );
    rail.position.y = ry;
    rail.castShadow = true;
    g.add(rail);
  }
  return g;
}

function createHayBale(mats: MaterialLibrary): THREE.Mesh {
  const bale = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 0.32, 0.58, 10),
    mats.straw
  );
  bale.rotation.z = Math.PI / 2;
  bale.position.y = 0.32;
  bale.castShadow = true;
  bale.receiveShadow = true;
  return bale;
}

function createSunflower(mats: MaterialLibrary): THREE.Group {
  const g = new THREE.Group();
  const stem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.025, 0.032, 0.68, 5),
    mats.cabbageGreen
  );
  stem.position.y = 0.34;
  g.add(stem);

  const head = new THREE.Group();
  head.position.set(0, 0.68, 0.03);
  head.rotation.x = 0.28;
  const petals = new THREE.Mesh(
    new THREE.CylinderGeometry(0.15, 0.15, 0.04, 8),
    mats.sunflowerYellow
  );
  petals.rotation.x = Math.PI / 2;
  const center = new THREE.Mesh(
    new THREE.CylinderGeometry(0.07, 0.07, 0.055, 8),
    mats.darkOak
  );
  center.rotation.x = Math.PI / 2;
  head.add(petals, center);
  g.add(head);
  return g;
}

export interface FarmIslandBuild {
  group: THREE.Group;
  windmillSailPivot: THREE.Group;
  wellBucketPivot: THREE.Group;
  wheatPatches: THREE.Object3D[];
  swayTrees: THREE.Object3D[];
  homeChimneyTop: THREE.Vector3;
  clickableTargets: Array<{ obj: THREE.Object3D; preset: 'home' | 'farm' }>;
}

export function buildFarmIsland(
  mats: MaterialLibrary,
  windowGlassMeshes: THREE.Mesh[],
  lanternGlassMeshes: THREE.Mesh[]
): FarmIslandBuild {
  const group = new THREE.Group();
  const wheatPatches: THREE.Object3D[] = [];
  const swayTrees: THREE.Object3D[] = [];
  const clickableTargets: FarmIslandBuild['clickableTargets'] = [];

  // Island center north of Blacksmith Island (X: 0.2, Z: -19.2)
  const fx = 0.2;
  const fz = -19.2;

  // === 1. CONNECTING NORTH STONE ARCH FOOTBRIDGE (Blacksmith Z=-8.1 -> Farm Z=-12.3, X=0.2) ===
  const bridge = new THREE.Group();
  bridge.position.set(0.2, 0, -10.2);
  bridge.rotation.y = Math.PI / 2;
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
      if (bx === 1.95 || bz === 1.02) {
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
    [-0.9, -1.0, 1.4, 0.18],
    [0.7, -1.25, -1.35, 0.17],
    [0.1, -1.5, 0.55, 0.2],
  ]) {
    const pebble = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 0), mats.stoneDark);
    pebble.position.set(px, py, pz);
    bridge.add(pebble);
  }
  group.add(bridge);

  // === 2. FARM & HOME ISLAND CUTAWAY PLINTH ===
  const shape = new THREE.Shape();
  const rx = 10.6;
  const rz = 7.4;
  const pts = 34;
  for (let i = 0; i <= pts; i++) {
    const a = (i / pts) * Math.PI * 2;
    const wobble = 1 + Math.sin(a * 3 + 0.8) * 0.04 + Math.cos(a * 4 - 0.5) * 0.028;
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
  grassMesh.position.set(fx, 0.08, fz);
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
  earthMesh.position.set(fx, -0.26, fz);
  earthMesh.scale.set(0.985, 1, 0.985);
  group.add(earthMesh);

  const basePlinth = new THREE.Mesh(
    new THREE.CylinderGeometry(8.9, 7.6, 0.62, 18),
    mats.plinthStone
  );
  basePlinth.position.set(fx, -2.02, fz);
  basePlinth.scale.set(1.16, 1, 0.82);
  group.add(basePlinth);

  const trim = new THREE.Mesh(
    new THREE.TorusGeometry(8.7, 0.075, 8, 52),
    mats.brass
  );
  trim.rotation.x = Math.PI / 2;
  trim.position.set(fx, -1.72, fz);
  trim.scale.set(1.19, 0.83, 1);
  group.add(trim);

  // Winding stepping-stone path connecting bridge -> cottage -> well -> farmland
  const pathPoints: Array<[number, number, number]> = [
    [0.2, -13.0, 0.85],
    [0.1, -14.2, 0.78],
    [-0.1, -15.4, 0.75],
    [-1.4, -16.8, 0.72],
    [-2.7, -17.3, 0.76],
    [-3.9, -17.7, 0.82],
    [1.2, -16.0, 0.65],
    [2.1, -16.9, 0.62],
  ];
  pathPoints.forEach(([px, pz, r], i) => {
    const stone = new THREE.Mesh(
      new THREE.CylinderGeometry(r * 0.78, r * 0.84, 0.09, 7),
      i % 2 === 0 ? mats.cobble : mats.stone
    );
    stone.position.set(px, 0.07, pz);
    stone.rotation.y = i * 0.7;
    stone.receiveShadow = true;
    group.add(stone);
  });

  // === 3. PROTAGONIST'S COZY PRIVATE COTTAGE ===
  const home = new THREE.Group();
  home.position.set(-4.6, 0.08, -20.2);
  home.rotation.y = 0.26;

  // Stone foundation plinth
  const found = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.68, 3.85), mats.stone);
  found.position.y = 0.34;
  found.castShadow = true;
  found.receiveShadow = true;
  home.add(found);

  // Main plaster house body
  const wallBox = new THREE.Mesh(new THREE.BoxGeometry(4.55, 2.35, 3.55), mats.plaster);
  wallBox.position.y = 1.85;
  wallBox.castShadow = true;
  wallBox.receiveShadow = true;
  home.add(wallBox);

  // Half-timber oak corner posts & beams
  for (const cx of [-2.28, 2.28]) {
    for (const cz of [-1.78, 1.78]) {
      const post = new THREE.Mesh(
        new THREE.BoxGeometry(0.18, 2.42, 0.18),
        mats.darkOak
      );
      post.position.set(cx, 1.85, cz);
      post.castShadow = true;
      home.add(post);
    }
  }
  for (const by of [0.76, 1.82, 2.98]) {
    const beamF = new THREE.Mesh(new THREE.BoxGeometry(4.72, 0.14, 0.14), mats.darkOak);
    beamF.position.set(0, by, 1.79);
    const beamB = beamF.clone();
    beamB.position.z = -1.79;
    home.add(beamF, beamB);
  }

  // Pitched warm terracotta gable roof
  const roofL = new THREE.Mesh(
    new THREE.BoxGeometry(5.3, 0.22, 2.75),
    mats.roofTerracotta
  );
  roofL.position.set(0, 3.72, -1.02);
  roofL.rotation.x = -0.68;
  roofL.castShadow = true;
  roofL.receiveShadow = true;
  home.add(roofL);

  const roofR = new THREE.Mesh(
    new THREE.BoxGeometry(5.3, 0.22, 2.75),
    mats.roofTerracotta
  );
  roofR.position.set(0, 3.72, 1.02);
  roofR.rotation.x = 0.68;
  roofR.castShadow = true;
  roofR.receiveShadow = true;
  home.add(roofR);

  const ridge = new THREE.Mesh(new THREE.BoxGeometry(5.45, 0.24, 0.26), mats.darkOak);
  ridge.position.y = 4.62;
  home.add(ridge);

  // Gable triangle walls
  const gableGeo = new THREE.ConeGeometry(2.5, 1.65, 4);
  gableGeo.rotateY(Math.PI / 4);
  gableGeo.scale(0.08, 1, 1.02);
  const gLeft = new THREE.Mesh(gableGeo, mats.plaster);
  gLeft.position.set(-2.22, 3.76, 0);
  const gRight = gLeft.clone();
  gRight.position.x = 2.22;
  home.add(gLeft, gRight);

  // Cozy front porch deck + overhanging awning roof + timber columns
  const porchDeck = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.26, 1.35), mats.plank);
  porchDeck.position.set(0.35, 0.13, 2.38);
  porchDeck.castShadow = true;
  porchDeck.receiveShadow = true;
  home.add(porchDeck);

  const step = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.14, 0.44), mats.stoneDark);
  step.position.set(0.35, 0.07, 3.22);
  home.add(step);

  for (const px of [-0.82, 1.52]) {
    const pCol = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.25, 0.14), mats.darkOak);
    pCol.position.set(px, 1.32, 2.92);
    pCol.castShadow = true;
    home.add(pCol);
  }
  const porchRoof = new THREE.Mesh(
    new THREE.BoxGeometry(2.85, 0.16, 1.55),
    mats.roofTerracotta
  );
  porchRoof.position.set(0.35, 2.48, 2.48);
  porchRoof.rotation.x = 0.26;
  porchRoof.castShadow = true;
  home.add(porchRoof);

  // Arched front door + brass handle
  const door = new THREE.Mesh(new THREE.BoxGeometry(0.92, 1.68, 0.14), mats.darkOak);
  door.position.set(0.35, 1.24, 1.81);
  home.add(door);
  const handle = new THREE.Mesh(new THREE.SphereGeometry(0.06, 6, 6), mats.brass);
  handle.position.set(0.68, 1.18, 1.9);
  home.add(handle);

  // Hanging warm porch lantern
  const pLantern = new THREE.Mesh(
    new THREE.BoxGeometry(0.18, 0.24, 0.18),
    mats.lanternGlass
  );
  pLantern.position.set(-0.62, 2.08, 2.75);
  lanternGlassMeshes.push(pLantern);
  home.add(pLantern);

  // Glowing leaded amber windows + flower boxes
  const addHomeWindow = (x: number, y: number, z: number, ry: number) => {
    const wg = new THREE.Group();
    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.96, 0.12), mats.darkOak);
    const glass = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.78, 0.14), mats.windowGlow);
    windowGlassMeshes.push(glass);
    wg.add(frame, glass);

    const box = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.18, 0.26), mats.warmWood);
    box.position.set(0, -0.52, 0.14);
    wg.add(box);
    for (let i = -1; i <= 1; i++) {
      const fl = new THREE.Mesh(
        new THREE.SphereGeometry(0.09, 6, 6),
        i === 0 ? mats.sunflowerYellow : mats.appleRed
      );
      fl.position.set(i * 0.22, -0.38, 0.16);
      wg.add(fl);
    }

    wg.position.set(x, y, z);
    wg.rotation.y = ry;
    home.add(wg);
  };
  addHomeWindow(-1.28, 1.56, 1.82, 0);
  addHomeWindow(1.55, 1.56, 1.82, 0);
  addHomeWindow(2.3, 1.62, -0.1, Math.PI / 2);
  addHomeWindow(-2.3, 1.62, 0.25, -Math.PI / 2);

  // Cozy stone hearth chimney
  const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.82, 3.6, 0.82), mats.stoneDark);
  chimney.position.set(-1.95, 3.35, -0.75);
  chimney.castShadow = true;
  home.add(chimney);
  const chimCap = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.18, 1.02), mats.stone);
  chimCap.position.set(-1.95, 5.18, -0.75);
  home.add(chimCap);

  // Porch bench & welcome firewood stack
  const bench = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.1, 0.36), mats.warmWood);
  bench.position.set(-0.22, 0.56, 2.38);
  const logStack = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.45, 0.42), mats.darkOak);
  logStack.position.set(-1.62, 0.45, 2.1);
  home.add(bench, logStack);

  group.add(home);
  clickableTargets.push({ obj: home, preset: 'home' });

  // World coordinate of hero cottage chimney top for gentle rising smoke
  const homeChimneyTop = new THREE.Vector3(-1.95, 5.32, -0.75);
  home.localToWorld(homeChimneyTop);

  // === 4. COZY STONE WATER WELL ===
  const well = new THREE.Group();
  well.position.set(-0.4, 0.08, -17.0);
  const wellRing = new THREE.Mesh(
    new THREE.CylinderGeometry(0.72, 0.78, 0.72, 10),
    mats.stone
  );
  wellRing.position.y = 0.36;
  wellRing.castShadow = true;
  wellRing.receiveShadow = true;
  well.add(wellRing);

  const wellWater = new THREE.Mesh(
    new THREE.CylinderGeometry(0.56, 0.56, 0.08, 10),
    mats.water
  );
  wellWater.position.y = 0.68;
  well.add(wellWater);

  for (const px of [-0.62, 0.62]) {
    const wp = new THREE.Mesh(new THREE.BoxGeometry(0.11, 1.55, 0.11), mats.darkOak);
    wp.position.set(px, 1.38, 0);
    wp.castShadow = true;
    well.add(wp);
  }
  const wellRoof = new THREE.Mesh(
    new THREE.ConeGeometry(1.18, 0.72, 4),
    mats.roofTerracotta
  );
  wellRoof.rotation.y = Math.PI / 4;
  wellRoof.position.y = 2.38;
  wellRoof.castShadow = true;
  well.add(wellRoof);

  const wellBucketPivot = new THREE.Group();
  wellBucketPivot.position.set(0, 1.82, 0);
  const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.8, 5), mats.burlap);
  rope.position.y = -0.4;
  const bucket = new THREE.Mesh(
    new THREE.CylinderGeometry(0.14, 0.11, 0.22, 8),
    mats.plank
  );
  bucket.position.y = -0.82;
  wellBucketPivot.add(rope, bucket);
  well.add(wellBucketPivot);

  group.add(well);
  clickableTargets.push({ obj: well, preset: 'home' });

  // === 5. SUNFLOWER & HERB GARDEN BESIDE COTTAGE ===
  for (const [sx, sz] of [
    [-7.1, -16.8],
    [-6.6, -16.5],
    [-6.1, -16.9],
    [-7.3, -17.4],
    [-6.5, -17.5],
  ]) {
    const sf = createSunflower(mats);
    sf.position.set(sx, 0.08, sz);
    sf.rotation.y = sx * 0.9;
    sf.scale.setScalar(0.85 + Math.abs(Math.sin(sz)) * 0.28);
    group.add(sf);
  }

  // === 6. FARMLAND: GOLDEN WHEAT FIELD & PUMPKIN/VEG PATCH ===
  const farmGroup = new THREE.Group();

  // Golden Wheat Field
  const wheatBed = new THREE.Mesh(
    new THREE.BoxGeometry(4.6, 0.14, 4.0),
    mats.soilTilled
  );
  wheatBed.position.set(4.5, 0.07, -19.7);
  wheatBed.receiveShadow = true;
  farmGroup.add(wheatBed);

  // Wooden border curbing around wheat field
  for (const bz of [-21.75, -17.65]) {
    const rim = new THREE.Mesh(new THREE.BoxGeometry(4.78, 0.2, 0.14), mats.darkOak);
    rim.position.set(4.5, 0.12, bz);
    farmGroup.add(rim);
  }

  // Rows of swaying golden wheat bundles
  for (let row = 0; row < 5; row++) {
    for (let col = 0; col < 6; col++) {
      const wx = 2.65 + col * 0.74;
      const wz = -21.2 + row * 0.74;
      // Leave room in the very middle for the charming scarecrow
      if (Math.hypot(wx - 4.5, wz - -19.7) < 0.72) continue;
      const clump = new THREE.Group();
      clump.position.set(wx, 0.12, wz);
      for (let b = 0; b < 3; b++) {
        const stalk = new THREE.Mesh(
          new THREE.CylinderGeometry(0.05, 0.08, 0.72 + (b % 2) * 0.16, 5),
          b === 0 ? mats.wheatStalk : mats.wheatGold
        );
        stalk.position.set((b - 1) * 0.11, 0.36, (b % 2 - 0.5) * 0.1);
        stalk.rotation.z = (b - 1) * 0.14;
        stalk.castShadow = true;
        clump.add(stalk);
      }
      farmGroup.add(clump);
      wheatPatches.push(clump);
    }
  }

  // Charming Straw-Hat Scarecrow in the middle of the wheat field
  const scarecrow = new THREE.Group();
  scarecrow.position.set(4.5, 0.12, -19.7);
  const scPost = new THREE.Mesh(
    new THREE.CylinderGeometry(0.05, 0.06, 2.0, 6),
    mats.darkOak
  );
  scPost.position.y = 1.0;
  scPost.castShadow = true;
  const scArms = new THREE.Mesh(
    new THREE.BoxGeometry(1.55, 0.07, 0.07),
    mats.darkOak
  );
  scArms.position.y = 1.38;
  const scCoat = new THREE.Mesh(
    new THREE.CylinderGeometry(0.22, 0.32, 0.78, 6),
    mats.tunicRust
  );
  scCoat.position.y = 1.18;
  const scHead = new THREE.Mesh(new THREE.SphereGeometry(0.19, 8, 8), mats.burlap);
  scHead.position.y = 1.78;
  const scHatBrim = new THREE.Mesh(
    new THREE.CylinderGeometry(0.36, 0.36, 0.03, 10),
    mats.straw
  );
  scHatBrim.position.y = 1.94;
  const scHatTop = new THREE.Mesh(
    new THREE.ConeGeometry(0.19, 0.28, 8),
    mats.straw
  );
  scHatTop.position.y = 2.08;
  scarecrow.add(scPost, scArms, scCoat, scHead, scHatBrim, scHatTop);
  farmGroup.add(scarecrow);

  // Vegetable & Pumpkin Patch
  const vegBed = new THREE.Mesh(
    new THREE.BoxGeometry(4.6, 0.14, 2.5),
    mats.soilTilled
  );
  vegBed.position.set(4.5, 0.07, -15.4);
  vegBed.receiveShadow = true;
  farmGroup.add(vegBed);

  for (const [px, pz, r] of [
    [2.75, -15.9, 0.22],
    [3.35, -15.9, 0.18],
    [2.95, -14.9, 0.25],
    [3.65, -14.7, 0.2],
  ]) {
    const pump = new THREE.Mesh(
      new THREE.SphereGeometry(r, 8, 7),
      mats.pumpkinOrange
    );
    pump.scale.set(1.15, 0.78, 1.15);
    pump.position.set(px, 0.12 + r * 0.68, pz);
    pump.castShadow = true;
    farmGroup.add(pump);
    const stem = new THREE.Mesh(
      new THREE.CylinderGeometry(0.025, 0.03, 0.1, 5),
      mats.cabbageGreen
    );
    stem.position.set(px, 0.14 + r * 1.4, pz);
    farmGroup.add(stem);
  }
  for (let row = 0; row < 2; row++) {
    for (let col = 0; col < 3; col++) {
      const cab = new THREE.Mesh(
        new THREE.IcosahedronGeometry(0.18, 0),
        mats.cabbageGreen
      );
      cab.position.set(4.95 + col * 0.68, 0.24, -15.95 + row * 1.05);
      cab.scale.set(1.05, 0.78, 1.05);
      cab.castShadow = true;
      farmGroup.add(cab);
    }
  }

  // Timber fencing framing the farmland
  const fWest = createFenceRun(mats, 5.2);
  fWest.position.set(1.8, 0.08, -19.5);
  fWest.rotation.y = Math.PI / 2;
  const fNorth = createFenceRun(mats, 4.8);
  fNorth.position.set(4.5, 0.08, -22.2);
  farmGroup.add(fWest, fNorth);

  // Hay bales & rustic crate stacked near windmill base
  const hb1 = createHayBale(mats);
  hb1.position.set(7.4, 0.08, -18.2);
  hb1.rotation.y = 0.25;
  const hb2 = createHayBale(mats);
  hb2.position.set(7.9, 0.08, -17.5);
  hb2.rotation.y = -0.3;
  farmGroup.add(hb1, hb2);

  // === 7. WOODEN FARM WINDMILL ===
  const mill = new THREE.Group();
  mill.position.set(8.1, 0.08, -21.3);
  mill.rotation.y = -0.38;

  const millBase = new THREE.Mesh(
    new THREE.CylinderGeometry(1.15, 1.52, 2.2, 8),
    mats.stone
  );
  millBase.position.y = 1.1;
  millBase.castShadow = true;
  millBase.receiveShadow = true;
  mill.add(millBase);

  const millMid = new THREE.Mesh(
    new THREE.CylinderGeometry(0.92, 1.15, 3.0, 8),
    mats.plaster
  );
  millMid.position.y = 3.7;
  millMid.castShadow = true;
  mill.add(millMid);

  const millCap = new THREE.Mesh(
    new THREE.ConeGeometry(1.22, 1.45, 8),
    mats.roofTerracotta
  );
  millCap.position.y = 5.9;
  millCap.castShadow = true;
  mill.add(millCap);

  const millDoor = new THREE.Mesh(
    new THREE.BoxGeometry(0.68, 1.25, 0.14),
    mats.darkOak
  );
  millDoor.position.set(0, 0.72, 1.38);
  mill.add(millDoor);

  const windmillSailPivot = new THREE.Group();
  windmillSailPivot.position.set(0, 4.45, 1.18);
  const hub = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.18, 0.42, 8),
    mats.darkOak
  );
  hub.rotation.x = Math.PI / 2;
  windmillSailPivot.add(hub);

  for (let i = 0; i < 4; i++) {
    const blade = new THREE.Group();
    blade.rotation.z = (i * Math.PI) / 2;
    const spar = new THREE.Mesh(
      new THREE.BoxGeometry(0.1, 2.75, 0.08),
      mats.darkOak
    );
    spar.position.y = 1.42;
    spar.castShadow = true;
    const canvas = new THREE.Mesh(
      new THREE.BoxGeometry(0.64, 2.15, 0.03),
      mats.tunicCream
    );
    canvas.position.set(0.32, 1.62, 0.03);
    canvas.castShadow = true;
    blade.add(spar, canvas);
    windmillSailPivot.add(blade);
  }
  mill.add(windmillSailPivot);
  farmGroup.add(mill);

  group.add(farmGroup);
  clickableTargets.push({ obj: farmGroup, preset: 'farm' });

  // === 8. APPLE TREES & BOULDERS ===
  const t1 = createFruitTree(mats, 1.05, true);
  t1.position.set(-8.6, 0, -21.8);
  group.add(t1);
  swayTrees.push(t1);

  const t2 = createFruitTree(mats, 0.9, true);
  t2.position.set(-7.6, 0, -14.1);
  group.add(t2);
  swayTrees.push(t2);

  const t3 = createFruitTree(mats, 0.85, false);
  t3.position.set(7.6, 0, -14.5);
  group.add(t3);
  swayTrees.push(t3);

  for (const [rxp, rzp, rr] of [
    [-9.2, -16.8, 0.68],
    [9.4, -18.8, 0.72],
    [1.8, -24.2, 0.76],
    [-4.2, -24.6, 0.65],
  ]) {
    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(rr, 1), mats.stoneDark);
    rock.position.set(rxp, 0.2, rzp);
    rock.scale.set(1.25, 0.62, 1.0);
    rock.castShadow = true;
    rock.receiveShadow = true;
    group.add(rock);
  }

  return {
    group,
    windmillSailPivot,
    wellBucketPivot,
    wheatPatches,
    swayTrees,
    homeChimneyTop,
    clickableTargets,
  };
}
