import * as THREE from 'three';
import { MaterialLibrary } from './materials';

interface WorkerRig {
  root: THREE.Group;
  hips: THREE.Group;
  torso: THREE.Group;
  head: THREE.Group;
  armL: THREE.Group;
  forearmL: THREE.Group;
  armR: THREE.Group;
  forearmR: THREE.Group;
  legL: THREE.Group;
  legR: THREE.Group;
  handLAnchor: THREE.Group;
  handRAnchor: THREE.Group;
}

interface WorkerStyle {
  skin: THREE.Material;
  hair: THREE.Material;
  tunic: THREE.Material;
  apron?: boolean;
  beard?: boolean;
  cap?: boolean;
  hood?: boolean;
  broad?: boolean;
}

function buildWorkerRig(mats: MaterialLibrary, style: WorkerStyle): WorkerRig {
  const root = new THREE.Group();
  const widthScale = style.broad ? 1.18 : 1.0;

  const hips = new THREE.Group();
  hips.position.y = 0.78;
  root.add(hips);

  // Legs (pivoted at hip)
  const makeLeg = (sx: number): THREE.Group => {
    const leg = new THREE.Group();
    leg.position.set(sx * 0.13 * widthScale, 0, 0);

    const thigh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.085, 0.072, 0.38, 7),
      mats.leatherDark
    );
    thigh.position.y = -0.19;
    thigh.castShadow = true;
    leg.add(thigh);

    const boot = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, 0.36, 0.2),
      mats.leatherDark
    );
    boot.position.set(0, -0.56, 0.03);
    boot.castShadow = true;
    leg.add(boot);

    return leg;
  };
  const legL = makeLeg(-1);
  const legR = makeLeg(1);
  hips.add(legL, legR);

  // Torso (pivoted at waist)
  const torso = new THREE.Group();
  torso.position.y = 0.04;
  hips.add(torso);

  const chest = new THREE.Mesh(
    new THREE.BoxGeometry(0.42 * widthScale, 0.54, 0.26),
    style.tunic
  );
  chest.position.y = 0.28;
  chest.castShadow = true;
  chest.receiveShadow = true;
  torso.add(chest);

  const belt = new THREE.Mesh(
    new THREE.BoxGeometry(0.44 * widthScale, 0.08, 0.28),
    mats.leatherDark
  );
  belt.position.y = 0.06;
  torso.add(belt);
  const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.09, 0.05), mats.brass);
  buckle.position.set(0, 0.06, 0.14);
  torso.add(buckle);

  if (style.apron) {
    const apronTop = new THREE.Mesh(
      new THREE.BoxGeometry(0.32 * widthScale, 0.44, 0.04),
      mats.leather
    );
    apronTop.position.set(0, 0.25, 0.145);
    torso.add(apronTop);
    const apronSkirt = new THREE.Mesh(
      new THREE.BoxGeometry(0.36 * widthScale, 0.44, 0.04),
      mats.leather
    );
    apronSkirt.position.set(0, -0.18, 0.14);
    apronSkirt.rotation.x = 0.08;
    torso.add(apronSkirt);
  }

  // Head
  const head = new THREE.Group();
  head.position.set(0, 0.62, 0);
  torso.add(head);

  const skull = new THREE.Mesh(new THREE.BoxGeometry(0.27, 0.28, 0.27), style.skin);
  skull.position.y = 0.12;
  skull.castShadow = true;
  head.add(skull);

  // Subtle nose & dark eyes for expressive silhouette
  const nose = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.06, 0.05), style.skin);
  nose.position.set(0, 0.1, 0.15);
  head.add(nose);
  for (const ex of [-0.06, 0.06]) {
    const eye = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.035, 0.02), mats.hairDark);
    eye.position.set(ex, 0.15, 0.14);
    head.add(eye);
  }

  const hairCap = new THREE.Mesh(new THREE.BoxGeometry(0.29, 0.1, 0.29), style.hair);
  hairCap.position.set(0, 0.26, -0.01);
  head.add(hairCap);
  const hairBack = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.18, 0.08), style.hair);
  hairBack.position.set(0, 0.15, -0.13);
  head.add(hairBack);

  if (style.beard) {
    const beard = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.18, 0.12), style.hair);
    beard.position.set(0, -0.02, 0.1);
    beard.castShadow = true;
    head.add(beard);
  }
  if (style.cap) {
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.17, 0.12, 8), mats.tunicForest);
    cap.position.set(0, 0.3, -0.01);
    head.add(cap);
  }
  if (style.hood) {
    const bandana = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.08, 0.3), mats.tunicRust);
    bandana.position.set(0, 0.23, 0);
    head.add(bandana);
  }

  // Arms (pivoted at shoulders, with articulated elbows)
  const makeArm = (sx: number) => {
    const arm = new THREE.Group();
    arm.position.set(sx * (0.27 * widthScale), 0.49, 0);

    const upper = new THREE.Mesh(
      new THREE.CylinderGeometry(0.072, 0.064, 0.3, 7),
      style.tunic
    );
    upper.position.y = -0.14;
    upper.castShadow = true;
    arm.add(upper);

    const forearm = new THREE.Group();
    forearm.position.set(0, -0.28, 0);
    arm.add(forearm);

    const foreMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.062, 0.056, 0.28, 7),
      style.skin
    );
    foreMesh.position.y = -0.14;
    foreMesh.castShadow = true;
    forearm.add(foreMesh);

    const glove = new THREE.Mesh(
      new THREE.BoxGeometry(0.1, 0.1, 0.11),
      mats.leatherDark
    );
    glove.position.y = -0.3;
    forearm.add(glove);

    const handAnchor = new THREE.Group();
    handAnchor.position.set(0, -0.31, 0.03);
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
    legL,
    legR,
    handLAnchor: left.handAnchor,
    handRAnchor: right.handAnchor,
  };
}

