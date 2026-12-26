import * as THREE from 'three';
import { MaterialLibrary } from './materials';

interface MageRig {
  root: THREE.Group;
  hips: THREE.Group;
  torso: THREE.Group;
  head: THREE.Group;
  armL: THREE.Group;
  forearmL: THREE.Group;
  armR: THREE.Group;
  forearmR: THREE.Group;
  handRAnchor: THREE.Group;
}

interface MageStyle {
  skin: THREE.Material;
  hair: THREE.Material;
  robe: THREE.Material;
  trim: THREE.Material;
  hat?: 'pointed' | 'cap' | 'hood';
  beard?: boolean;
}

function buildMageRig(mats: MaterialLibrary, style: MageStyle): MageRig {
  const root = new THREE.Group();

  const hips = new THREE.Group();
  hips.position.y = 0.78;
  root.add(hips);

  // Flowing wizard robe skirt reaching smoothly down to ground pivot
  const skirt = new THREE.Mesh(
    new THREE.CylinderGeometry(0.21, 0.34, 0.78, 8),
    style.robe
  );
  skirt.position.y = -0.39;
  skirt.castShadow = true;
  skirt.receiveShadow = true;
  hips.add(skirt);

  const hem = new THREE.Mesh(
    new THREE.TorusGeometry(0.325, 0.024, 6, 12),
    style.trim
  );
  hem.rotation.x = Math.PI / 2;
  hem.position.y = -0.74;
  hips.add(hem);

  const torso = new THREE.Group();
  torso.position.y = 0.04;
  hips.add(torso);

  const chest = new THREE.Mesh(
    new THREE.BoxGeometry(0.4, 0.54, 0.25),
    style.robe
  );
  chest.position.y = 0.28;
  chest.castShadow = true;
  torso.add(chest);

  const sash = new THREE.Mesh(
    new THREE.BoxGeometry(0.42, 0.08, 0.27),
    style.trim
  );
  sash.position.y = 0.06;
  torso.add(sash);

  const mantle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.22, 0.32, 0.14, 8),
    style.trim
  );
  mantle.position.y = 0.52;
  torso.add(mantle);

  // Head
  const head = new THREE.Group();
  head.position.set(0, 0.62, 0);
  torso.add(head);

  const skull = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.26, 0.26), style.skin);
  skull.position.y = 0.12;
  skull.castShadow = true;
  head.add(skull);

  for (const ex of [-0.055, 0.055]) {
    const eye = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.032, 0.02), mats.hairDark);
    eye.position.set(ex, 0.14, 0.135);
    head.add(eye);
  }

  if (style.beard) {
    const beard = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.28, 5), style.hair);
    beard.rotation.x = Math.PI;
    beard.position.set(0, -0.05, 0.11);
    head.add(beard);
  }

  if (style.hat === 'pointed') {
    const brim = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 0.34, 0.04, 10),
      style.robe
    );
    brim.position.y = 0.26;
    brim.castShadow = true;
    head.add(brim);

    const cone = new THREE.Mesh(
      new THREE.ConeGeometry(0.18, 0.58, 8),
      style.robe
    );
    cone.position.set(0, 0.54, -0.03);
    cone.rotation.x = -0.14;
    cone.castShadow = true;
    head.add(cone);

    const band = new THREE.Mesh(
      new THREE.TorusGeometry(0.175, 0.022, 6, 12),
      style.trim
    );
    band.rotation.x = Math.PI / 2;
    band.position.y = 0.29;
    head.add(band);
  } else if (style.hat === 'hood') {
    const hood = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.32, 0.3), style.robe);
    hood.position.set(0, 0.16, -0.04);
    head.add(hood);
  } else {
    const cap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.15, 0.16, 0.13, 8),
      style.robe
    );
    cap.position.y = 0.28;
    head.add(cap);
  }

  const makeArm = (sx: number) => {
    const arm = new THREE.Group();
    arm.position.set(sx * 0.26, 0.48, 0);

    const upper = new THREE.Mesh(
      new THREE.CylinderGeometry(0.068, 0.088, 0.3, 7),
      style.robe
    );
    upper.position.y = -0.14;
    upper.castShadow = true;
    arm.add(upper);

    const forearm = new THREE.Group();
    forearm.position.set(0, -0.28, 0);
    arm.add(forearm);

    const sleeve = new THREE.Mesh(
      new THREE.CylinderGeometry(0.065, 0.082, 0.26, 7),
      style.robe
    );
    sleeve.position.y = -0.12;
    forearm.add(sleeve);

    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.055, 6, 6), style.skin);
    hand.position.y = -0.28;
    forearm.add(hand);

    const handAnchor = new THREE.Group();
    handAnchor.position.set(0, -0.28, 0.03);
    forearm.add(handAnchor);

    return { arm, forearm, handAnchor };
  };

  const left = makeArm(-1);
  const right = makeArm(1);
  torso.add(left.arm, right.arm);

  return {
    root,
    hips,
    torso,
    head,
    armL: left.arm,
    forearmL: left.forearm,
    armR: right.arm,
    forearmR: right.forearm,
    handRAnchor: right.handAnchor,
  };
}

