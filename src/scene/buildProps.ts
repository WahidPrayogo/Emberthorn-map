import * as THREE from 'three';
import { MaterialLibrary } from './materials';

function createSword(
  mats: MaterialLibrary,
  bladeMat: THREE.Material,
  scale = 1
): THREE.Group {
  const g = new THREE.Group();
  const blade = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.86, 0.02), bladeMat);
  blade.position.y = 0.48;
  blade.castShadow = true;
  g.add(blade);

  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.056, 0.16, 4), bladeMat);
  tip.scale.set(1, 1, 0.35);
  tip.rotation.y = Math.PI / 4;
  tip.position.y = 0.99;
  g.add(tip);

  const guard = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.045, 0.055), mats.brass);
  guard.position.y = 0.04;
  g.add(guard);

  const grip = new THREE.Mesh(
    new THREE.CylinderGeometry(0.024, 0.028, 0.22, 6),
    mats.leatherDark
  );
  grip.position.y = -0.09;
  g.add(grip);

  const pommel = new THREE.Mesh(new THREE.OctahedronGeometry(0.045), mats.brass);
  pommel.position.y = -0.22;
  g.add(pommel);

  g.scale.setScalar(scale);
  return g;
}

function createShield(mats: MaterialLibrary, rimColor = 0xd0a24c): THREE.Group {
  const g = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.CylinderGeometry(0.36, 0.36, 0.055, 16),
    mats.warmWood
  );
  body.rotation.x = Math.PI / 2;
  body.castShadow = true;
  g.add(body);

  const rimMat = rimColor === 0xd0a24c ? mats.brass : mats.iron;
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.036, 8, 20), rimMat);
  g.add(rim);

  const boss = new THREE.Mesh(
    new THREE.SphereGeometry(0.1, 10, 8, 0, Math.PI * 2, 0, Math.PI / 2),
    mats.polishedSteel
  );
  boss.rotation.x = Math.PI / 2;
  boss.position.z = 0.02;
  g.add(boss);

  return g;
}

function createBattleAxe(mats: MaterialLibrary): THREE.Group {
  const g = new THREE.Group();
  const shaft = new THREE.Mesh(
    new THREE.CylinderGeometry(0.028, 0.032, 1.15, 6),
    mats.darkOak
  );
  shaft.position.y = 0.55;
  shaft.castShadow = true;
  g.add(shaft);

  for (const s of [-1, 1]) {
    const bladeShape = new THREE.Shape();
    bladeShape.moveTo(0, 0.06);
    bladeShape.lineTo(0.24 * s, 0.2);
    bladeShape.quadraticCurveTo(0.32 * s, 0, 0.24 * s, -0.2);
    bladeShape.lineTo(0, -0.06);
    bladeShape.closePath();
    const bladeGeo = new THREE.ExtrudeGeometry(bladeShape, {
      depth: 0.026,
      bevelEnabled: true,
      bevelThickness: 0.008,
      bevelSize: 0.008,
      bevelSegments: 1,
    });
    const blade = new THREE.Mesh(bladeGeo, mats.polishedSteel);
    blade.position.set(0, 0.94, -0.013);
    blade.castShadow = true;
    g.add(blade);
  }
  return g;
}

function createBarrel(mats: MaterialLibrary): THREE.Group {
  const g = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.CylinderGeometry(0.26, 0.24, 0.72, 12),
    mats.plank
  );
  body.position.y = 0.36;
  body.castShadow = true;
  body.receiveShadow = true;
  g.add(body);

  for (const hy of [0.16, 0.56]) {
    const hoop = new THREE.Mesh(
      new THREE.TorusGeometry(0.265, 0.02, 6, 16),
      mats.darkIron
    );
    hoop.rotation.x = Math.PI / 2;
    hoop.position.y = hy;
    g.add(hoop);
  }
  return g;
}

