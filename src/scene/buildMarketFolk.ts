import * as THREE from 'three';
import { MaterialLibrary } from './materials';

interface VillagerRig {
  root: THREE.Group;
  hips: THREE.Group;
  torso: THREE.Group;
  head: THREE.Group;
  legL: THREE.Group;
  legR: THREE.Group;
  armL: THREE.Group;
  armR: THREE.Group;
  handRAnchor: THREE.Group;
}

interface VillagerStyle {
  skin: THREE.Material;
  hair: THREE.Material;
  tunic: THREE.Material;
  apron?: THREE.Material;
  hat?: 'baker' | 'straw' | 'hood' | 'none';
}

function buildVillagerRig(mats: MaterialLibrary, style: VillagerStyle): VillagerRig {
  const root = new THREE.Group();

  const hips = new THREE.Group();
  hips.position.y = 0.76;
  root.add(hips);

  const makeLeg = (sx: number): THREE.Group => {
    const leg = new THREE.Group();
    leg.position.set(sx, 0, 0);
    const pant = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.068, 0.64, 6),
      mats.leatherDark
    );
    pant.position.y = -0.32;
    pant.castShadow = true;
    leg.add(pant);

    const boot = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.24), mats.leather);
    boot.position.set(0, -0.68, 0.04);
    boot.castShadow = true;
    leg.add(boot);
    return leg;
  };
  const legL = makeLeg(-0.1);
  const legR = makeLeg(0.1);
  hips.add(legL, legR);

  const torso = new THREE.Group();
  torso.position.y = 0.04;
  hips.add(torso);

  const chest = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.52, 0.24), style.tunic);
  chest.position.y = 0.27;
  chest.castShadow = true;
  torso.add(chest);

  if (style.apron) {
    const apron = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 0.54, 0.05),
      style.apron
    );
    apron.position.set(0, 0.16, 0.13);
    torso.add(apron);
  }

  const belt = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.07, 0.26), mats.leatherDark);
  belt.position.y = 0.06;
  torso.add(belt);

  const head = new THREE.Group();
  head.position.set(0, 0.62, 0);
  torso.add(head);

  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.165, 10, 10), style.skin);
  skull.position.y = 0.12;
  skull.castShadow = true;
  head.add(skull);

  const hair = new THREE.Mesh(
    new THREE.SphereGeometry(0.172, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.55),
    style.hair
  );
  hair.position.set(0, 0.13, -0.02);
  head.add(hair);

  if (style.hat === 'baker') {
    const cap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.17, 0.15, 0.22, 10),
      mats.tunicCream
    );
    cap.position.y = 0.3;
    head.add(cap);
  } else if (style.hat === 'straw') {
    const brim = new THREE.Mesh(
      new THREE.CylinderGeometry(0.34, 0.34, 0.03, 12),
      mats.straw
    );
    brim.position.y = 0.24;
    const crown = new THREE.Mesh(
      new THREE.CylinderGeometry(0.16, 0.18, 0.14, 10),
      mats.straw
    );
    crown.position.y = 0.32;
    head.add(brim, crown);
  } else if (style.hat === 'hood') {
    const hood = new THREE.Mesh(
      new THREE.ConeGeometry(0.21, 0.28, 7),
      style.tunic
    );
    hood.position.set(0, 0.26, -0.05);
    hood.rotation.x = -0.35;
    head.add(hood);
  }

  const makeArm = (sx: number): { arm: THREE.Group; handAnchor: THREE.Group } => {
    const arm = new THREE.Group();
    arm.position.set(sx, 0.48, 0);
    const limb = new THREE.Mesh(
      new THREE.CylinderGeometry(0.068, 0.056, 0.48, 6),
      style.tunic
    );
    limb.position.y = -0.22;
    limb.castShadow = true;
    arm.add(limb);

    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.06, 7, 7), style.skin);
    hand.position.y = -0.46;
    arm.add(hand);

    const handAnchor = new THREE.Group();
    handAnchor.position.set(0, -0.46, 0);
    arm.add(handAnchor);
    return { arm, handAnchor };
  };

  const left = makeArm(-0.26);
  const right = makeArm(0.26);
  torso.add(left.arm, right.arm);

  return {
    root,
    hips,
    torso,
    head,
    legL,
    legR,
    armL: left.arm,
    armR: right.arm,
    handRAnchor: right.handAnchor,
  };
}