function createMageStaff(mats: MaterialLibrary, gemMat: THREE.Material): THREE.Group {
  const g = new THREE.Group();
  const rod = new THREE.Mesh(
    new THREE.CylinderGeometry(0.025, 0.03, 1.38, 6),
    mats.darkOak
  );
  rod.position.set(0, 0.32, 0.14);
  rod.rotation.x = Math.PI * 0.42;
  rod.castShadow = true;
  g.add(rod);

  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.02, 6, 12), mats.brass);
  ring.position.set(0, 0.48, 0.84);
  g.add(ring);

  const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.085), gemMat);
  gem.position.set(0, 0.48, 0.84);
  g.add(gem);
  return g;
}

export interface SpellCallbacks {
  onFireHit: (pos: THREE.Vector3) => void;
  onFrostHit: (pos: THREE.Vector3) => void;
}

export interface MagesController {
  group: THREE.Group;
  update: (
    dt: number,
    elapsed: number,
    refs: {
      dummyPivot: THREE.Group;
      prismTarget: THREE.Mesh;
      dummyHitPos: THREE.Vector3;
      prismHitPos: THREE.Vector3;
    }
  ) => { fireImpact: number; frostImpact: number };
  clickableTargets: Array<{ obj: THREE.Object3D; preset: 'alchemy' | 'arena' }>;
}

