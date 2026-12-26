import * as THREE from 'three';
import { MaterialLibrary } from './materials';

function createOakTree(mats: MaterialLibrary, seed: number, scale = 1): THREE.Group {
  const tree = new THREE.Group();
  const s = (n: number) => Math.sin(seed * 12.9898 + n * 78.233) * 0.5 + 0.5;

  // Root buttresses
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + s(i) * 0.6;
    const root = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.28, 1.0, 6),
      mats.darkOak
    );
    root.position.set(Math.cos(a) * 0.42, 0.25, Math.sin(a) * 0.42);
    root.rotation.set(Math.sin(a) * 0.45, 0, -Math.cos(a) * 0.45);
    root.castShadow = true;
    root.receiveShadow = true;
    tree.add(root);
  }

  // Curved multi-segment trunk
  const trunkCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0.16, 1.3, 0.08),
    new THREE.Vector3(-0.1, 2.5, -0.05),
    new THREE.Vector3(0.12, 3.6, 0.1),
  ]);
  const trunkGeo = new THREE.TubeGeometry(trunkCurve, 10, 0.34, 8, false);
  // taper trunk slightly
  const pos = trunkGeo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i);
    const t = THREE.MathUtils.clamp(y / 3.6, 0, 1);
    const taper = THREE.MathUtils.lerp(1.22, 0.58, t);
    const center = trunkCurve.getPoint(t);
    pos.setX(i, center.x + (pos.getX(i) - center.x) * taper);
    pos.setZ(i, center.z + (pos.getZ(i) - center.z) * taper);
  }
  trunkGeo.computeVertexNormals();
  const trunk = new THREE.Mesh(trunkGeo, mats.darkOak);
  trunk.castShadow = true;
  trunk.receiveShadow = true;
  tree.add(trunk);

  // Secondary boughs
  const boughDefs = [
    { start: [0.02, 2.1, 0.0], end: [1.35, 3.05, 0.55], r: 0.14 },
    { start: [-0.04, 2.4, -0.04], end: [-1.25, 3.25, 0.3], r: 0.13 },
    { start: [0.06, 2.7, 0.02], end: [0.4, 3.65, -1.05], r: 0.12 },
  ];
  boughDefs.forEach((b) => {
    const c = new THREE.LineCurve3(
      new THREE.Vector3(b.start[0], b.start[1], b.start[2]),
      new THREE.Vector3(b.end[0], b.end[1], b.end[2])
    );
    const mesh = new THREE.Mesh(
      new THREE.TubeGeometry(c, 5, b.r, 6, false),
      mats.darkOak
    );
    mesh.castShadow = true;
    tree.add(mesh);
  });

  // Layered multi-cluster canopy (faceted stylized icosahedrons with subtle rotation & shade contrast)
  const clusters = [
    { p: [0.1, 4.15, 0.1], r: 1.38, m: mats.foliageMid },
    { p: [1.3, 3.35, 0.55], r: 0.98, m: mats.foliageDark },
    { p: [-1.2, 3.45, 0.35], r: 1.05, m: mats.foliageDark },
    { p: [0.4, 3.85, -1.0], r: 0.96, m: mats.foliageDark },
    { p: [0.65, 4.7, 0.35], r: 0.85, m: mats.foliageLight },
    { p: [-0.55, 4.45, 0.55], r: 0.78, m: mats.foliageLight },
    { p: [-0.35, 4.55, -0.45], r: 0.82, m: mats.foliageMid },
    { p: [0.05, 5.1, -0.05], r: 0.68, m: mats.foliageLight },
  ];
  clusters.forEach((cl, idx) => {
    const geo = new THREE.IcosahedronGeometry(cl.r, 1);
    const mesh = new THREE.Mesh(geo, cl.m);
    mesh.position.set(cl.p[0], cl.p[1], cl.p[2]);
    mesh.scale.set(1.08 + s(idx) * 0.15, 0.82 + s(idx + 3) * 0.12, 1.05);
    mesh.rotation.set(s(idx + 1), s(idx + 2) * 3, s(idx + 4));
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    tree.add(mesh);
  });

  tree.scale.setScalar(scale);
  return tree;
}