function createWoodCrate(mats: MaterialLibrary, w = 0.76, h = 0.56, d = 0.58): THREE.Group {
  const g = new THREE.Group();
  const box = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mats.plank);
  box.position.y = h / 2;
  box.castShadow = true;
  box.receiveShadow = true;
  g.add(box);

  // corner iron strips
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const strip = new THREE.Mesh(
        new THREE.BoxGeometry(0.06, h + 0.02, 0.06),
        mats.darkIron
      );
      strip.position.set(sx * (w / 2 - 0.01), h / 2, sz * (d / 2 - 0.01));
      g.add(strip);
    }
  }
  return g;
}

export interface PropsBuild {
  group: THREE.Group;
  bellowsTopPlate: THREE.Object3D;
  bellowsLeather: THREE.Object3D;
  bellowsLever: THREE.Object3D;
  bellowsLink: THREE.Object3D;
  flameMeshes: THREE.Mesh[];
  brazierFlames: THREE.Mesh[];
  hotSwordMesh: THREE.Mesh;
  runeSwordGroup: THREE.Group;
  grindWheel: THREE.Object3D;
  grindTreadle: THREE.Object3D;
  ravenGroup: THREE.Group;
  ravenHead: THREE.Object3D;
  forgeFirePos: THREE.Vector3;
  anvilTopPos: THREE.Vector3;
  grindContactPos: THREE.Vector3;
  quenchPos: THREE.Vector3;
  runePos: THREE.Vector3;
  brazierPos: THREE.Vector3;
  clickableTargets: Array<{ obj: THREE.Object3D; preset: 'anvil' | 'forge' | 'grindstone' | 'weapons' }>;
}

