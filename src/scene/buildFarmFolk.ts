import * as THREE from 'three';
import { MaterialLibrary } from './materials';

function buildHero(mats: MaterialLibrary): {
  root: THREE.Group;
  hips: THREE.Group;
  torso: THREE.Group;
  head: THREE.Group;
  armL: THREE.Group;
  armR: THREE.Group;
  cape: THREE.Mesh;
} {
  const root = new THREE.Group();

  const hips = new THREE.Group();
  hips.position.y = 0.78;
  root.add(hips);

  for (const sx of [-0.11, 0.11]) {
    const pant = new THREE.Mesh(
      new THREE.CylinderGeometry(0.085, 0.072, 0.66, 6),
      mats.leatherDark
    );
    pant.position.set(sx, -0.33, 0);
    pant.castShadow = true;
    hips.add(pant);

    const boot = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.14, 0.25), mats.leather);
    boot.position.set(sx, -0.7, 0.04);
    boot.castShadow = true;
    hips.add(boot);
  }

  const torso = new THREE.Group();
  torso.position.y = 0.04;
  hips.add(torso);

  const tunic = new THREE.Mesh(
    new THREE.BoxGeometry(0.42, 0.56, 0.26),
    mats.cloakHero
  );
  tunic.position.y = 0.28;
  tunic.castShadow = true;
  torso.add(tunic);

  // Adventurer scarf & fluttering cape
  const scarf = new THREE.Mesh(
    new THREE.TorusGeometry(0.19, 0.055, 6, 12),
    mats.appleRed
  );
  scarf.rotation.x = Math.PI / 2;
  scarf.position.y = 0.55;
  torso.add(scarf);

  const cape = new THREE.Mesh(
    new THREE.BoxGeometry(0.38, 0.66, 0.04),
    mats.appleRed
  );
  cape.position.set(0, 0.22, -0.17);
  cape.rotation.x = 0.18;
  cape.castShadow = true;
  torso.add(cape);

  const belt = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.08, 0.28), mats.leather);
  belt.position.y = 0.06;
  torso.add(belt);
  const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 0.06), mats.brass);
  buckle.position.set(0, 0.06, 0.14);
  torso.add(buckle);

  // Head
  const head = new THREE.Group();
  head.position.set(0, 0.64, 0);
  torso.add(head);

  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.17, 10, 10), mats.skinWarm);
  skull.position.y = 0.12;
  skull.castShadow = true;
  head.add(skull);

  const hair = new THREE.Mesh(
    new THREE.SphereGeometry(0.185, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.58),
    mats.hairDark
  );
  hair.position.set(0, 0.13, -0.02);
  head.add(hair);

  // Arms
  const makeArm = (sx: number): THREE.Group => {
    const arm = new THREE.Group();
    arm.position.set(sx, 0.48, 0);
    const sleeve = new THREE.Mesh(
      new THREE.CylinderGeometry(0.072, 0.06, 0.5, 6),
      mats.tunicCream
    );
    sleeve.position.y = -0.22;
    sleeve.castShadow = true;
    arm.add(sleeve);

    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.062, 7, 7), mats.skinWarm);
    hand.position.y = -0.47;
    arm.add(hand);
    return arm;
  };
  const armL = makeArm(-0.28);
  const armR = makeArm(0.28);
  torso.add(armL, armR);

  // Wooden farming hoe held in right hand
  const hoe = new THREE.Group();
  const handle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.024, 0.024, 1.32, 6),
    mats.warmWood
  );
  handle.position.set(0, -0.1, 0.44);
  handle.rotation.x = Math.PI * 0.36;
  handle.castShadow = true;
  hoe.add(handle);
  const blade = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.06, 0.14), mats.iron);
  blade.position.set(0, -0.36, 0.96);
  blade.rotation.x = 0.25;
  hoe.add(blade);
  armR.add(hoe);

  return { root, hips, torso, head, armL, armR, cape };
}

function buildDog(mats: MaterialLibrary): { root: THREE.Group; tail: THREE.Mesh } {
  const root = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.22, 0.48), mats.warmWood);
  body.position.y = 0.28;
  body.castShadow = true;
  root.add(body);
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.2, 0.22), mats.warmWood);
  head.position.set(0, 0.42, 0.28);
  root.add(head);
  const snout = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.1, 0.12), mats.darkOak);
  snout.position.set(0, 0.38, 0.42);
  root.add(snout);
  for (const [lx, lz] of [
    [-0.08, 0.16],
    [0.08, 0.16],
    [-0.08, -0.16],
    [0.08, -0.16],
  ]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.22, 0.07), mats.warmWood);
    leg.position.set(lx, 0.11, lz);
    root.add(leg);
  }
  const tail = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.22, 0.05), mats.warmWood);
  tail.position.set(0, 0.42, -0.26);
  tail.rotation.x = -0.5;
  root.add(tail);
  return { root, tail };
}