function createPineTree(mats: MaterialLibrary, scale = 1): THREE.Group {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.28, 1.7, 7),
    mats.darkOak
  );
  trunk.position.y = 0.85;
  trunk.castShadow = true;
  trunk.receiveShadow = true;
  g.add(trunk);

  const tiers = [
    { y: 1.55, r: 1.45, h: 1.65, m: mats.foliageDark },
    { y: 2.65, r: 1.18, h: 1.55, m: mats.foliageMid },
    { y: 3.65, r: 0.88, h: 1.4, m: mats.foliageMid },
    { y: 4.5, r: 0.56, h: 1.15, m: mats.foliageLight },
  ];
  tiers.forEach((t, i) => {
    const cone = new THREE.Mesh(new THREE.ConeGeometry(t.r, t.h, 7), t.m);
    cone.position.y = t.y;
    cone.rotation.y = i * 0.55;
    cone.castShadow = true;
    cone.receiveShadow = true;
    g.add(cone);
  });

  g.scale.setScalar(scale);
  return g;
}

function createBoulder(mats: MaterialLibrary, r: number, sx = 1.2, sy = 0.72, sz = 1.0): THREE.Mesh {
  const geo = new THREE.DodecahedronGeometry(r, 1);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const n = 0.88 + 0.2 * Math.sin(x * 3.1 + z * 2.7 + y * 1.9);
    pos.setXYZ(i, x * n * sx, Math.max(-r * 0.25, y * n * sy), z * n * sz);
  }
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, mats.stoneDark);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function createFenceSegment(mats: MaterialLibrary, length: number): THREE.Group {
  const f = new THREE.Group();
  const postGeo = new THREE.BoxGeometry(0.16, 1.05, 0.16);
  const railGeo = new THREE.BoxGeometry(length, 0.1, 0.08);

  const p1 = new THREE.Mesh(postGeo, mats.darkOak);
  p1.position.set(-length / 2, 0.525, 0);
  p1.castShadow = true;
  const p2 = new THREE.Mesh(postGeo, mats.darkOak);
  p2.position.set(length / 2, 0.525, 0);
  p2.castShadow = true;

  // peaked caps
  const capGeo = new THREE.ConeGeometry(0.125, 0.12, 4);
  for (const px of [-length / 2, length / 2]) {
    const cap = new THREE.Mesh(capGeo, mats.darkOak);
    cap.position.set(px, 1.1, 0);
    cap.rotation.y = Math.PI / 4;
    f.add(cap);
  }

  const r1 = new THREE.Mesh(railGeo, mats.warmWood);
  r1.position.set(0, 0.78, 0);
  r1.castShadow = true;
  const r2 = new THREE.Mesh(railGeo, mats.warmWood);
  r2.position.set(0, 0.36, 0);
  r2.castShadow = true;

  f.add(p1, p2, r1, r2);
  return f;
}

function createLanternPost(
  mats: MaterialLibrary,
  lanternGlassMeshes: THREE.Mesh[]
): THREE.Group {
  const g = new THREE.Group();

  const stoneBase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.38, 0.35, 6),
    mats.stoneDark
  );
  stoneBase.position.y = 0.175;
  stoneBase.castShadow = true;
  stoneBase.receiveShadow = true;
  g.add(stoneBase);

  const post = new THREE.Mesh(
    new THREE.BoxGeometry(0.18, 2.75, 0.18),
    mats.darkOak
  );
  post.position.y = 1.6;
  post.castShadow = true;
  g.add(post);

  const arm = new THREE.Mesh(
    new THREE.BoxGeometry(0.95, 0.13, 0.13),
    mats.darkOak
  );
  arm.position.set(0.36, 2.86, 0);
  arm.castShadow = true;
  g.add(arm);

  const brace = new THREE.Mesh(
    new THREE.BoxGeometry(0.62, 0.1, 0.1),
    mats.darkOak
  );
  brace.position.set(0.26, 2.62, 0);
  brace.rotation.z = Math.PI / 4;
  brace.castShadow = true;
  g.add(brace);

  const lanternGroup = new THREE.Group();
  lanternGroup.position.set(0.75, 2.52, 0);
  const chain = new THREE.Mesh(
    new THREE.CylinderGeometry(0.025, 0.025, 0.28, 6),
    mats.iron
  );
  chain.position.y = 0.14;
  lanternGroup.add(chain);

  const cap = new THREE.Mesh(
    new THREE.ConeGeometry(0.22, 0.18, 4),
    mats.darkIron
  );
  cap.position.y = 0.0;
  cap.rotation.y = Math.PI / 4;
  lanternGroup.add(cap);

  const glass = new THREE.Mesh(
    new THREE.CylinderGeometry(0.13, 0.11, 0.26, 6),
    mats.lanternGlass
  );
  glass.position.y = -0.18;
  lanternGlassMeshes.push(glass);
  lanternGroup.add(glass);

  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(0.15, 0.11, 0.07, 6),
    mats.darkIron
  );
  base.position.y = -0.34;
  lanternGroup.add(base);

  g.add(lanternGroup);
  return g;
}