export interface MarketFolkController {
  group: THREE.Group;
  update: (dt: number, elapsed: number) => void;
  clickableTargets: Array<{ obj: THREE.Object3D; preset: 'market' | 'stalls' }>;
}

export function buildMarketFolk(mats: MaterialLibrary): MarketFolkController {
  const group = new THREE.Group();
  const clickableTargets: MarketFolkController['clickableTargets'] = [];

  // 1. Greengrocer (Produce Stall)
  const grocer = buildVillagerRig(mats, {
    skin: mats.skinWarm,
    hair: mats.hairBrown,
    tunic: mats.tunicForest,
    apron: mats.tunicCream,
    hat: 'straw',
  });
  grocer.root.position.set(-23.45, 0.12, -4.11);
  grocer.root.rotation.y = 0.55;
  group.add(grocer.root);
  clickableTargets.push({ obj: grocer.root, preset: 'stalls' });

  // 2. Baker (Bakery Stall) holding a warm loaf
  const baker = buildVillagerRig(mats, {
    skin: mats.skinLight,
    hair: mats.hairAuburn,
    tunic: mats.tunicCream,
    apron: mats.burlap,
    hat: 'baker',
  });
  baker.root.position.set(-19.42, 0.12, -5.08);
  baker.root.rotation.y = 0.04;
  const heldLoaf = new THREE.Mesh(
    new THREE.SphereGeometry(0.11, 7, 6),
    mats.breadCrust
  );
  heldLoaf.scale.set(1.25, 0.65, 0.8);
  heldLoaf.position.set(0, -0.02, 0.08);
  baker.handRAnchor.add(heldLoaf);
  group.add(baker.root);
  clickableTargets.push({ obj: baker.root, preset: 'stalls' });

  // 3. Textile Merchant (Cloth Stall)
  const weaver = buildVillagerRig(mats, {
    skin: mats.skinTan,
    hair: mats.hairDark,
    tunic: mats.clothTeal,
    apron: mats.clothGold,
    hat: 'none',
  });
  weaver.root.position.set(-15.64, 0.12, -3.8);
  weaver.root.rotation.y = -0.58;
  group.add(weaver.root);
  clickableTargets.push({ obj: weaver.root, preset: 'stalls' });

  // 4. Spice & Curios Vendor
  const spiceVendor = buildVillagerRig(mats, {
    skin: mats.skinWarm,
    hair: mats.hairSilver,
    tunic: mats.clothPlum,
    apron: mats.burlap,
    hat: 'hood',
  });
  spiceVendor.root.position.set(-24.37, 0.12, 1.18);
  spiceVendor.root.rotation.y = 1.32;
  group.add(spiceVendor.root);
  clickableTargets.push({ obj: spiceVendor.root, preset: 'stalls' });

  // 5. Strolling Shopper A (walks clockwise around fountain carrying woven basket)
  const shopperA = buildVillagerRig(mats, {
    skin: mats.skinLight,
    hair: mats.hairBrown,
    tunic: mats.tunicRust,
    hat: 'straw',
  });
  const basket = new THREE.Mesh(
    new THREE.CylinderGeometry(0.14, 0.11, 0.16, 7),
    mats.straw
  );
  basket.position.set(0, -0.05, 0.04);
  shopperA.handRAnchor.add(basket);
  group.add(shopperA.root);
  clickableTargets.push({ obj: shopperA.root, preset: 'market' });

  // 6. Strolling Shopper B (walks counter-clockwise around fountain wearing cloak hood)
  const shopperB = buildVillagerRig(mats, {
    skin: mats.skinTan,
    hair: mats.hairDark,
    tunic: mats.tunicSlate,
    hat: 'hood',
  });
  group.add(shopperB.root);
  clickableTargets.push({ obj: shopperB.root, preset: 'market' });

  // 7. Bridge Courier (strolls between east plaza and west bridge entrance)
  const courier = buildVillagerRig(mats, {
    skin: mats.skinWarm,
    hair: mats.hairAuburn,
    tunic: mats.tunicForest,
    hat: 'none',
  });
  const satchel = new THREE.Mesh(
    new THREE.BoxGeometry(0.14, 0.2, 0.24),
    mats.leather
  );
  satchel.position.set(0.22, 0.04, 0);
  courier.torso.add(satchel);
  group.add(courier.root);
  clickableTargets.push({ obj: courier.root, preset: 'market' });

  function update(_dt: number, elapsed: number): void {
    // Merchants gesturing cheerfully behind counters
    grocer.armR.rotation.x = -0.85 + Math.sin(elapsed * 2.6) * 0.28;
    grocer.armL.rotation.x = -0.35 + Math.cos(elapsed * 1.9) * 0.16;
    grocer.head.rotation.y = Math.sin(elapsed * 1.2) * 0.32;
    grocer.torso.rotation.y = Math.sin(elapsed * 0.9) * 0.12;

    baker.armR.rotation.x = -0.78 + Math.sin(elapsed * 2.1 + 0.8) * 0.18;
    baker.armL.rotation.x = -0.65 + Math.cos(elapsed * 2.8) * 0.22;
    baker.head.rotation.y = Math.sin(elapsed * 1.1 + 1.0) * 0.28;
    baker.hips.position.y = 0.76 + Math.abs(Math.sin(elapsed * 3.1)) * 0.025;

    weaver.armR.rotation.x = -0.58 + Math.sin(elapsed * 2.4 + 1.4) * 0.26;
    weaver.armL.rotation.x = -0.52 - Math.sin(elapsed * 2.4 + 1.4) * 0.22;
    weaver.head.rotation.y = Math.sin(elapsed * 1.3 + 2.1) * 0.35;

    spiceVendor.armR.rotation.x = -0.72 + Math.sin(elapsed * 1.9 + 2.2) * 0.24;
    spiceVendor.head.rotation.y = Math.sin(elapsed * 1.0 + 0.5) * 0.3;

    // Shopper A orbiting fountain clockwise (elliptical path around -20.0, -0.6)
    const a1 = elapsed * 0.36;
    const x1 = -20.0 + Math.cos(a1) * 2.75;
    const z1 = -0.6 + Math.sin(a1) * 2.45;
    shopperA.root.position.set(x1, 0.12, z1);
    shopperA.root.rotation.y = Math.atan2(-Math.sin(a1) * 2.75, Math.cos(a1) * 2.45);
    const stepA = elapsed * 5.2;
    shopperA.legL.rotation.x = Math.sin(stepA) * 0.42;
    shopperA.legR.rotation.x = -Math.sin(stepA) * 0.42;
    shopperA.armL.rotation.x = -Math.sin(stepA) * 0.32;
    shopperA.armR.rotation.x = -0.42; // carries basket
    shopperA.hips.position.y = 0.76 + Math.abs(Math.sin(stepA)) * 0.035;

    // Shopper B orbiting fountain counter-clockwise
    const a2 = -elapsed * 0.28 + Math.PI * 0.9;
    const x2 = -20.0 + Math.cos(a2) * 2.3;
    const z2 = -0.6 + Math.sin(a2) * 2.05;
    shopperB.root.position.set(x2, 0.12, z2);
    shopperB.root.rotation.y = Math.atan2(Math.sin(a2) * 2.3, -Math.cos(a2) * 2.05);
    const stepB = elapsed * 4.4;
    shopperB.legL.rotation.x = Math.sin(stepB) * 0.38;
    shopperB.legR.rotation.x = -Math.sin(stepB) * 0.38;
    shopperB.armL.rotation.x = -Math.sin(stepB) * 0.3;
    shopperB.armR.rotation.x = Math.sin(stepB) * 0.3;
    shopperB.hips.position.y = 0.76 + Math.abs(Math.sin(stepB)) * 0.03;

    // Bridge courier pacing cleanly along cobblestone entrance (-16.8 <-> -13.1, Z = -0.6)
    const cPhase = elapsed * 0.48;
    const cSin = Math.sin(cPhase);
    const cx = -14.95 + cSin * 1.85;
    const dir = Math.cos(cPhase) >= 0 ? 1 : -1;
    courier.root.position.set(cx, 0.12, -0.6);
    courier.root.rotation.y = dir > 0 ? Math.PI / 2 : -Math.PI / 2;
    const stepC = elapsed * 5.0;
    courier.legL.rotation.x = Math.sin(stepC) * 0.4;
    courier.legR.rotation.x = -Math.sin(stepC) * 0.4;
    courier.armL.rotation.x = -Math.sin(stepC) * 0.32;
    courier.armR.rotation.x = Math.sin(stepC) * 0.32;
    courier.hips.position.y = 0.76 + Math.abs(Math.sin(stepC)) * 0.03;
  }

  return { group, update, clickableTargets };
}