function buildSheep(mats: MaterialLibrary): { root: THREE.Group; head: THREE.Group } {
  const root = new THREE.Group();
  const body = new THREE.Mesh(new THREE.IcosahedronGeometry(0.32, 1), mats.woolCream);
  body.scale.set(1.0, 0.85, 1.32);
  body.position.y = 0.42;
  body.castShadow = true;
  root.add(body);

  for (const [lx, lz] of [
    [-0.14, 0.18],
    [0.14, 0.18],
    [-0.14, -0.18],
    [0.14, -0.18],
  ]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.26, 0.08), mats.darkOak);
    leg.position.set(lx, 0.13, lz);
    root.add(leg);
  }

  const head = new THREE.Group();
  head.position.set(0, 0.5, 0.36);
  const face = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.2, 0.24), mats.darkOak);
  face.position.z = 0.08;
  const puff = new THREE.Mesh(new THREE.SphereGeometry(0.12, 7, 7), mats.woolCream);
  puff.position.set(0, 0.12, 0.02);
  head.add(face, puff);
  root.add(head);
  return { root, head };
}

function buildChicken(mats: MaterialLibrary): THREE.Group {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.12, 7, 7), mats.woolCream);
  body.scale.set(0.9, 0.85, 1.15);
  body.position.y = 0.16;
  const comb = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.06, 0.08), mats.appleRed);
  comb.position.set(0, 0.28, 0.08);
  const beak = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.07, 4), mats.sunflowerYellow);
  beak.rotation.x = Math.PI / 2;
  beak.position.set(0, 0.21, 0.16);
  g.add(body, comb, beak);
  return g;
}

export interface FarmFolkController {
  group: THREE.Group;
  update: (dt: number, elapsed: number) => void;
  clickableTargets: Array<{ obj: THREE.Object3D; preset: 'home' | 'farm' }>;
}

export function buildFarmFolk(mats: MaterialLibrary): FarmFolkController {
  const group = new THREE.Group();
  const clickableTargets: FarmFolkController['clickableTargets'] = [];

  // 1. Protagonist (Karakter Utama) tending the vegetable patch
  const hero = buildHero(mats);
  hero.root.position.set(4.15, 0.14, -15.3);
  hero.root.rotation.y = -Math.PI * 0.42; // facing pumpkin & cabbage rows
  group.add(hero.root);
  clickableTargets.push({ obj: hero.root, preset: 'farm' });

  // 2. Loyal Farm Dog trotting near the hero's cottage porch
  const dog = buildDog(mats);
  group.add(dog.root);
  clickableTargets.push({ obj: dog.root, preset: 'home' });

  // 3. Two fluffy grazing sheep in open grassy patches
  const sheep1 = buildSheep(mats);
  sheep1.root.position.set(-7.1, 0.08, -14.8);
  sheep1.root.rotation.y = 0.8;
  group.add(sheep1.root);

  const sheep2 = buildSheep(mats);
  sheep2.root.position.set(-0.9, 0.08, -22.8);
  sheep2.root.rotation.y = -0.5;
  group.add(sheep2.root);

  // 4. Three pecking chickens near the farmland fence
  const chickens: Array<{ obj: THREE.Group; phase: number; bx: number; bz: number }> = [];
  for (const [cx, cz, ph] of [
    [1.15, -15.3, 0.0],
    [0.75, -16.1, 1.9],
    [1.45, -16.8, 3.6],
  ]) {
    const c = buildChicken(mats);
    c.position.set(cx, 0.08, cz);
    c.rotation.y = ph;
    group.add(c);
    chickens.push({ obj: c, phase: ph, bx: cx, bz: cz });
  }

  function update(_dt: number, elapsed: number): void {
    // Hero rhythmic hoeing motion in the vegetable patch
    const hoeSwing = Math.sin(elapsed * 2.5);
    hero.torso.rotation.x = 0.24 + Math.max(0, hoeSwing) * 0.26;
    hero.armR.rotation.x = -0.78 - hoeSwing * 0.42;
    hero.armL.rotation.x = -0.58 - hoeSwing * 0.34;
    hero.head.rotation.x = -0.18 + Math.sin(elapsed * 1.1) * 0.1;
    hero.head.rotation.y = Math.sin(elapsed * 0.75) * 0.22;
    hero.cape.rotation.x = 0.22 + Math.sin(elapsed * 3.1) * 0.08;

    // Loyal dog circling cheerfully outside cottage porch
    const da = elapsed * 0.65;
    dog.root.position.set(-2.3 + Math.cos(da) * 1.25, 0.08, -16.6 + Math.sin(da) * 0.95);
    dog.root.rotation.y = Math.atan2(-Math.sin(da) * 1.25, Math.cos(da) * 0.95);
    dog.tail.rotation.z = Math.sin(elapsed * 12) * 0.38;

    // Grazing sheep gentle head dips
    sheep1.head.rotation.x = 0.32 + Math.sin(elapsed * 1.6) * 0.22;
    sheep1.head.rotation.y = Math.sin(elapsed * 0.7) * 0.2;
    sheep2.head.rotation.x = 0.28 + Math.sin(elapsed * 1.3 + 1.5) * 0.24;

    // Bobbing pecking chickens
    chickens.forEach((c) => {
      const peck = Math.max(0, Math.sin(elapsed * 4.2 + c.phase));
      c.obj.rotation.x = peck * 0.42;
      c.obj.position.x = c.bx + Math.sin(elapsed * 0.45 + c.phase) * 0.18;
      c.obj.position.z = c.bz + Math.cos(elapsed * 0.38 + c.phase) * 0.14;
    });
  }

  return { group, update, clickableTargets };
}