export function buildMages(
  mats: MaterialLibrary,
  callbacks: SpellCallbacks
): MagesController {
  const group = new THREE.Group();
  const clickableTargets: MagesController['clickableTargets'] = [];

  // === 1. ARCHMAGE ALKEMI (Stirring bubbling emerald potion cauldron) ===
  const alchemist = buildMageRig(mats, {
    skin: mats.skinWarm,
    hair: mats.hairSilver,
    robe: mats.robeEmerald,
    trim: mats.brass,
    hat: 'pointed',
    beard: true,
  });
  alchemist.root.position.set(15.1, 0.14, -0.68);
  alchemist.root.rotation.y = Math.PI; // faces -Z toward cauldron
  alchemist.root.scale.setScalar(1.03);

  const ladle = new THREE.Group();
  const lStick = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.024, 0.88, 6), mats.warmWood);
  lStick.position.set(0, -0.15, 0.25);
  lStick.rotation.x = Math.PI * 0.62;
  ladle.add(lStick);
  const lScoop = new THREE.Mesh(new THREE.SphereGeometry(0.075, 6, 6), mats.potionGreen);
  lScoop.position.set(0, -0.32, 0.62);
  ladle.add(lScoop);
  alchemist.handRAnchor.add(ladle);
  group.add(alchemist.root);
  clickableTargets.push({ obj: alchemist.root, preset: 'alchemy' });

  // === 2. MAGE PELAJAR (Studying hovering Grimoire & waving glowing wand) ===
  const scholar = buildMageRig(mats, {
    skin: mats.skinLight,
    hair: mats.hairBrown,
    robe: mats.robeIndigo,
    trim: mats.brass,
    hat: 'cap',
  });
  scholar.root.position.set(17.6, 0.14, -0.78);
  scholar.root.rotation.y = Math.PI; // faces -Z toward lectern
  const wand = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.02, 0.44, 6), mats.warmWood);
  wand.position.set(0, 0, 0.22);
  wand.rotation.x = Math.PI / 2;
  const wandTip = new THREE.Mesh(new THREE.OctahedronGeometry(0.045), mats.arcaneViolet);
  wandTip.position.set(0, 0, 0.45);
  wand.add(wandTip);
  scholar.handRAnchor.add(wand);
  group.add(scholar.root);
  clickableTargets.push({ obj: scholar.root, preset: 'alchemy' });

  // === 3. MAGE API (Training Arena Apprentice casting Fireballs at Dummy) ===
  const fireMage = buildMageRig(mats, {
    skin: mats.skinTan,
    hair: mats.hairDark,
    robe: mats.robeCrimson,
    trim: mats.brass,
    hat: 'hood',
  });
  fireMage.root.position.set(19.95, 0.12, 1.12);
  fireMage.root.rotation.y = Math.PI / 2; // faces +X toward training dummy
  fireMage.handRAnchor.add(createMageStaff(mats, mats.hotBlade));
  group.add(fireMage.root);
  clickableTargets.push({ obj: fireMage.root, preset: 'arena' });

  // === 4. MAGE ES (Training Arena Apprentice casting Arcane Frost Bolts at Prism) ===
  const frostMage = buildMageRig(mats, {
    skin: mats.skinLight,
    hair: mats.hairSilver,
    robe: mats.robeSapphire,
    trim: mats.brass,
    hat: 'pointed',
  });
  frostMage.root.position.set(20.15, 0.12, 2.62);
  frostMage.root.rotation.y = Math.PI / 2; // faces +X toward arcane prism target
  frostMage.handRAnchor.add(createMageStaff(mats, mats.runeCrystal));
  group.add(frostMage.root);
  clickableTargets.push({ obj: frostMage.root, preset: 'arena' });

  // Visible flying spell projectiles
  const fireBolt = new THREE.Mesh(
    new THREE.SphereGeometry(0.18, 10, 10),
    new THREE.MeshBasicMaterial({ color: 0xff8a24 })
  );
  const fireHalo = new THREE.Mesh(
    new THREE.SphereGeometry(0.28, 8, 8),
    new THREE.MeshBasicMaterial({ color: 0xff4500, transparent: true, opacity: 0.45 })
  );
  fireBolt.add(fireHalo);
  fireBolt.visible = false;
  group.add(fireBolt);

  const frostBolt = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.17),
    new THREE.MeshBasicMaterial({ color: 0x8ef2ff })
  );
  const frostHalo = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.27),
    new THREE.MeshBasicMaterial({ color: 0x35b8ff, transparent: true, opacity: 0.45 })
  );
  frostBolt.add(frostHalo);
  frostBolt.visible = false;
  group.add(frostBolt);

  let firePhase = 0;
  let frostPhase = 0.5;
  let fireFired = false;
  let frostFired = false;
  let dummyRecoil = 0;
  let prismFlash = 0;
  let fireImpact = 0;
  let frostImpact = 0;

  function update(
    dt: number,
    elapsed: number,
    refs: {
      dummyPivot: THREE.Group;
      prismTarget: THREE.Mesh;
      dummyHitPos: THREE.Vector3;
      prismHitPos: THREE.Vector3;
    }
  ): { fireImpact: number; frostImpact: number } {
    // 1. Alchemist stirring potion cauldron in smooth figure-circle
    const stir = elapsed * 2.5;
    alchemist.torso.rotation.x = 0.24 + Math.sin(stir) * 0.05;
    alchemist.torso.rotation.y = Math.cos(stir) * 0.14;
    alchemist.armR.rotation.x = -0.82 + Math.sin(stir) * 0.16;
    alchemist.armR.rotation.z = -0.1 + Math.cos(stir) * 0.18;
    alchemist.forearmR.rotation.x = -0.45;
    alchemist.armL.rotation.x = -0.35;
    alchemist.head.rotation.x = 0.22;

    // 2. Scholar reading hovering grimoire & casting study gestures
    const readWave = elapsed * 1.9;
    scholar.torso.rotation.x = 0.14 + Math.sin(readWave * 0.5) * 0.04;
    scholar.head.rotation.y = Math.sin(readWave * 0.7) * 0.16;
    scholar.armR.rotation.x = -1.02 + Math.sin(readWave) * 0.2;
    scholar.armR.rotation.z = Math.cos(readWave) * 0.18;
    scholar.forearmR.rotation.x = -0.42;
    scholar.armL.rotation.x = -0.62;
    scholar.forearmL.rotation.x = -0.48;

    // 3. Fire Mage training cycle (charge -> thrust -> fireball flies -> dummy recoils!)
    firePhase = (firePhase + dt * 0.48) % 1.0;
    if (firePhase < 0.35) {
      const t = firePhase / 0.35;
      fireMage.torso.rotation.x = -0.12 * t;
      fireMage.armR.rotation.x = -0.95 - t * 0.55;
      fireBolt.visible = false;
      fireFired = false;
    } else if (firePhase < 0.8) {
      const t = (firePhase - 0.35) / 0.45;
      fireMage.torso.rotation.x = 0.2 * (1 - t);
      fireMage.armR.rotation.x = -1.15;
      fireBolt.visible = true;
      fireBolt.position.set(
        THREE.MathUtils.lerp(20.85, refs.dummyHitPos.x, t),
        1.32 + Math.sin(t * Math.PI) * 0.38,
        1.12
      );
      fireBolt.rotation.y += dt * 8;
      fireBolt.scale.setScalar(0.85 + Math.sin(t * Math.PI) * 0.35);
    } else {
      if (!fireFired) {
        fireFired = true;
        dummyRecoil = 1.0;
        fireImpact = 1.0;
        callbacks.onFireHit(refs.dummyHitPos);
      }
      fireBolt.visible = false;
      fireMage.armR.rotation.x = -0.95;
      fireMage.torso.rotation.x = 0.0;
    }

    // 4. Frost Mage training cycle (alternating cleanly with Fire Mage!)
    frostPhase = (frostPhase + dt * 0.48) % 1.0;
    if (frostPhase < 0.35) {
      const t = frostPhase / 0.35;
      frostMage.torso.rotation.x = -0.1 * t;
      frostMage.armR.rotation.x = -0.92 - t * 0.5;
      frostBolt.visible = false;
      frostFired = false;
    } else if (frostPhase < 0.8) {
      const t = (frostPhase - 0.35) / 0.45;
      frostMage.torso.rotation.x = 0.18 * (1 - t);
      frostMage.armR.rotation.x = -1.12;
      frostBolt.visible = true;
      frostBolt.position.set(
        THREE.MathUtils.lerp(21.05, refs.prismHitPos.x, t),
        1.36 + Math.sin(t * Math.PI) * 0.28,
        2.62
      );
      frostBolt.rotation.x += dt * 10;
      frostBolt.rotation.z += dt * 7;
    } else {
      if (!frostFired) {
        frostFired = true;
        prismFlash = 1.0;
        frostImpact = 1.0;
        callbacks.onFrostHit(refs.prismHitPos);
      }
      frostBolt.visible = false;
      frostMage.armR.rotation.x = -0.9;
      frostMage.torso.rotation.x = 0.0;
    }

    // Recoil spring wobble on wooden practice dummy
    dummyRecoil = Math.max(0, dummyRecoil - dt * 1.4);
    refs.dummyPivot.rotation.z = -Math.sin(dummyRecoil * Math.PI * 5) * dummyRecoil * 0.38;

    // Spin & flash on arcane prism target
    prismFlash = Math.max(0, prismFlash - dt * 2.4);
    refs.prismTarget.rotation.y += dt * (1.2 + prismFlash * 6.0);
    refs.prismTarget.position.y = 1.38 + Math.sin(elapsed * 2.5) * 0.09;
    const pScale = 1 + prismFlash * 0.32;
    refs.prismTarget.scale.set(0.75 * pScale, 1.35 * pScale, 0.75 * pScale);

    fireImpact = Math.max(0, fireImpact - dt * 3.8);
    frostImpact = Math.max(0, frostImpact - dt * 3.8);

    return { fireImpact, frostImpact };
  }

  return { group, update, clickableTargets };
}
