import * as THREE from 'three';
import { MaterialLibrary } from './materials';

function createArcaneTree(mats: MaterialLibrary, scale = 1, variant: 'violet' | 'emerald' = 'violet'): THREE.Group {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.14, 0.25, 2.2, 7),
    mats.darkOak
  );
  trunk.position.y = 1.1;
  trunk.rotation.z = 0.08;
  trunk.castShadow = true;
  trunk.receiveShadow = true;
  g.add(trunk);

  const branch = new THREE.Mesh(
    new THREE.CylinderGeometry(0.06, 0.11, 1.15, 6),
    mats.darkOak
  );
  branch.position.set(0.32, 1.9, 0.05);
  branch.rotation.z = -0.68;
  branch.castShadow = true;
  g.add(branch);

  const primaryMat = variant === 'violet' ? mats.robeIndigo : mats.foliageMid;
  const accentMat = variant === 'violet' ? mats.arcaneViolet : mats.potionGreen;

  const puffs: Array<[number, number, number, number]> = [
    [0.0, 2.7, 0.0, 0.92],
    [0.72, 2.38, 0.18, 0.65],
    [-0.65, 2.48, -0.18, 0.68],
    [0.12, 3.35, -0.1, 0.62],
  ];
  puffs.forEach(([x, y, z, r], i) => {
    const p = new THREE.Mesh(
      new THREE.IcosahedronGeometry(r, 1),
      i === 3 ? mats.foliageLight : primaryMat
    );
    p.position.set(x, y, z);
    p.scale.set(1.1, 0.78, 1.05);
    p.castShadow = true;
    p.receiveShadow = true;
    g.add(p);
  });

  // hanging glowing blossom motes
  for (let i = 0; i < 3; i++) {
    const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.085), accentMat);
    const a = (i / 3) * Math.PI * 2 + 0.5;
    orb.position.set(Math.cos(a) * 0.72, 2.02 + (i % 2) * 0.18, Math.sin(a) * 0.58);
    g.add(orb);
  }

  g.scale.setScalar(scale);
  return g;
}

function createPotionBottle(mats: MaterialLibrary, liquid: THREE.Material, scale = 1): THREE.Group {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.085, 8, 8), liquid);
  body.position.y = 0.085;
  g.add(body);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.036, 0.08, 6), mats.polishedSteel);
  neck.position.y = 0.18;
  g.add(neck);
  const cork = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.026, 0.04, 6), mats.warmWood);
  cork.position.y = 0.23;
  g.add(cork);
  g.scale.setScalar(scale);
  return g;
}

function createRuneStone(mats: MaterialLibrary, h: number, glowMat: THREE.Material): THREE.Group {
  const g = new THREE.Group();
  const stone = new THREE.Mesh(
    new THREE.CylinderGeometry(0.2, 0.28, h, 5),
    mats.stoneDark
  );
  stone.position.y = h / 2;
  stone.castShadow = true;
  stone.receiveShadow = true;
  g.add(stone);

  const glyph = new THREE.Mesh(new THREE.BoxGeometry(0.09, h * 0.48, 0.04), glowMat);
  glyph.position.set(0, h * 0.54, 0.21);
  g.add(glyph);
  return g;
}

export interface MagicIslandBuild {
  group: THREE.Group;
  orreryOuter: THREE.Object3D;
  orreryInner: THREE.Object3D;
  apexCrystal: THREE.Object3D;
  grimoireGroup: THREE.Group;
  pennantPivot: THREE.Object3D;
  potionLiquid: THREE.Mesh;
  dummyPivot: THREE.Group;
  prismTarget: THREE.Mesh;
  swayTrees: THREE.Object3D[];
  cauldronPos: THREE.Vector3;
  grimoirePos: THREE.Vector3;
  towerApexPos: THREE.Vector3;
  dummyHitPos: THREE.Vector3;
  prismHitPos: THREE.Vector3;
  arenaCenter: THREE.Vector3;
  clickableTargets: Array<{ obj: THREE.Object3D; preset: 'tower' | 'alchemy' | 'arena' }>;
}