export interface WorkersController {
  group: THREE.Group;
  update: (
    dt: number,
    elapsed: number,
    refs: {
      bellowsTopPlate: THREE.Object3D;
      bellowsLeather: THREE.Object3D;
      bellowsLever: THREE.Object3D;
      grindWheel: THREE.Object3D;
      grindTreadle: THREE.Object3D;
      hotSwordMesh: THREE.Mesh;
      hotBladeMat: THREE.MeshStandardMaterial;
    }
  ) => { firePower: number };
  clickableTargets: Array<{ obj: THREE.Object3D; preset: 'anvil' | 'forge' | 'grindstone' }>;
}

export interface WorkerCallbacks {
  onAnvilStrike: () => void;
  onBellowsPush: () => void;
}

export function buildWorkers(
  mats: MaterialLibrary,
  callbacks: WorkerCallbacks
): WorkersController {
  const group = new THREE.Group();
  const slabY = 0.14;
  const clickableTargets: WorkersController['clickableTargets'] = [];

  // === WORKER 1: MASTER PANDAI BESI (at Anvil) ===
  const master = buildWorkerRig(mats, {
    skin: mats.skinWarm,
    hair: mats.hairDark,
    tunic: mats.tunicCream,
    apron: true,
    beard: true,
    broad: true,
  });
  master.root.position.set(0.15, slabY, 0.85);
  master.root.rotation.y = 0.0; // faces +Z toward anvil at (0.15, 1.65)
  master.root.scale.setScalar(1.06);

  // Heavy blacksmith hammer in right hand (angled down so raise=0 strikes flush onto anvil)
  const hammer = new THREE.Group();
  hammer.rotation.x = 0.82;
  const hShaft = new THREE.Mesh(
    new THREE.CylinderGeometry(0.024, 0.028, 0.54, 6),
    mats.warmWood
  );
  hShaft.position.set(0, 0.0, 0.22);
  hShaft.rotation.x = Math.PI / 2;
  hShaft.castShadow = true;
  hammer.add(hShaft);
  const hHead = new THREE.Mesh(
    new THREE.BoxGeometry(0.11, 0.13, 0.22),
    mats.iron
  );
  hHead.position.set(0, 0.0, 0.46);
  hHead.castShadow = true;
  hammer.add(hHead);
  master.handRAnchor.add(hammer);

  // Iron tongs in left hand
  const tongs = new THREE.Mesh(
    new THREE.BoxGeometry(0.035, 0.03, 0.56),
    mats.darkIron
  );
  tongs.position.set(0, 0, 0.26);
  master.handLAnchor.add(tongs);

  group.add(master.root);
  clickableTargets.push({ obj: master.root, preset: 'anvil' });

  // === WORKER 2: MAGANG TUNGKU (Apprentice pumping the Bellows) ===
  const apprentice = buildWorkerRig(mats, {
    skin: mats.skinLight,
    hair: mats.hairAuburn,
    tunic: mats.tunicSlate,
    apron: true,
    hood: true,
  });
  apprentice.root.position.set(-1.02, slabY, 1.15);
  apprentice.root.rotation.y = Math.PI + 0.08; // faces -Z directly toward bellows lever knob
  apprentice.root.scale.setScalar(0.95);
  group.add(apprentice.root);
  clickableTargets.push({ obj: apprentice.root, preset: 'forge' });

  // === WORKER 3: PENGRAJIN ASAH (Blade Grinder at Grindstone) ===
  const grinder = buildWorkerRig(mats, {
    skin: mats.skinTan,
    hair: mats.hairBrown,
    tunic: mats.tunicForest,
    apron: true,
    cap: true,
  });
  grinder.root.position.set(3.78, slabY, 1.65);
  grinder.root.rotation.y = -Math.PI / 2 - 0.35; // aligned squarely to rotated grindstone wheel

  // Gleaming sword held flat against spinning wheel
  const polishSword = new THREE.Group();
  polishSword.rotation.x = 0.25;
  const psBlade = new THREE.Mesh(
    new THREE.BoxGeometry(0.075, 0.02, 0.68),
    mats.polishedSteel
  );
  psBlade.position.set(0, 0, 0.32);
  const psGuard = new THREE.Mesh(
    new THREE.BoxGeometry(0.24, 0.04, 0.045),
    mats.brass
  );
  psGuard.position.set(0, 0, 0.02);
  polishSword.add(psBlade, psGuard);
  grinder.handRAnchor.add(polishSword);

  group.add(grinder.root);
  clickableTargets.push({ obj: grinder.root, preset: 'grindstone' });

  // === WORKER 4: KURIR KAYU (Courtyard Helper carrying firewood logs) ===
  const courier = buildWorkerRig(mats, {
    skin: mats.skinLight,
    hair: mats.hairBrown,
    tunic: mats.tunicRust,
    broad: false,
  });
  courier.root.scale.setScalar(0.92);

  // Stack of carried firewood logs held between arms
  const carriedLogs = new THREE.Group();
  const logGeo = new THREE.CylinderGeometry(0.068, 0.072, 0.62, 7);
  logGeo.rotateZ(Math.PI / 2);
  const clPositions: Array<[number, number, number]> = [
    [0, 0.0, 0.0],
    [0, 0.0, 0.12],
    [0, 0.11, 0.06],
  ];
  clPositions.forEach(([lx, ly, lz], i) => {
    const l = new THREE.Mesh(logGeo, i === 1 ? mats.darkOak : mats.warmWood);
    l.position.set(lx, ly, lz);
    l.castShadow = true;
    carriedLogs.add(l);
  });
  carriedLogs.position.set(0, 0.34, 0.28);
  courier.torso.add(carriedLogs);
  group.add(courier.root);

  // Smooth closed cobblestone walking route (Y = 0.0)
  const routePoints = [
    new THREE.Vector3(5.0, 0, 3.65),
    new THREE.Vector3(3.4, 0, 4.95),
    new THREE.Vector3(0.7, 0, 5.32),
    new THREE.Vector3(-2.1, 0, 5.25),
    new THREE.Vector3(-4.1, 0, 4.65),
    new THREE.Vector3(-4.6, 0, 4.05),
  ];
  const walkCurve = new THREE.CatmullRomCurve3(routePoints, false, 'centripetal');

  // Internal animation state
  let anvilPhase = 0;
  let lastHammerDir = 1;
  let anvilFlash = 0;
  let bellowsPhase = 0;
  let bellowsPuffed = false;
  let courierProgress = 0.22;
  let courierDir = 1;
  let courierPause = 0;

  const tmpPos = new THREE.Vector3();
  const tmpTan = new THREE.Vector3();

  function update(
    dt: number,
    elapsed: number,
    refs: {
      bellowsTopPlate: THREE.Object3D;
      bellowsLeather: THREE.Object3D;
      bellowsLever: THREE.Object3D;
      grindWheel: THREE.Object3D;
      grindTreadle: THREE.Object3D;
      hotSwordMesh: THREE.Mesh;
      hotBladeMat: THREE.MeshStandardMaterial;
    }
  ): { firePower: number } {
    // ---- 1. MASTER BLACKSMITH HAMMERING CYCLE ----
    const strikeRate = 1.15; // cycles/sec
    anvilPhase += dt * strikeRate;
    const cycle = anvilPhase % 1.0;

    // Asymmetric power curve: slow raise (0..0.62), fast slam (0.62..0.78), slight bounce/hold (0.78..1.0)
    let raise: number;
    if (cycle < 0.62) {
      const t = cycle / 0.62;
      raise = t * t * (3 - 2 * t); // smooth wind-up
      lastHammerDir = -1;
    } else if (cycle < 0.78) {
      const t = (cycle - 0.62) / 0.16;
      raise = 1 - t * t; // snappy gravity strike!
    } else {
      if (lastHammerDir < 0) {
        lastHammerDir = 1;
        anvilFlash = 1.0;
        callbacks.onAnvilStrike();
      }
      const t = (cycle - 0.78) / 0.22;
      raise = Math.sin(t * Math.PI) * 0.14; // small recoil bounce
    }

    master.torso.rotation.x = 0.24 - raise * 0.36;
    master.torso.rotation.y = -0.06 + raise * 0.22;
    master.head.rotation.x = 0.16 - raise * 0.14;
    master.armR.rotation.x = -0.68 - raise * 1.65;
    master.armR.rotation.z = -0.14 - raise * 0.14;
    master.forearmR.rotation.x = -0.72 + raise * 0.36;

    // Left hand holds tongs steady over anvil, rotating blade slightly on every 4th strike
    const turnCycle = Math.sin(elapsed * 0.75) * 0.08;
    master.armL.rotation.x = -0.82;
    master.armL.rotation.z = 0.18;
    master.forearmL.rotation.x = -0.38;
    master.hips.position.y = 0.78 - (1 - raise) * 0.045;

    // Hot sword glow pulse & slight recoil on impact
    anvilFlash = Math.max(0, anvilFlash - dt * 3.8);
    refs.hotBladeMat.emissiveIntensity = 1.9 + anvilFlash * 2.3 + Math.sin(elapsed * 3.2) * 0.25;
    refs.hotSwordMesh.rotation.y = turnCycle;
    refs.hotSwordMesh.position.y = 1.015 - anvilFlash * 0.008;

    // ---- 2. APPRENTICE PUMPING BELLOWS ----
    bellowsPhase += dt * 0.72;
    const pumpWave = Math.sin(bellowsPhase * Math.PI * 2) * 0.5 + 0.5; // 0 = compressed, 1 = expanded
    if (pumpWave < 0.18 && !bellowsPuffed) {
      bellowsPuffed = true;
      callbacks.onBellowsPush();
    } else if (pumpWave > 0.65) {
      bellowsPuffed = false;
    }

    const leverAngle = (pumpWave - 0.5) * 0.58;
    refs.bellowsLever.rotation.z = leverAngle;
    refs.bellowsTopPlate.rotation.z = (pumpWave - 0.3) * 0.34;
    refs.bellowsLeather.scale.y = 0.62 + pumpWave * 0.68;

    // Apprentice body bends in sync with pumping lever
    apprentice.torso.rotation.x = 0.25 + (1 - pumpWave) * 0.22;
    apprentice.head.rotation.x = -0.15;
    apprentice.armL.rotation.x = -1.05 + pumpWave * 0.32;
    apprentice.armR.rotation.x = -1.08 + pumpWave * 0.34;
    apprentice.forearmL.rotation.x = -0.25;
    apprentice.forearmR.rotation.x = -0.25;
    apprentice.hips.position.y = 0.78 - (1 - pumpWave) * 0.05;

    // Firepower peaks right after bellows compresses!
    const firePower = 0.55 + (1 - pumpWave) * 0.55;

    // ---- 3. BLADE GRINDER AT SPINNING GRINDSTONE ----
    const wheelSpeed = 7.2;
    refs.grindWheel.rotation.z += dt * wheelSpeed;
    const treadleWave = Math.sin(elapsed * wheelSpeed);
    refs.grindTreadle.rotation.z = -0.08 + treadleWave * 0.16;

    grinder.torso.rotation.x = 0.3 + Math.sin(elapsed * 2.1) * 0.03;
    grinder.head.rotation.x = 0.14;
    grinder.armR.rotation.x = -0.92;
    grinder.armL.rotation.x = -0.88;
    grinder.forearmR.rotation.x = -0.45 + Math.sin(elapsed * 5.0) * 0.03;
    grinder.forearmL.rotation.x = -0.45;
    grinder.legR.rotation.x = -0.22 + treadleWave * 0.2;
    grinder.legL.rotation.x = 0.05;

    // ---- 4. COURTYARD COURIER CARRYING LOGS ----
    if (courierPause > 0) {
      courierPause -= dt;
      courier.legL.rotation.x *= 0.85;
      courier.legR.rotation.x *= 0.85;
      courier.hips.position.y = 0.78;
      courier.torso.rotation.x = 0.22; // slight bow while stacking/picking logs
    } else {
      courierProgress += dt * 0.1 * courierDir;
      if (courierProgress >= 1) {
        courierProgress = 1;
        courierDir = -1;
        courierPause = 1.6;
        carriedLogs.visible = false; // dropped logs at forge bin!
      } else if (courierProgress <= 0) {
        courierProgress = 0;
        courierDir = 1;
        courierPause = 1.6;
        carriedLogs.visible = true; // picked up fresh logs!
      }

      const walkCycle = elapsed * 5.4;
      courier.legL.rotation.x = Math.sin(walkCycle) * 0.48;
      courier.legR.rotation.x = -Math.sin(walkCycle) * 0.48;
      courier.hips.position.y = 0.78 + Math.abs(Math.sin(walkCycle)) * 0.055;
      courier.torso.rotation.x = carriedLogs.visible ? 0.12 : 0.04;
      courier.torso.rotation.z = Math.sin(walkCycle) * 0.05;

      if (carriedLogs.visible) {
        courier.armL.rotation.x = -0.95;
        courier.armR.rotation.x = -0.95;
        courier.forearmL.rotation.x = -0.65;
        courier.forearmR.rotation.x = -0.65;
      } else {
        courier.armL.rotation.x = -Math.sin(walkCycle) * 0.4;
        courier.armR.rotation.x = Math.sin(walkCycle) * 0.4;
        courier.forearmL.rotation.x = -0.15;
        courier.forearmR.rotation.x = -0.15;
      }
    }

    walkCurve.getPointAt(courierProgress, tmpPos);
    walkCurve.getTangentAt(courierProgress, tmpTan);
    courier.root.position.copy(tmpPos);
    courier.root.rotation.y = Math.atan2(tmpTan.x * courierDir, tmpTan.z * courierDir);

    return { firePower };
  }

  return { group, update, clickableTargets };
}