export function buildProps(mats: MaterialLibrary): PropsBuild {
  const group = new THREE.Group();
  const flameMeshes: THREE.Mesh[] = [];
  const brazierFlames: THREE.Mesh[] = [];
  const clickableTargets: PropsBuild['clickableTargets'] = [];
  const slabY = 0.14;

  // === 1. GRAND STONE FORGE & HEARTH (X = -3.8, Z = 0.15) ===
  const forgeGroup = new THREE.Group();
  forgeGroup.position.set(-3.8, slabY, 0.15);

  const forgeBase = new THREE.Mesh(
    new THREE.BoxGeometry(2.15, 0.88, 1.45),
    mats.stone
  );
  forgeBase.position.y = 0.44;
  forgeBase.castShadow = true;
  forgeBase.receiveShadow = true;
  forgeGroup.add(forgeBase);

  // Hearth arch pillars
  for (const px of [-0.82, 0.82]) {
    const pillar = new THREE.Mesh(
      new THREE.BoxGeometry(0.42, 1.25, 1.32),
      mats.stoneDark
    );
    pillar.position.set(px, 1.48, -0.05);
    pillar.castShadow = true;
    forgeGroup.add(pillar);
  }
  const backPanel = new THREE.Mesh(
    new THREE.BoxGeometry(1.5, 1.25, 0.28),
    mats.stoneDark
  );
  backPanel.position.set(0, 1.48, -0.56);
  forgeGroup.add(backPanel);

  // Lintel stone & sloped hood funnel leading into chimney
  const lintel = new THREE.Mesh(
    new THREE.BoxGeometry(2.22, 0.34, 1.48),
    mats.stone
  );
  lintel.position.set(0, 2.2, -0.04);
  lintel.castShadow = true;
  forgeGroup.add(lintel);

  const hood = new THREE.Mesh(
    new THREE.CylinderGeometry(0.68, 1.18, 0.95, 4),
    mats.stoneDark
  );
  hood.rotation.y = Math.PI / 4;
  hood.position.set(-0.22, 2.75, -0.35);
  hood.castShadow = true;
  forgeGroup.add(hood);

  // Recessed glowing coal bed
  const coalBed = new THREE.Mesh(
    new THREE.BoxGeometry(1.24, 0.16, 0.96),
    mats.coal
  );
  coalBed.position.set(0, 0.92, 0.04);
  forgeGroup.add(coalBed);

  // Layered flickering flame tongues
  const flameMatOuter = new THREE.MeshBasicMaterial({
    color: 0xff5a0d,
    transparent: true,
    opacity: 0.86,
  });
  const flameMatInner = new THREE.MeshBasicMaterial({
    color: 0xffd24c,
    transparent: true,
    opacity: 0.92,
  });
  const flameOffsets: Array<[number, number, number, boolean]> = [
    [0, 1.18, 0.06, false],
    [-0.28, 1.12, 0.12, false],
    [0.26, 1.1, 0.08, false],
    [-0.08, 1.12, 0.16, true],
    [0.14, 1.08, 0.02, true],
  ];
  flameOffsets.forEach(([fx, fy, fz, inner], i) => {
    const f = new THREE.Mesh(
      new THREE.ConeGeometry(inner ? 0.17 : 0.25, inner ? 0.44 : 0.62, 6),
      inner ? flameMatInner : flameMatOuter
    );
    f.position.set(fx, fy, fz);
    f.rotation.y = i * 0.9;
    f.userData.baseScaleY = 1.0;
    f.userData.phase = i * 1.4;
    forgeGroup.add(f);
    flameMeshes.push(f);
  });

  // Iron grate front bar & hanging tool rack hooks
  const frontLip = new THREE.Mesh(
    new THREE.BoxGeometry(1.36, 0.07, 0.07),
    mats.darkIron
  );
  frontLip.position.set(0, 1.04, 0.56);
  forgeGroup.add(frontLip);

  group.add(forgeGroup);
  clickableTargets.push({ obj: forgeGroup, preset: 'forge' });

  // === 2. ANIMATED TWIN LEATHER BELLOWS (X = -2.02, Z = 0.18) ===
  const bellowsGroup = new THREE.Group();
  bellowsGroup.position.set(-2.02, slabY, 0.18);

  // Wooden trestle frame
  for (const fx of [-0.42, 0.42]) {
    const legA = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.88, 0.1), mats.darkOak);
    legA.position.set(fx, 0.42, -0.26);
    legA.rotation.x = 0.18;
    legA.castShadow = true;
    const legB = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.88, 0.1), mats.darkOak);
    legB.position.set(fx, 0.42, 0.26);
    legB.rotation.x = -0.18;
    legB.castShadow = true;
    bellowsGroup.add(legA, legB);
  }
  const supportBar = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.09, 0.6), mats.darkOak);
  supportBar.position.set(0, 0.78, 0);
  bellowsGroup.add(supportBar);

  // Iron nozzle pointing left straight into the forge firebox!
  const nozzle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.05, 0.11, 0.72, 8),
    mats.darkIron
  );
  nozzle.rotation.z = Math.PI / 2;
  nozzle.position.set(-0.78, 0.94, 0);
  bellowsGroup.add(nozzle);

  // Bottom fixed wooden plate
  const botPlate = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.07, 0.56), mats.warmWood);
  botPlate.position.set(0, 0.85, 0);
  botPlate.castShadow = true;
  bellowsGroup.add(botPlate);

  // Flexible accordion leather bag (scaled Y in animation!)
  const bellowsLeather = new THREE.Group();
  bellowsLeather.position.set(0.04, 0.88, 0);
  for (let i = 0; i < 3; i++) {
    const fold = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24 - i * 0.012, 0.28 - i * 0.01, 0.13, 10),
      i % 2 === 0 ? mats.leather : mats.leatherDark
    );
    fold.scale.set(1.55, 1, 0.98);
    fold.position.y = 0.065 + i * 0.12;
    fold.castShadow = true;
    bellowsLeather.add(fold);
  }
  bellowsGroup.add(bellowsLeather);

  // Pivoting top wooden plate
  const bellowsTopPlate = new THREE.Group();
  bellowsTopPlate.position.set(-0.42, 0.92, 0);
  const topSlab = new THREE.Mesh(new THREE.BoxGeometry(0.94, 0.07, 0.56), mats.warmWood);
  topSlab.position.set(0.46, 0.28, 0);
  topSlab.castShadow = true;
  bellowsTopPlate.add(topSlab);
  bellowsGroup.add(bellowsTopPlate);

  // Overhead pump lever pivoted on tall post
  const leverPost = new THREE.Mesh(new THREE.BoxGeometry(0.11, 1.56, 0.11), mats.darkOak);
  leverPost.position.set(0.48, 0.78, 0.42);
  leverPost.castShadow = true;
  bellowsGroup.add(leverPost);

  const bellowsLever = new THREE.Group();
  bellowsLever.position.set(0.48, 1.54, 0.42);
  const leverBar = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.075, 0.075), mats.warmWood);
  leverBar.position.set(0.08, 0, 0);
  leverBar.castShadow = true;
  bellowsLever.add(leverBar);
  const gripKnob = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.22, 8), mats.leatherDark);
  gripKnob.rotation.x = Math.PI / 2;
  gripKnob.position.set(0.58, 0, 0);
  bellowsLever.add(gripKnob);
  bellowsGroup.add(bellowsLever);

  // Visible iron linkage rod tying pump lever arm down to bellows top plate
  const bellowsLink = new THREE.Mesh(
    new THREE.CylinderGeometry(0.022, 0.022, 0.42, 6),
    mats.iron
  );
  bellowsLink.position.set(0.06, 1.38, 0.24);
  bellowsGroup.add(bellowsLink);

  group.add(bellowsGroup);

  // === 3. MASTER ANVIL & GLOWING HOT SWORD (X = 0.15, Z = 1.65) ===
  const anvilGroup = new THREE.Group();
  anvilGroup.position.set(0.15, slabY, 1.65);

  const stump = new THREE.Mesh(
    new THREE.CylinderGeometry(0.38, 0.42, 0.58, 10),
    mats.darkOak
  );
  stump.position.y = 0.29;
  stump.castShadow = true;
  stump.receiveShadow = true;
  anvilGroup.add(stump);

  for (const hy of [0.16, 0.44]) {
    const band = new THREE.Mesh(
      new THREE.TorusGeometry(0.395, 0.022, 6, 16),
      mats.darkIron
    );
    band.rotation.x = Math.PI / 2;
    band.position.y = hy;
    anvilGroup.add(band);
  }

  // Extruded classic blacksmith horn anvil profile
  const aShape = new THREE.Shape();
  aShape.moveTo(-0.32, 0);
  aShape.lineTo(0.32, 0);
  aShape.lineTo(0.24, 0.1);
  aShape.lineTo(0.14, 0.24);
  aShape.lineTo(0.38, 0.27);
  aShape.lineTo(0.38, 0.41);
  aShape.lineTo(-0.24, 0.41);
  aShape.lineTo(-0.48, 0.34); // tapered horn tip
  aShape.lineTo(-0.48, 0.3);
  aShape.lineTo(-0.2, 0.24);
  aShape.lineTo(-0.24, 0.1);
  aShape.closePath();

  const anvilGeo = new THREE.ExtrudeGeometry(aShape, {
    depth: 0.28,
    bevelEnabled: true,
    bevelThickness: 0.02,
    bevelSize: 0.015,
    bevelSegments: 2,
  });
  anvilGeo.translate(0, 0, -0.14);
  const anvilMesh = new THREE.Mesh(anvilGeo, mats.iron);
  anvilMesh.position.y = 0.58;
  anvilMesh.castShadow = true;
  anvilMesh.receiveShadow = true;
  anvilGroup.add(anvilMesh);

  // Glowing forged sword blank sitting flush on anvil face!
  const hotSwordMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.56, 0.032, 0.095),
    mats.hotBlade
  );
  hotSwordMesh.position.set(0.05, 1.015, 0);
  anvilGroup.add(hotSwordMesh);

  group.add(anvilGroup);
  clickableTargets.push({ obj: anvilGroup, preset: 'anvil' });

  // === 4. QUENCHING WATER TROUGH (X = -1.6, Z = 2.55) ===
  const troughGroup = new THREE.Group();
  troughGroup.position.set(-1.6, slabY, 2.55);

  const tubOuter = new THREE.Mesh(
    new THREE.CylinderGeometry(0.46, 0.4, 0.64, 12),
    mats.plank
  );
  tubOuter.position.y = 0.32;
  tubOuter.castShadow = true;
  tubOuter.receiveShadow = true;
  troughGroup.add(tubOuter);

  for (const hy of [0.16, 0.48]) {
    const hoop = new THREE.Mesh(
      new THREE.TorusGeometry(0.435, 0.024, 6, 18),
      mats.darkIron
    );
    hoop.rotation.x = Math.PI / 2;
    hoop.position.y = hy;
    troughGroup.add(hoop);
  }
  const waterSurface = new THREE.Mesh(
    new THREE.CylinderGeometry(0.39, 0.39, 0.04, 16),
    mats.water
  );
  waterSurface.position.y = 0.6;
  troughGroup.add(waterSurface);
  group.add(troughGroup);

  // === 5. ROTATING GRINDSTONE STATION (X = 2.95, Z = 1.35) ===
  const grindGroup = new THREE.Group();
  grindGroup.position.set(2.95, slabY, 1.35);
  grindGroup.rotation.y = -0.35;

  // A-frame oak legs
  for (const side of [-0.26, 0.26]) {
    const legF = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.96, 0.1), mats.darkOak);
    legF.position.set(0.24, 0.45, side);
    legF.rotation.z = 0.22;
    legF.castShadow = true;
    const legB = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.96, 0.1), mats.darkOak);
    legB.position.set(-0.24, 0.45, side);
    legB.rotation.z = -0.22;
    legB.castShadow = true;
    grindGroup.add(legF, legB);
  }
  const frameTop = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.1, 0.66), mats.warmWood);
  frameTop.position.y = 0.88;
  grindGroup.add(frameTop);

  // Water drip box underneath wheel
  const dripBox = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.18, 0.3), mats.plank);
  dripBox.position.y = 0.56;
  grindGroup.add(dripBox);

  // Spinning sandstone wheel
  const grindWheel = new THREE.Group();
  grindWheel.position.set(0, 0.98, 0);
  const wheelDisk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.42, 0.42, 0.16, 20),
    mats.sandstone
  );
  wheelDisk.rotation.x = Math.PI / 2;
  wheelDisk.castShadow = true;
  grindWheel.add(wheelDisk);

  // spoke visual markers so rotation reads clearly!
  const hub = new THREE.Mesh(
    new THREE.CylinderGeometry(0.08, 0.08, 0.24, 8),
    mats.iron
  );
  hub.rotation.x = Math.PI / 2;
  grindWheel.add(hub);
  for (let i = 0; i < 4; i++) {
    const bolt = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 0.19), mats.darkIron);
    const a = (i / 4) * Math.PI * 2;
    bolt.position.set(Math.cos(a) * 0.24, Math.sin(a) * 0.24, 0);
    grindWheel.add(bolt);
  }
  grindGroup.add(grindWheel);

  // Foot treadle pedal bar
  const grindTreadle = new THREE.Group();
  grindTreadle.position.set(-0.28, 0.18, 0);
  const pedal = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.05, 0.22), mats.warmWood);
  pedal.position.set(0.36, 0, 0);
  pedal.castShadow = true;
  grindTreadle.add(pedal);
  grindGroup.add(grindTreadle);

  group.add(grindGroup);
  clickableTargets.push({ obj: grindGroup, preset: 'grindstone' });

  // === 6. SIDE WORKBENCH & FANTASY BLUEPRINT (X = -3.8, Z = 2.45) ===
  const bench = new THREE.Group();
  bench.position.set(-3.8, slabY, 2.45);
  const bTop = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.09, 0.72), mats.plank);
  bTop.position.y = 0.84;
  bTop.castShadow = true;
  bTop.receiveShadow = true;
  bench.add(bTop);
  for (const lx of [-0.7, 0.7]) {
    for (const lz of [-0.28, 0.28]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.82, 0.09), mats.darkOak);
      leg.position.set(lx, 0.41, lz);
      leg.castShadow = true;
      bench.add(leg);
    }
  }
  // Parchment blueprint scroll
  const scroll = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.015, 0.42), mats.blueprint);
  scroll.position.set(-0.32, 0.895, 0.02);
  scroll.rotation.y = 0.14;
  bench.add(scroll);

  // Stacked iron ingots
  for (let i = 0; i < 3; i++) {
    const ingot = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 0.075, 0.1),
      i === 2 ? mats.brass : mats.iron
    );
    ingot.position.set(0.42 + (i % 2) * 0.16 - 0.08, 0.92 + (i === 2 ? 0.075 : 0), -0.05);
    ingot.castShadow = true;
    bench.add(ingot);
  }
  // Small resting hammer on bench
  const restH = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.36, 6), mats.warmWood);
  restH.rotation.z = Math.PI / 2;
  restH.rotation.y = 0.45;
  restH.position.set(0.18, 0.91, 0.18);
  bench.add(restH);
  const restHead = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.07, 0.14), mats.iron);
  restHead.position.set(0.04, 0.92, 0.24);
  restHead.rotation.y = 0.45;
  bench.add(restHead);

  group.add(bench);

  // === 7. WEAPON & ARMOR DISPLAY RACK (X = 2.55, Z = -1.65) ===
  const rackGroup = new THREE.Group();
  rackGroup.position.set(2.55, 0, -1.65);

  const rackBase = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.14, 0.65), mats.darkOak);
  rackBase.position.y = 0.07;
  rackBase.castShadow = true;
  rackGroup.add(rackBase);
  for (const px of [-1.05, 1.05]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.72, 0.12), mats.darkOak);
    post.position.set(px, 0.92, -0.14);
    post.castShadow = true;
    rackGroup.add(post);
  }
  const railTop = new THREE.Mesh(new THREE.BoxGeometry(2.26, 0.12, 0.1), mats.warmWood);
  railTop.position.set(0, 1.56, -0.14);
  rackGroup.add(railTop);
  const railMid = new THREE.Mesh(new THREE.BoxGeometry(2.26, 0.1, 0.1), mats.warmWood);
  railMid.position.set(0, 0.85, -0.14);
  rackGroup.add(railMid);

  // Displayed swords & double-headed battle axe
  const s1 = createSword(mats, mats.polishedSteel, 1.08);
  s1.position.set(-0.62, 0.38, -0.02);
  s1.rotation.z = 0.08;
  rackGroup.add(s1);

  const s2 = createSword(mats, mats.polishedSteel, 0.96);
  s2.position.set(-0.18, 0.44, -0.02);
  s2.rotation.z = -0.05;
  rackGroup.add(s2);

  const axe = createBattleAxe(mats);
  axe.position.set(0.35, 0.12, 0.02);
  axe.rotation.z = 0.14;
  rackGroup.add(axe);

  // Round shields propped cleanly at front sides
  const sh1 = createShield(mats, 0xd0a24c);
  sh1.position.set(-0.82, 0.44, 0.24);
  sh1.rotation.x = -0.25;
  sh1.rotation.y = 0.22;
  rackGroup.add(sh1);

  const sh2 = createShield(mats, 0x3d3f44);
  sh2.position.set(0.84, 0.44, 0.22);
  sh2.rotation.x = -0.28;
  sh2.rotation.y = -0.28;
  rackGroup.add(sh2);

  group.add(rackGroup);
  clickableTargets.push({ obj: rackGroup, preset: 'weapons' });

  // === 8. ENCHANTED RUNIC GREATSWORD PEDESTAL (X = 4.65, Z = -0.35) ===
  const runePedestal = new THREE.Group();
  runePedestal.position.set(4.65, 0, -0.35);

  const pedStone = new THREE.Mesh(
    new THREE.CylinderGeometry(0.46, 0.56, 0.72, 8),
    mats.stoneDark
  );
  pedStone.position.y = 0.36;
  pedStone.castShadow = true;
  pedStone.receiveShadow = true;
  runePedestal.add(pedStone);

  const pedRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.42, 0.04, 6, 16),
    mats.brass
  );
  pedRing.rotation.x = Math.PI / 2;
  pedRing.position.y = 0.73;
  runePedestal.add(pedRing);

  const runeSwordGroup = new THREE.Group();
  runeSwordGroup.position.set(0, 1.38, 0);
  const rBlade = createSword(mats, mats.runeBlade, 1.25);
  rBlade.rotation.z = 0.12;
  rBlade.position.y = -0.22;
  runeSwordGroup.add(rBlade);
  runePedestal.add(runeSwordGroup);

  group.add(runePedestal);
  clickableTargets.push({ obj: runePedestal, preset: 'weapons' });

  // === 8B. ARCANE CERULEAN RUNE BRAZIER (beside pedestal for warm/cool fantasy contrast) ===
  const brazier = new THREE.Group();
  brazier.position.set(5.38, 0, -1.25);
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + 0.3;
    const leg = new THREE.Mesh(
      new THREE.CylinderGeometry(0.032, 0.044, 0.92, 6),
      mats.darkIron
    );
    leg.position.set(Math.cos(a) * 0.2, 0.44, Math.sin(a) * 0.2);
    leg.rotation.set(Math.sin(a) * 0.16, 0, -Math.cos(a) * 0.16);
    leg.castShadow = true;
    brazier.add(leg);
  }
  const bowl = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 0.18, 0.22, 8),
    mats.darkIron
  );
  bowl.position.y = 0.88;
  bowl.castShadow = true;
  brazier.add(bowl);
  const bowlRim = new THREE.Mesh(
    new THREE.TorusGeometry(0.32, 0.03, 6, 12),
    mats.brass
  );
  bowlRim.rotation.x = Math.PI / 2;
  bowlRim.position.y = 0.99;
  brazier.add(bowlRim);
  const arcaneMatOuter = new THREE.MeshBasicMaterial({
    color: 0x1ca3ec,
    transparent: true,
    opacity: 0.84,
  });
  const arcaneMatInner = new THREE.MeshBasicMaterial({
    color: 0x9cf0ff,
    transparent: true,
    opacity: 0.92,
  });
  [
    { x: 0, z: 0, h: 0.46, r: 0.16, inner: false },
    { x: 0.08, z: -0.05, h: 0.32, r: 0.11, inner: true },
    { x: -0.07, z: 0.06, h: 0.3, r: 0.1, inner: true },
  ].forEach((bf, i) => {
    const fm = new THREE.Mesh(
      new THREE.ConeGeometry(bf.r, bf.h, 6),
      bf.inner ? arcaneMatInner : arcaneMatOuter
    );
    fm.position.set(bf.x, 1.02 + bf.h * 0.38, bf.z);
    fm.userData.phase = i * 1.9;
    brazier.add(fm);
    brazierFlames.push(fm);
  });
  group.add(brazier);

  // === 8C. PERCHED ANIMATED RAVEN ON WEAPON RACK POST ===
  const ravenGroup = new THREE.Group();
  ravenGroup.position.set(3.6, 1.78, -1.79);
  ravenGroup.rotation.y = -0.35;
  const rBody = new THREE.Mesh(
    new THREE.ConeGeometry(0.085, 0.24, 6),
    mats.darkIron
  );
  rBody.rotation.x = 0.72;
  rBody.position.set(0, 0.09, -0.02);
  rBody.castShadow = true;
  ravenGroup.add(rBody);
  const rTail = new THREE.Mesh(
    new THREE.BoxGeometry(0.07, 0.02, 0.16),
    mats.darkIron
  );
  rTail.position.set(0, 0.05, -0.14);
  rTail.rotation.x = 0.38;
  ravenGroup.add(rTail);
  const ravenHead = new THREE.Group();
  ravenHead.position.set(0, 0.17, 0.06);
  const rHeadMesh = new THREE.Mesh(
    new THREE.SphereGeometry(0.058, 7, 6),
    mats.darkIron
  );
  ravenHead.add(rHeadMesh);
  const rBeak = new THREE.Mesh(
    new THREE.ConeGeometry(0.022, 0.085, 5),
    mats.brass
  );
  rBeak.rotation.x = Math.PI / 2;
  rBeak.position.set(0, -0.005, 0.075);
  ravenHead.add(rBeak);
  ravenGroup.add(ravenHead);
  group.add(ravenGroup);

  // === 9. STORAGE BARRELS, CRATES, FIREWOOD STACK & CHOPPING STUMP ===
  const barrel1 = createBarrel(mats);
  barrel1.position.set(-5.45, 0, 1.15);
  group.add(barrel1);

  const barrel2 = createBarrel(mats);
  barrel2.position.set(-5.7, 0, 2.02);
  barrel2.scale.setScalar(0.88);
  group.add(barrel2);

  const crystalCrate = createWoodCrate(mats, 0.85, 0.52, 0.65);
  crystalCrate.position.set(1.2, 0, -1.6);
  crystalCrate.rotation.y = 0.18;
  group.add(crystalCrate);
  // glowing raw azure ingots inside crate top
  for (let i = 0; i < 3; i++) {
    const crys = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.14),
      mats.runeCrystal
    );
    crys.position.set(1.0 + i * 0.2, 0.6, -1.6 + (i % 2) * 0.12);
    crys.rotation.set(i, i * 0.7, 0);
    group.add(crys);
  }

  // Coal sack pile beside forge
  for (let i = 0; i < 2; i++) {
    const sack = new THREE.Mesh(
      new THREE.SphereGeometry(0.28, 10, 8),
      mats.burlap
    );
    sack.scale.set(1, 1.25, 0.9);
    sack.position.set(-5.2 + i * 0.42, 0.32, 0.15 + i * 0.2);
    sack.castShadow = true;
    group.add(sack);
  }

  // Main Firewood Stack (Right-Front Yard — Worker 4 pickup point!)
  const logPile = new THREE.Group();
  logPile.position.set(5.45, 0, 2.85);
  logPile.rotation.y = -0.5;
  const logGeo = new THREE.CylinderGeometry(0.095, 0.105, 0.95, 7);
  logGeo.rotateZ(Math.PI / 2);
  const rows = [4, 3, 2];
  rows.forEach((count, rIdx) => {
    for (let i = 0; i < count; i++) {
      const log = new THREE.Mesh(logGeo, i % 2 === 0 ? mats.darkOak : mats.warmWood);
      log.position.set(0, 0.1 + rIdx * 0.16, (i - (count - 1) / 2) * 0.21);
      log.castShadow = true;
      logPile.add(log);
    }
  });
  group.add(logPile);

  // Chopping stump with wedged axe beside firewood
  const chopStump = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.34, 0.5, 9),
    mats.darkOak
  );
  chopStump.position.set(4.55, 0.25, 2.35);
  chopStump.castShadow = true;
  group.add(chopStump);
  const wedgedHandle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.025, 0.025, 0.65, 6),
    mats.warmWood
  );
  wedgedHandle.position.set(4.65, 0.72, 2.35);
  wedgedHandle.rotation.z = -0.55;
  group.add(wedgedHandle);
  const wedgedBlade = new THREE.Mesh(
    new THREE.BoxGeometry(0.18, 0.16, 0.03),
    mats.iron
  );
  wedgedBlade.position.set(4.52, 0.53, 2.35);
  wedgedBlade.rotation.z = -0.55;
  group.add(wedgedBlade);

  // Forge-side delivery crate (Left-Front Yard — Worker 4 dropoff point!)
  const dropBin = createWoodCrate(mats, 0.92, 0.44, 0.68);
  dropBin.position.set(-4.85, 0, 3.65);
  group.add(dropBin);
  for (let i = 0; i < 3; i++) {
    const dl = new THREE.Mesh(logGeo, mats.warmWood);
    dl.scale.set(0.75, 0.8, 0.8);
    dl.position.set(-4.85, 0.48, 3.5 + i * 0.15);
    group.add(dl);
  }

  return {
    group,
    bellowsTopPlate,
    bellowsLeather,
    bellowsLever,
    bellowsLink,
    flameMeshes,
    brazierFlames,
    hotSwordMesh,
    runeSwordGroup,
    grindWheel,
    grindTreadle,
    ravenGroup,
    ravenHead,
    forgeFirePos: new THREE.Vector3(-3.8, slabY + 1.25, 0.2),
    anvilTopPos: new THREE.Vector3(0.15, slabY + 1.04, 1.65),
    grindContactPos: new THREE.Vector3(3.34, slabY + 1.12, 1.49),
    quenchPos: new THREE.Vector3(-1.6, slabY + 0.65, 2.55),
    runePos: new THREE.Vector3(4.65, 1.45, -0.35),
    brazierPos: new THREE.Vector3(5.38, 1.18, -1.25),
    clickableTargets,
  };
}