export function buildMagicIsland(
  mats: MaterialLibrary,
  magicWindowMeshes: THREE.Mesh[],
  lanternGlassMeshes: THREE.Mesh[]
): MagicIslandBuild {
  const group = new THREE.Group();
  const swayTrees: THREE.Object3D[] = [];
  const clickableTargets: MagicIslandBuild['clickableTargets'] = [];

  // Island center sits east of blacksmith island (X: 19.6, Z: -1.2)
  const ix = 19.6;
  const iz = -1.2;

  // === 1. CONNECTING STONE ARCH FOOTBRIDGE (Blacksmith X=8.8 -> Mage Island X=12.6, Z=-0.8) ===
  const bridge = new THREE.Group();
  bridge.position.set(10.75, 0, -0.8);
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

    // low stone parapets on both sides
    for (const sz of [-1.06, 1.06]) {
      const parapet = new THREE.Mesh(
        new THREE.BoxGeometry(0.54, 0.52, 0.24),
        mats.stoneDark
      );
      parapet.position.set(x, y + 0.34, sz);
      parapet.rotation.z = slope;
      parapet.castShadow = true;
      bridge.add(parapet);
    }
  }

  // Bridge end pillars with glowing cyan-gold magic lanterns
  for (const bx of [-1.95, 1.95]) {
    for (const sz of [-1.08, 1.08]) {
      const pillar = new THREE.Mesh(
        new THREE.BoxGeometry(0.38, 1.38, 0.38),
        mats.stoneDark
      );
      pillar.position.set(bx, 0.62, sz);
      pillar.castShadow = true;
      bridge.add(pillar);

      const cap = new THREE.Mesh(
        new THREE.ConeGeometry(0.28, 0.2, 4),
        mats.darkIron
      );
      cap.position.set(bx, 1.4, sz);
      cap.rotation.y = Math.PI / 4;
      bridge.add(cap);

      const orb = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.14),
        bx < 0 ? mats.lanternGlass : mats.runeCrystal
      );
      orb.position.set(bx, 1.62, sz);
      if (bx < 0) lanternGlassMeshes.push(orb);
      bridge.add(orb);
    }
  }
  group.add(bridge);

  // Subtle floating stones under the bridge chasm for fantasy charm
  for (const [sx, sy, sz, sr] of [
    [10.2, -1.5, 0.4, 0.42],
    [11.3, -1.85, -1.9, 0.52],
    [10.9, -2.1, -0.3, 0.36],
  ]) {
    const pebble = new THREE.Mesh(new THREE.DodecahedronGeometry(sr, 0), mats.stoneDark);
    pebble.position.set(sx, sy, sz);
    group.add(pebble);
  }

  // === 2. MAGE ISLAND CUTAWAY BASE (matching Blacksmith Island pedestal craftsmanship) ===
  const shape = new THREE.Shape();
  const rx = 7.8;
  const rz = 7.1;
  const pts = 16;
  for (let i = 0; i < pts; i++) {
    const a = (i / pts) * Math.PI * 2;
    const wobble = 1.0 + 0.06 * Math.sin(a * 3 + 1.1) + 0.03 * Math.cos(a * 4);
    const x = Math.cos(a) * rx * wobble;
    const z = Math.sin(a) * rz * wobble;
    if (i === 0) shape.moveTo(x, z);
    else shape.lineTo(x, z);
  }
  shape.closePath();

  const grassGeo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.38,
    bevelEnabled: true,
    bevelThickness: 0.12,
    bevelSize: 0.14,
    bevelSegments: 2,
  });
  grassGeo.rotateX(Math.PI / 2);
  const gPos = grassGeo.attributes.position;
  const gUv = grassGeo.attributes.uv;
  for (let i = 0; i < gPos.count; i++) {
    gUv.setXY(i, (gPos.getX(i) + 8) / 16, (gPos.getZ(i) + 8) / 16);
  }
  grassGeo.computeVertexNormals();
  const grassTop = new THREE.Mesh(grassGeo, mats.grass);
  grassTop.position.set(ix, -0.12, iz);
  grassTop.receiveShadow = true;
  grassTop.castShadow = true;
  group.add(grassTop);

  const earthGeo = new THREE.ExtrudeGeometry(shape, {
    depth: 1.55,
    bevelEnabled: true,
    bevelThickness: 0.14,
    bevelSize: 0.06,
    bevelSegments: 1,
  });
  earthGeo.rotateX(Math.PI / 2);
  const ePos = earthGeo.attributes.position;
  for (let i = 0; i < ePos.count; i++) {
    const y = ePos.getY(i);
    if (y < -0.5) {
      const taper = 1 - Math.min(0.18, Math.abs(y) * 0.09);
      ePos.setX(i, ePos.getX(i) * taper);
      ePos.setZ(i, ePos.getZ(i) * taper);
    }
  }
  earthGeo.computeVertexNormals();
  const earthBody = new THREE.Mesh(earthGeo, mats.earth);
  earthBody.position.set(ix, -0.35, iz);
  earthBody.receiveShadow = true;
  earthBody.castShadow = true;
  group.add(earthBody);

  const plinth = new THREE.Mesh(
    new THREE.CylinderGeometry(6.95, 7.3, 0.55, 16),
    mats.plinthStone
  );
  plinth.scale.set(1.08, 1, 0.96);
  plinth.position.set(ix, -2.18, iz);
  plinth.receiveShadow = true;
  group.add(plinth);

  const brassTrim = new THREE.Mesh(
    new THREE.TorusGeometry(7.16, 0.075, 8, 32),
    mats.brass
  );
  brassTrim.rotateX(Math.PI / 2);
  brassTrim.scale.set(1.08, 1, 0.96);
  brassTrim.position.set(ix, -1.94, iz);
  group.add(brassTrim);

  // Curved cobblestone path linking bridge -> Magic Tower deck & Training Ground
  const walkPts: Array<[number, number]> = [
    [13.0, -0.8],
    [14.0, -0.7],
    [15.2, -0.25],
    [16.6, 0.25],
    [18.1, 0.85],
  ];
  walkPts.forEach(([px, pz], i) => {
    const stone = new THREE.Mesh(
      new THREE.CylinderGeometry(0.62, 0.68, 0.09, 7),
      i % 2 === 0 ? mats.stone : mats.stoneDark
    );
    stone.position.set(px, 0.04, pz);
    stone.receiveShadow = true;
    group.add(stone);
  });

  // Raised stone study & alchemy terrace in front of the Magic Tower
  const terrace = new THREE.Mesh(
    new THREE.CylinderGeometry(3.55, 3.7, 0.14, 12),
    mats.cobble
  );
  terrace.position.set(16.6, 0.07, -1.8);
  terrace.scale.set(1.12, 1, 0.92);
  terrace.receiveShadow = true;
  group.add(terrace);

  // === 3. MAGIC TOWER (X = 17.8, Z = -4.3) ===
  const tower = new THREE.Group();
  tower.position.set(17.8, 0, -4.3);

  // Wide battered stone base cylinder
  const tBase = new THREE.Mesh(
    new THREE.CylinderGeometry(2.25, 2.68, 3.6, 10),
    mats.stone
  );
  tBase.position.y = 1.8;
  tBase.castShadow = true;
  tBase.receiveShadow = true;
  tower.add(tBase);

  // Stone flying buttresses around base
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const buttress = new THREE.Mesh(
      new THREE.BoxGeometry(0.48, 2.5, 0.88),
      mats.stoneDark
    );
    buttress.position.set(Math.sin(a) * 2.28, 1.25, Math.cos(a) * 2.28);
    buttress.rotation.y = a;
    buttress.rotation.x = -0.14;
    buttress.castShadow = true;
    tower.add(buttress);
  }

  // Arched glowing tower entrance door facing +Z toward courtyard
  const tDoorFrame = new THREE.Mesh(
    new THREE.BoxGeometry(1.42, 2.18, 0.42),
    mats.stoneDark
  );
  tDoorFrame.position.set(0, 1.1, 2.38);
  tower.add(tDoorFrame);
  const tDoor = new THREE.Mesh(
    new THREE.BoxGeometry(1.06, 1.9, 0.14),
    mats.darkOak
  );
  tDoor.position.set(0, 0.96, 2.58);
  tower.add(tDoor);
  const archRune = new THREE.Mesh(
    new THREE.TorusGeometry(0.58, 0.05, 6, 16, Math.PI),
    mats.runeCrystal
  );
  archRune.position.set(0, 1.72, 2.64);
  tower.add(archRune);

  // Middle tapered stone shaft with brass band
  const tMid = new THREE.Mesh(
    new THREE.CylinderGeometry(1.92, 2.22, 2.8, 10),
    mats.stoneDark
  );
  tMid.position.y = 4.95;
  tMid.castShadow = true;
  tMid.receiveShadow = true;
  tower.add(tMid);

  const midBand = new THREE.Mesh(
    new THREE.TorusGeometry(2.1, 0.1, 8, 20),
    mats.brass
  );
  midBand.rotation.x = Math.PI / 2;
  midBand.position.y = 3.65;
  tower.add(midBand);

  // Glowing stained-glass lancet windows around mid shaft
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2;
    const win = new THREE.Mesh(new THREE.BoxGeometry(0.72, 1.48, 0.12), mats.magicWindow);
    win.position.set(Math.sin(a) * 2.02, 5.0, Math.cos(a) * 2.02);
    win.rotation.y = a;
    magicWindowMeshes.push(win);
    tower.add(win);
  }

  // Cantilevered upper half-timbered wizard study gallery
  const galleryFloor = new THREE.Mesh(
    new THREE.CylinderGeometry(2.62, 2.15, 0.48, 8),
    mats.darkOak
  );
  galleryFloor.position.y = 6.42;
  galleryFloor.castShadow = true;
  tower.add(galleryFloor);

  const upperRoom = new THREE.Mesh(
    new THREE.CylinderGeometry(2.38, 2.38, 2.5, 8),
    mats.plaster
  );
  upperRoom.position.y = 7.85;
  upperRoom.castShadow = true;
  upperRoom.receiveShadow = true;
  tower.add(upperRoom);

  // Corner timber posts & glowing wizard study windows
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const post = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 2.56, 0.18),
      mats.darkOak
    );
    post.position.set(Math.sin(a + Math.PI / 8) * 2.32, 7.85, Math.cos(a + Math.PI / 8) * 2.32);
    post.rotation.y = a;
    tower.add(post);

    if (i % 2 === 0) {
      const uw = new THREE.Mesh(new THREE.BoxGeometry(0.86, 1.38, 0.12), mats.magicWindow);
      uw.position.set(Math.sin(a) * 2.28, 7.9, Math.cos(a) * 2.28);
      uw.rotation.y = a;
      magicWindowMeshes.push(uw);
      tower.add(uw);
    }
  }

  // Balcony railing ring around upper gallery
  const railRing = new THREE.Mesh(
    new THREE.TorusGeometry(2.58, 0.06, 6, 16),
    mats.brass
  );
  railRing.rotation.x = Math.PI / 2;
  railRing.position.y = 6.95;
  tower.add(railRing);

  // Soaring crooked royal-indigo conical wizard roof
  const roofMain = new THREE.Mesh(
    new THREE.ConeGeometry(3.05, 4.9, 10),
    mats.magicShingle
  );
  roofMain.position.set(0.08, 11.45, -0.05);
  roofMain.rotation.z = -0.04;
  roofMain.castShadow = true;
  roofMain.receiveShadow = true;
  tower.add(roofMain);

  // Brass finial spire & hovering glowing arcane crystal core at apex
  const spireBase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.1, 0.24, 1.0, 6),
    mats.brass
  );
  spireBase.position.set(0.18, 13.85, -0.05);
  tower.add(spireBase);

  const apexCrystal = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.42),
    mats.arcaneViolet
  );
  apexCrystal.position.set(0.18, 14.8, -0.05);
  tower.add(apexCrystal);

  // Floating rotating golden astrolabe rings encircling the upper roof crystal
  const orreryOuter = new THREE.Mesh(
    new THREE.TorusGeometry(0.95, 0.04, 6, 28),
    mats.brass
  );
  orreryOuter.position.set(0.18, 14.8, -0.05);
  tower.add(orreryOuter);

  const orreryInner = new THREE.Mesh(
    new THREE.TorusGeometry(0.68, 0.032, 6, 24),
    mats.runeCrystal
  );
  orreryInner.position.set(0.18, 14.8, -0.05);
  tower.add(orreryInner);

  // Side miniature turret attached to left flank of Magic Tower
  const sideTurret = new THREE.Group();
  sideTurret.position.set(-2.35, 3.8, -0.35);
  const stBody = new THREE.Mesh(
    new THREE.CylinderGeometry(0.78, 0.62, 3.2, 8),
    mats.plaster
  );
  stBody.position.y = 1.6;
  stBody.castShadow = true;
  sideTurret.add(stBody);
  const stRoof = new THREE.Mesh(
    new THREE.ConeGeometry(1.06, 2.2, 8),
    mats.magicShingle
  );
  stRoof.position.y = 4.2;
  stRoof.castShadow = true;
  sideTurret.add(stRoof);
  const stWin = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.72, 0.1), mats.magicWindow);
  stWin.position.set(0, 1.85, 0.72);
  magicWindowMeshes.push(stWin);
  sideTurret.add(stWin);
  tower.add(sideTurret);

  // Fluttering indigo guild pennant flag off the turret spire
  const pennantPivot = new THREE.Group();
  pennantPivot.position.set(-2.35, 9.0, -0.35);
  const pMast = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.03, 1.1, 6), mats.brass);
  pMast.position.y = -0.35;
  pennantPivot.add(pMast);
  const pShape = new THREE.Shape();
  pShape.moveTo(0, 0.18);
  pShape.lineTo(1.12, 0.0);
  pShape.lineTo(0, -0.18);
  pShape.closePath();
  const pGeo = new THREE.ExtrudeGeometry(pShape, { depth: 0.02, bevelEnabled: false });
  pGeo.translate(0, 0, -0.01);
  const pCloth = new THREE.Mesh(pGeo, mats.robeIndigo);
  pennantPivot.add(pCloth);
  tower.add(pennantPivot);

  group.add(tower);
  clickableTargets.push({ obj: tower, preset: 'tower' });

  // === 4. POTION BREWING & ALCHEMY STATION (X = 15.1, Z = -1.65) ===
  const alchemyGroup = new THREE.Group();
  alchemyGroup.position.set(15.1, 0.14, -1.65);

  // Bubbling iron cauldron over emerald spirit fire ring
  const stoneRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.54, 0.085, 6, 12),
    mats.stoneDark
  );
  stoneRing.rotation.x = Math.PI / 2;
  stoneRing.position.y = 0.08;
  alchemyGroup.add(stoneRing);

  const spiritFire = new THREE.Mesh(
    new THREE.ConeGeometry(0.32, 0.36, 7),
    mats.potionGreen
  );
  spiritFire.position.y = 0.18;
  alchemyGroup.add(spiritFire);

  const cauldron = new THREE.Mesh(
    new THREE.SphereGeometry(0.52, 14, 10, 0, Math.PI * 2, 0.35, Math.PI * 0.65),
    mats.darkIron
  );
  cauldron.rotation.x = Math.PI;
  cauldron.position.y = 0.62;
  cauldron.castShadow = true;
  alchemyGroup.add(cauldron);

  const cauldronRim = new THREE.Mesh(
    new THREE.TorusGeometry(0.46, 0.055, 8, 18),
    mats.iron
  );
  cauldronRim.rotation.x = Math.PI / 2;
  cauldronRim.position.y = 0.92;
  alchemyGroup.add(cauldronRim);

  const potionLiquid = new THREE.Mesh(
    new THREE.CylinderGeometry(0.42, 0.42, 0.05, 16),
    mats.potionGreen
  );
  potionLiquid.position.y = 0.89;
  alchemyGroup.add(potionLiquid);

  // Alchemy potion bottle workbench right beside cauldron
  const alchTable = new THREE.Group();
  alchTable.position.set(-1.3, 0, 0.2);
  alchTable.rotation.y = 0.45;
  const aTop = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.08, 0.68), mats.plank);
  aTop.position.y = 0.78;
  aTop.castShadow = true;
  alchTable.add(aTop);
  for (const lx of [-0.66, 0.66]) {
    for (const lz of [-0.25, 0.25]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.76, 0.08), mats.darkOak);
      leg.position.set(lx, 0.38, lz);
      leg.castShadow = true;
      alchTable.add(leg);
    }
  }
  // Glowing colorful potion flasks & stacked spellbooks
  const flaskDefs: Array<[number, number, THREE.Material, number]> = [
    [-0.5, -0.05, mats.potionRuby, 1.0],
    [-0.28, 0.12, mats.potionSapphire, 0.88],
    [-0.08, -0.1, mats.potionGreen, 1.12],
    [0.14, 0.08, mats.potionAmber, 0.92],
  ];
  flaskDefs.forEach(([fx, fz, fm, fs]) => {
    const b = createPotionBottle(mats, fm, fs);
    b.position.set(fx, 0.82, fz);
    alchTable.add(b);
  });
  const stackBook1 = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.07, 0.24), mats.robeCrimson);
  stackBook1.position.set(0.46, 0.855, 0.0);
  stackBook1.rotation.y = -0.2;
  alchTable.add(stackBook1);
  const stackBook2 = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.06, 0.21), mats.robeIndigo);
  stackBook2.position.set(0.48, 0.92, 0.01);
  stackBook2.rotation.y = 0.18;
  alchTable.add(stackBook2);
  alchemyGroup.add(alchTable);

  group.add(alchemyGroup);
  clickableTargets.push({ obj: alchemyGroup, preset: 'alchemy' });

  // === 5. SCHOLAR LECTERN & HOVERING GRIMOIRE (X = 17.6, Z = -1.6) ===
  const lectern = new THREE.Group();
  lectern.position.set(17.6, 0.14, -1.6);

  const lBase = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.36, 0.18, 6), mats.stoneDark);
  lBase.position.y = 0.09;
  lectern.add(lBase);
  const lCol = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.15, 0.86, 6), mats.brass);
  lCol.position.y = 0.56;
  lCol.castShadow = true;
  lectern.add(lCol);
  const lDesk = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.06, 0.48), mats.darkOak);
  lDesk.position.y = 1.02;
  lDesk.rotation.x = 0.25;
  lectern.add(lDesk);

  // Floating open glowing spellbook
  const grimoireGroup = new THREE.Group();
  grimoireGroup.position.set(0, 1.38, 0);
  const cover = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.05, 0.46), mats.robeIndigo);
  grimoireGroup.add(cover);
  const page = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.035, 0.4), mats.grimoirePage);
  page.position.y = 0.032;
  grimoireGroup.add(page);
  lectern.add(grimoireGroup);

  group.add(lectern);
  clickableTargets.push({ obj: lectern, preset: 'alchemy' });

  // === 6. MAGE TRAINING GROUND (X = 21.8, Z = 1.7) ===
  const arenaGroup = new THREE.Group();
  arenaGroup.position.set(21.8, 0, 1.7);

  // Glowing engraved circular magic circle floor
  const arenaSlab = new THREE.Mesh(
    new THREE.CylinderGeometry(3.35, 3.48, 0.12, 32),
    [mats.stoneDark, mats.runeCircle, mats.stoneDark]
  );
  arenaSlab.position.y = 0.06;
  arenaSlab.receiveShadow = true;
  arenaGroup.add(arenaSlab);

  // Ring of carved glowing runestones framing the arena perimeter
  const runeAngles = [Math.PI * 0.72, Math.PI * 1.18, -Math.PI * 0.42, Math.PI * 0.42];
  runeAngles.forEach((a, idx) => {
    const rs = createRuneStone(
      mats,
      idx % 2 === 0 ? 1.55 : 1.18,
      idx % 2 === 0 ? mats.runeCrystal : mats.arcaneViolet
    );
    rs.position.set(Math.cos(a) * 3.55, 0, Math.sin(a) * 3.55);
    rs.rotation.y = -a + Math.PI / 2;
    arenaGroup.add(rs);
  });

  // Wooden practice staff rack at north side of arena
  const staffRack = new THREE.Group();
  staffRack.position.set(-0.2, 0.12, -3.1);
  const srBase = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.1, 0.42), mats.darkOak);
  srBase.position.y = 0.05;
  staffRack.add(srBase);
  for (const sx of [-0.58, 0.58]) {
    const p = new THREE.Mesh(new THREE.BoxGeometry(0.09, 1.15, 0.09), mats.darkOak);
    p.position.set(sx, 0.62, 0);
    staffRack.add(p);
  }
  const srBar = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.08, 0.08), mats.warmWood);
  srBar.position.set(0, 1.05, 0);
  staffRack.add(srBar);
  for (let i = 0; i < 3; i++) {
    const st = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.028, 1.48, 6), mats.warmWood);
    st.position.set(-0.34 + i * 0.34, 0.78, 0.06);
    st.rotation.z = (i - 1) * 0.06;
    staffRack.add(st);
    const gem = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.095),
      i === 0 ? mats.potionRuby : i === 1 ? mats.runeCrystal : mats.arcaneViolet
    );
    gem.position.set(-0.34 + i * 0.34 - (i - 1) * 0.04, 1.58, 0.06);
    staffRack.add(gem);
  }
  arenaGroup.add(staffRack);

  // Target 1: Recoiling wooden & straw practice dummy (hit by Fire Mage!)
  const dummyPivot = new THREE.Group();
  dummyPivot.position.set(1.85, 0.12, -0.58);
  const dPost = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.09, 1.58, 7), mats.darkOak);
  dPost.position.y = 0.79;
  dPost.castShadow = true;
  dummyPivot.add(dPost);
  const dCross = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.12, 1.05), mats.warmWood);
  dCross.position.y = 1.24;
  dummyPivot.add(dCross);
  const dBody = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.25, 0.82, 8), mats.straw);
  dBody.position.y = 1.06;
  dBody.castShadow = true;
  dummyPivot.add(dBody);
  const dRing = new THREE.Mesh(new THREE.TorusGeometry(0.27, 0.032, 6, 12), mats.robeCrimson);
  dRing.rotation.y = Math.PI / 2;
  dRing.position.set(-0.24, 1.12, 0);
  dummyPivot.add(dRing);
  const dHead = new THREE.Mesh(new THREE.SphereGeometry(0.19, 8, 8), mats.burlap);
  dHead.position.y = 1.66;
  dHead.castShadow = true;
  dummyPivot.add(dHead);
  arenaGroup.add(dummyPivot);

  // Target 2: Hovering Arcane Prism Crystal (hit by Frost Mage!)
  const pStand = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.36, 0.45, 6), mats.stoneDark);
  pStand.position.set(1.85, 0.34, 0.92);
  pStand.castShadow = true;
  arenaGroup.add(pStand);

  const prismTarget = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.38),
    mats.runeCrystal
  );
  prismTarget.position.set(1.85, 1.38, 0.92);
  prismTarget.scale.set(0.75, 1.35, 0.75);
  arenaGroup.add(prismTarget);

  group.add(arenaGroup);
  clickableTargets.push({ obj: arenaGroup, preset: 'arena' });

  // === 7. ENCHANTED LANDSCAPING ON MAGE ISLAND ===
  const t1 = createArcaneTree(mats, 1.15, 'violet');
  t1.position.set(24.3, 0, -4.4);
  group.add(t1);
  swayTrees.push(t1);

  const t2 = createArcaneTree(mats, 0.96, 'emerald');
  t2.position.set(13.6, 0, -4.9);
  group.add(t2);
  swayTrees.push(t2);

  const t3 = createArcaneTree(mats, 0.85, 'violet');
  t3.position.set(15.6, 0, 3.8);
  group.add(t3);
  swayTrees.push(t3);

  // Glowing alchemy mushrooms scattered near tower and trees
  const mushPos: Array<[number, number, THREE.Material]> = [
    [13.4, -2.5, mats.potionGreen],
    [13.7, -2.35, mats.potionGreen],
    [14.2, 2.2, mats.arcaneViolet],
    [14.5, 2.4, mats.arcaneViolet],
    [23.2, -2.5, mats.runeCrystal],
  ];
  mushPos.forEach(([mx, mz, mm], i) => {
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 0.18 + (i % 2) * 0.06, 5), mats.tunicCream);
    stem.position.set(mx, 0.1, mz);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.09, 6), mm);
    cap.position.set(mx, 0.22 + (i % 2) * 0.06, mz);
    group.add(stem, cap);
  });

  // Perimeter boulders framing outer cliff edges
  for (const [bx, bz, br] of [
    [25.6, 2.2, 0.85],
    [25.2, -1.6, 0.72],
    [18.8, 5.2, 0.78],
    [13.4, 2.9, 0.65],
  ]) {
    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(br, 1), mats.stoneDark);
    rock.position.set(bx, 0.2, bz);
    rock.scale.set(1.25, 0.65, 1.0);
    rock.castShadow = true;
    rock.receiveShadow = true;
    group.add(rock);
  }

  return {
    group,
    orreryOuter,
    orreryInner,
    apexCrystal,
    grimoireGroup,
    pennantPivot,
    potionLiquid,
    dummyPivot,
    prismTarget,
    swayTrees,
    cauldronPos: new THREE.Vector3(15.1, 1.06, -1.65),
    grimoirePos: new THREE.Vector3(17.6, 1.56, -1.6),
    towerApexPos: new THREE.Vector3(17.98, 14.8, -4.35),
    dummyHitPos: new THREE.Vector3(23.45, 1.24, 1.12),
    prismHitPos: new THREE.Vector3(23.65, 1.38, 2.62),
    arenaCenter: new THREE.Vector3(21.8, 0.14, 1.7),
    clickableTargets,
  };
}