export interface EnvironmentBuild {
  group: THREE.Group;
  swayTargets: THREE.Object3D[];
}

export function buildEnvironment(
  mats: MaterialLibrary,
  lanternGlassMeshes: THREE.Mesh[]
): EnvironmentBuild {
  const group = new THREE.Group();
  const swayTargets: THREE.Object3D[] = [];

  // Build organic rounded-octagon diorama island shape
  const shape = new THREE.Shape();
  const rx = 9.8;
  const rz = 8.4;
  const pts = 16;
  for (let i = 0; i < pts; i++) {
    const a = (i / pts) * Math.PI * 2;
    const wobble = 1.0 + 0.06 * Math.sin(a * 3 + 0.4) + 0.03 * Math.cos(a * 5);
    const x = Math.cos(a) * rx * wobble;
    const z = Math.sin(a) * rz * wobble;
    if (i === 0) shape.moveTo(x, z);
    else shape.lineTo(x, z);
  }
  shape.closePath();

  // Grassy turf top cap (slightly thicker lip)
  const grassGeo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.38,
    bevelEnabled: true,
    bevelThickness: 0.12,
    bevelSize: 0.14,
    bevelSegments: 2,
  });
  grassGeo.rotateX(Math.PI / 2);
  // adjust UV tiling nicely for planar top
  const gPos = grassGeo.attributes.position;
  const gUv = grassGeo.attributes.uv;
  for (let i = 0; i < gPos.count; i++) {
    gUv.setXY(i, (gPos.getX(i) + 10) / 20, (gPos.getZ(i) + 10) / 20);
  }
  grassGeo.computeVertexNormals();
  const grassTop = new THREE.Mesh(grassGeo, mats.grass);
  grassTop.position.y = -0.12; // top face sits cleanly at y = 0.0
  grassTop.receiveShadow = true;
  grassTop.castShadow = true;
  group.add(grassTop);

  // Stratified earth cutaway middle body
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
      const taper = 1 - Math.min(0.16, Math.abs(y) * 0.08);
      ePos.setX(i, ePos.getX(i) * taper);
      ePos.setZ(i, ePos.getZ(i) * taper);
    }
  }
  earthGeo.computeVertexNormals();
  const earthBody = new THREE.Mesh(earthGeo, mats.earth);
  earthBody.position.y = -0.35;
  earthBody.receiveShadow = true;
  earthBody.castShadow = true;
  group.add(earthBody);

  // Dark carved slate pedestal base ring underneath for museum-diorama presence
  const plinthGeo = new THREE.CylinderGeometry(8.55, 8.95, 0.55, 16);
  plinthGeo.scale(1.12, 1, 0.96);
  const plinth = new THREE.Mesh(plinthGeo, mats.plinthStone);
  plinth.position.y = -2.18;
  plinth.receiveShadow = true;
  group.add(plinth);

  const brassTrimGeo = new THREE.TorusGeometry(8.78, 0.075, 8, 32);
  brassTrimGeo.rotateX(Math.PI / 2);
  brassTrimGeo.scale(1.12, 1, 0.96);
  const brassTrim = new THREE.Mesh(brassTrimGeo, mats.brass);
  brassTrim.position.y = -1.94;
  group.add(brassTrim);

  // Raised cobblestone apron / workshop yard slab (y = 0 -> 0.14)
  const yardGeo = new THREE.BoxGeometry(9.6, 0.14, 4.9);
  const yard = new THREE.Mesh(yardGeo, mats.cobble);
  yard.position.set(-0.6, 0.07, 1.55);
  yard.receiveShadow = true;
  yard.castShadow = true;
  group.add(yard);

  // Beveled stone curb border stones along front edge of workshop slab
  for (let x = -5.1; x <= 4.0; x += 0.9) {
    const curb = new THREE.Mesh(
      new THREE.BoxGeometry(0.84, 0.16, 0.24),
      mats.stone
    );
    curb.position.set(x, 0.08, 4.02);
    curb.castShadow = true;
    curb.receiveShadow = true;
    group.add(curb);
  }

  // Curved stepping stone courtyard path across front yard (Worker 4 route!)
  const pathPoints = [
    [-4.8, 3.8],
    [-4.2, 4.65],
    [-3.1, 5.1],
    [-1.8, 5.3],
    [-0.5, 5.35],
    [0.8, 5.3],
    [2.1, 5.18],
    [3.4, 4.95],
    [4.6, 4.55],
    [5.4, 3.9],
    // branch toward front-center edge
    [-0.2, 6.35],
    [0.2, 7.2],
  ];
  pathPoints.forEach(([px, pz], idx) => {
    const stone = new THREE.Mesh(
      new THREE.CylinderGeometry(0.56 + (idx % 3) * 0.08, 0.62 + (idx % 3) * 0.08, 0.09, 7),
      idx % 2 === 0 ? mats.stone : mats.stoneDark
    );
    stone.position.set(px, 0.04, pz);
    stone.scale.set(1.15, 1, 0.85);
    stone.rotation.y = idx * 0.9;
    stone.receiveShadow = true;
    group.add(stone);
  });

  // Natural mossy courtyard & perimeter boulders
  const rockDefs: Array<[number, number, number, number, number, number]> = [
    [-7.3, 0.22, -0.5, 0.95, 1.15, 0.72],
    [-6.6, 0.15, 4.4, 0.65, 1.2, 0.65],
    [7.4, 0.25, 0.6, 0.85, 1.25, 0.75],
    [6.6, 0.14, 4.7, 0.62, 1.1, 0.62],
    [5.0, 0.2, -5.6, 0.9, 1.3, 0.7],
    [-3.4, 0.18, -6.2, 0.72, 1.2, 0.65],
    [-8.1, 0.14, -4.4, 0.55, 1.1, 0.68],
  ];
  rockDefs.forEach(([x, y, z, r, sx, sy]) => {
    const b = createBoulder(mats, r, sx, sy, 1.0);
    b.position.set(x, y, z);
    b.rotation.y = x * 0.7;
    group.add(b);
  });

  // Fantasy azure crystal cluster tucked beside right boulder
  const crystalGroup = new THREE.Group();
  crystalGroup.position.set(6.9, 0.02, 1.35);
  const shards = [
    { h: 0.95, r: 0.16, rx: 0.18, rz: -0.22, x: 0, z: 0 },
    { h: 0.68, r: 0.13, rx: -0.25, rz: 0.3, x: 0.22, z: 0.14 },
    { h: 0.52, r: 0.1, rx: 0.3, rz: 0.18, x: -0.18, z: 0.18 },
    { h: 0.42, r: 0.09, rx: -0.18, rz: -0.32, x: 0.12, z: -0.2 },
  ];
  shards.forEach((s) => {
    const m = new THREE.Mesh(
      new THREE.CylinderGeometry(0.01, s.r, s.h, 6),
      mats.runeCrystal
    );
    m.position.set(s.x, s.h * 0.42, s.z);
    m.rotation.set(s.rx, 0.4, s.rz);
    crystalGroup.add(m);
  });
  group.add(crystalGroup);

  // Stylized multi-part trees framing the diorama
  const oak1 = createOakTree(mats, 1.4, 1.08);
  oak1.position.set(-7.1, 0, -2.8);
  oak1.rotation.y = 0.5;
  group.add(oak1);
  swayTargets.push(oak1);

  const pine1 = createPineTree(mats, 1.12);
  pine1.position.set(6.4, 0, -4.1);
  group.add(pine1);
  swayTargets.push(pine1);

  const pine2 = createPineTree(mats, 0.85);
  pine2.position.set(7.6, 0, -2.1);
  group.add(pine2);
  swayTargets.push(pine2);

  const pine3 = createPineTree(mats, 0.78);
  pine3.position.set(-5.2, 0, -5.8);
  group.add(pine3);
  swayTargets.push(pine3);

  // Shrubs / moss bushes tucked around foundations and fences
  const bushPositions: Array<[number, number, number]> = [
    [-6.1, 0.32, 0.6],
    [-6.5, 0.28, -5.1],
    [4.4, 0.3, -4.8],
    [5.8, 0.26, -0.5],
    [-3.1, 0.25, 6.2],
    [3.8, 0.25, 6.1],
    [-5.8, 0.26, 4.9],
  ];
  bushPositions.forEach(([x, y, z], i) => {
    const bush = new THREE.Group();
    const c1 = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.42, 1),
      i % 2 === 0 ? mats.foliageMid : mats.foliageDark
    );
    c1.scale.set(1.2, 0.82, 1.1);
    c1.castShadow = true;
    const c2 = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.3, 1),
      mats.foliageLight
    );
    c2.position.set(0.28, 0.08, 0.14);
    c2.castShadow = true;
    bush.add(c1, c2);
    bush.position.set(x, y, z);
    group.add(bush);
  });

  // Charming wooden perimeter fences
  const fence1 = createFenceSegment(mats, 3.0);
  fence1.position.set(-6.9, 0, 2.2);
  fence1.rotation.y = Math.PI / 2 - 0.15;
  group.add(fence1);

  const fence2 = createFenceSegment(mats, 2.8);
  fence2.position.set(1.8, 0, -6.1);
  fence2.rotation.y = -0.1;
  group.add(fence2);

  const fence3 = createFenceSegment(mats, 2.6);
  fence3.position.set(-1.3, 0, -6.3);
  fence3.rotation.y = 0.08;
  group.add(fence3);

  const fence4 = createFenceSegment(mats, 2.4);
  fence4.position.set(7.1, 0, 2.9);
  fence4.rotation.y = Math.PI / 2 + 0.45;
  group.add(fence4);

  // Subtle glowing grass tufts / flowers using InstancedMesh
  const tuftGeo = new THREE.ConeGeometry(0.06, 0.24, 4);
  tuftGeo.translate(0, 0.12, 0);
  const tuftCount = 72;
  const tufts = new THREE.InstancedMesh(tuftGeo, mats.foliageLight, tuftCount);
  const dummy = new THREE.Object3D();
  const color = new THREE.Color();
  let placed = 0;
  for (let i = 0; i < 160 && placed < tuftCount; i++) {
    const a = (i * 2.39996) % (Math.PI * 2);
    const rad = 5.4 + ((i * 7) % 10) * 0.36;
    const tx = Math.cos(a) * rad * 1.05;
    const tz = Math.sin(a) * rad * 0.88;
    // skip cobblestone slab & building zone
    if (tx > -5.7 && tx < 4.5 && tz > -5.3 && tz < 4.2) continue;
    if (tz > 4.4 && tz < 5.9 && Math.abs(tx) < 5.2) continue;
    dummy.position.set(tx, 0, tz);
    const sc = 0.8 + (i % 5) * 0.15;
    dummy.scale.set(sc, sc * 1.1, sc);
    dummy.rotation.y = i * 1.1;
    dummy.updateMatrix();
    tufts.setMatrixAt(placed, dummy.matrix);
    color.setHex(i % 9 === 0 ? 0xd9a84c : i % 3 === 0 ? 0x6f9642 : 0x4c7031);
    tufts.setColorAt(placed, color);
    placed++;
  }
  tufts.count = placed;
  tufts.instanceMatrix.needsUpdate = true;
  if (tufts.instanceColor) tufts.instanceColor.needsUpdate = true;
  tufts.computeBoundingSphere();
  group.add(tufts);

  // Welcoming courtyard wrought-iron lantern post
  const lanternPost = createLanternPost(mats, lanternGlassMeshes);
  lanternPost.position.set(-2.3, 0, 6.2);
  lanternPost.rotation.y = 0.35;
  group.add(lanternPost);

  // Second lantern post on right entrance side
  const lanternPost2 = createLanternPost(mats, lanternGlassMeshes);
  lanternPost2.position.set(5.1, 0, 5.1);
  lanternPost2.rotation.y = -2.4;
  group.add(lanternPost2);

  // Small cluster of tiny glowing blue fantasy mushrooms near the big oak
  const shroomPositions: Array<[number, number, number]> = [
    [-6.0, 0, -1.7],
    [-6.25, 0, -1.55],
    [-5.85, 0, -1.5],
  ];
  shroomPositions.forEach(([sx, sy, sz], i) => {
    const h = 0.16 + i * 0.04;
    const stem = new THREE.Mesh(
      new THREE.CylinderGeometry(0.03, 0.04, h, 5),
      mats.tunicCream
    );
    stem.position.set(sx, sy + h / 2, sz);
    const cap = new THREE.Mesh(
      new THREE.ConeGeometry(0.09 + i * 0.015, 0.08, 6),
      mats.runeCrystal
    );
    cap.position.set(sx, sy + h + 0.02, sz);
    group.add(stem, cap);
  });

  return { group, swayTargets };
}
