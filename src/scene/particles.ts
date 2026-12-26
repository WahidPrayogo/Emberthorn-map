import * as THREE from 'three';

interface SparkPool {
  points: THREE.Points;
  positions: Float32Array;
  colors: Float32Array;
  velocities: Float32Array;
  life: Float32Array;
  maxLife: Float32Array;
  startColor: THREE.Color;
  endColor: THREE.Color;
  count: number;
  cursor: number;
}

function createPool(
  count: number,
  texture: THREE.Texture,
  size: number,
  startHex: number,
  endHex: number,
  opacity: number,
  blending: THREE.Blending
): SparkPool {
  const geo = new THREE.BufferGeometry();
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const velocities = new Float32Array(count * 3);
  const life = new Float32Array(count);
  const maxLife = new Float32Array(count);

  const startColor = new THREE.Color(startHex);
  const endColor = new THREE.Color(endHex);

  for (let i = 0; i < count; i++) {
    positions[i * 3 + 1] = -999; // parked out of view
    colors[i * 3] = startColor.r;
    colors[i * 3 + 1] = startColor.g;
    colors[i * 3 + 2] = startColor.b;
    life[i] = 0;
    maxLife[i] = 1;
  }

  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const mat = new THREE.PointsMaterial({
    size,
    map: texture,
    vertexColors: true,
    transparent: true,
    opacity,
    depthWrite: false,
    blending,
    sizeAttenuation: true,
  });

  const points = new THREE.Points(geo, mat);
  points.frustumCulled = false;
  return {
    points,
    positions,
    colors,
    velocities,
    life,
    maxLife,
    startColor,
    endColor,
    count,
    cursor: 0,
  };
}

export interface ParticleSystem {
  group: THREE.Group;
  emitAnvilSparks: (origin: THREE.Vector3) => void;
  emitFireBurst: (origin: THREE.Vector3) => void;
  emitFrostBurst: (origin: THREE.Vector3) => void;
  update: (
    dt: number,
    elapsed: number,
    firePower: number,
    fireflyFactor: number,
    chimneyTop: THREE.Vector3,
    forgePos: THREE.Vector3,
    grindPos: THREE.Vector3,
    quenchPos: THREE.Vector3,
    runePos: THREE.Vector3,
    brazierPos: THREE.Vector3,
    cauldronPos?: THREE.Vector3,
    grimoirePos?: THREE.Vector3,
    towerApexPos?: THREE.Vector3,
    homeChimneyTop?: THREE.Vector3
  ) => void;
  dispose: () => void;
}

export function createParticleSystem(
  sparkTex: THREE.Texture,
  smokeTex: THREE.Texture,
  glowTex: THREE.Texture
): ParticleSystem {
  const group = new THREE.Group();

  const anvilSparks = createPool(110, sparkTex, 0.26, 0xfff5c2, 0x240600, 1.0, THREE.AdditiveBlending);
  const grindSparks = createPool(64, sparkTex, 0.17, 0xffe494, 0x200500, 0.96, THREE.AdditiveBlending);
  const embers = createPool(72, glowTex, 0.24, 0xffaa38, 0x1a0300, 0.92, THREE.AdditiveBlending);
  const smoke = createPool(46, smokeTex, 1.55, 0xbab4ba, 0x2b292e, 0.56, THREE.NormalBlending);
  const steam = createPool(30, smokeTex, 0.68, 0xdce8f0, 0x3b4852, 0.42, THREE.NormalBlending);
  const runeMotes = createPool(32, sparkTex, 0.22, 0x9cf0ff, 0x051829, 0.92, THREE.AdditiveBlending);
  const potionBubbles = createPool(36, glowTex, 0.28, 0x8effbf, 0x0e3d28, 0.85, THREE.AdditiveBlending);
  const spellFireBursts = createPool(60, sparkTex, 0.34, 0xfff0a0, 0x3b0800, 1.0, THREE.AdditiveBlending);
  const spellFrostBursts = createPool(60, sparkTex, 0.32, 0xcff8ff, 0x082a54, 1.0, THREE.AdditiveBlending);

  const pools = [
    anvilSparks,
    grindSparks,
    embers,
    smoke,
    steam,
    runeMotes,
    potionBubbles,
    spellFireBursts,
    spellFrostBursts,
  ];
  pools.forEach((p) => group.add(p.points));

  // Expanding anvil strike shock-ring
  const ringGeo = new THREE.RingGeometry(0.06, 0.13, 24);
  ringGeo.rotateX(-Math.PI / 2);
  const ringMat = new THREE.MeshBasicMaterial({
    color: 0xffb347,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const shockRing = new THREE.Mesh(ringGeo, ringMat);
  shockRing.position.y = -999;
  group.add(shockRing);
  let ringLife = 0;

  // Ambient floating twilight/night fireflies near trees, path & flowers
  const flyCount = 24;
  const flyGeo = new THREE.BufferGeometry();
  const flyPositions = new Float32Array(flyCount * 3);
  const flySeeds = new Float32Array(flyCount * 4);
  for (let i = 0; i < flyCount; i++) {
    const angle = (i / flyCount) * Math.PI * 2 + (i % 3) * 0.4;
    const rad = 5.4 + (i % 4) * 1.15;
    flySeeds[i * 4] = Math.cos(angle) * rad;
    flySeeds[i * 4 + 1] = 0.75 + (i % 5) * 0.42;
    flySeeds[i * 4 + 2] = Math.sin(angle) * rad * 0.85;
    flySeeds[i * 4 + 3] = i * 1.37;
    flyPositions[i * 3] = flySeeds[i * 4];
    flyPositions[i * 3 + 1] = flySeeds[i * 4 + 1];
    flyPositions[i * 3 + 2] = flySeeds[i * 4 + 2];
  }
  flyGeo.setAttribute('position', new THREE.BufferAttribute(flyPositions, 3));
  const flyMat = new THREE.PointsMaterial({
    size: 0.22,
    map: sparkTex,
    color: 0xffe885,
    transparent: true,
    opacity: 0.65,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    sizeAttenuation: true,
  });
  const fireflies = new THREE.Points(flyGeo, flyMat);
  fireflies.frustumCulled = false;
  group.add(fireflies);

  let emberTimer = 0;
  let smokeTimer = 0;
  let grindTimer = 0;
  let steamTimer = 0;
  let runeTimer = 0;
  let potionTimer = 0;

  function spawn(
    pool: SparkPool,
    x: number,
    y: number,
    z: number,
    vx: number,
    vy: number,
    vz: number,
    duration: number
  ): void {
    const i = pool.cursor;
    pool.cursor = (pool.cursor + 1) % pool.count;
    const idx = i * 3;
    pool.positions[idx] = x;
    pool.positions[idx + 1] = y;
    pool.positions[idx + 2] = z;
    pool.colors[idx] = pool.startColor.r;
    pool.colors[idx + 1] = pool.startColor.g;
    pool.colors[idx + 2] = pool.startColor.b;
    pool.velocities[idx] = vx;
    pool.velocities[idx + 1] = vy;
    pool.velocities[idx + 2] = vz;
    pool.life[i] = duration;
    pool.maxLife[i] = duration;
  }

  function stepPool(
    pool: SparkPool,
    dt: number,
    gravity: number,
    drag: number,
    bounceY: number | null,
    windX = 0
  ): void {
    const pos = pool.positions;
    const col = pool.colors;
    const vel = pool.velocities;
    const sr = pool.startColor.r;
    const sg = pool.startColor.g;
    const sb = pool.startColor.b;
    const er = pool.endColor.r;
    const eg = pool.endColor.g;
    const eb = pool.endColor.b;

    for (let i = 0; i < pool.count; i++) {
      if (pool.life[i] <= 0) continue;
      pool.life[i] -= dt;
      const idx = i * 3;
      if (pool.life[i] <= 0) {
        pos[idx + 1] = -999;
        col[idx] = 0;
        col[idx + 1] = 0;
        col[idx + 2] = 0;
        continue;
      }

      const age = 1 - pool.life[i] / pool.maxLife[i];
      const fade = age * age;
      col[idx] = sr + (er - sr) * fade;
      col[idx + 1] = sg + (eg - sg) * fade;
      col[idx + 2] = sb + (eb - sb) * fade;

      vel[idx] += windX * dt;
      vel[idx + 1] += gravity * dt;
      if (drag !== 1) {
        const d = Math.pow(drag, dt * 60);
        vel[idx] *= d;
        vel[idx + 2] *= d;
      }
      pos[idx] += vel[idx] * dt;
      pos[idx + 1] += vel[idx + 1] * dt;
      pos[idx + 2] += vel[idx + 2] * dt;

      if (bounceY !== null && pos[idx + 1] < bounceY) {
        pos[idx + 1] = bounceY;
        vel[idx + 1] *= -0.35;
        vel[idx] *= 0.6;
        vel[idx + 2] *= 0.6;
      }
    }
    pool.points.geometry.attributes.position.needsUpdate = true;
    pool.points.geometry.attributes.color.needsUpdate = true;
  }

  function emitAnvilSparks(origin: THREE.Vector3): void {
    // trigger expanding golden impact ring
    shockRing.position.set(origin.x, origin.y + 0.015, origin.z);
    shockRing.scale.setScalar(1);
    ringLife = 0.34;

    for (let i = 0; i < 28; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 1.6 + Math.random() * 3.1;
      spawn(
        anvilSparks,
        origin.x + (Math.random() - 0.5) * 0.14,
        origin.y + 0.04,
        origin.z + (Math.random() - 0.5) * 0.1,
        Math.cos(a) * spd,
        2.1 + Math.random() * 2.9,
        Math.sin(a) * spd,
        0.38 + Math.random() * 0.42
      );
    }
  }

  function emitFireBurst(origin: THREE.Vector3): void {
    for (let i = 0; i < 24; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 1.2 + Math.random() * 2.9;
      spawn(
        spellFireBursts,
        origin.x + (Math.random() - 0.5) * 0.2,
        origin.y + (Math.random() - 0.5) * 0.2,
        origin.z + (Math.random() - 0.5) * 0.2,
        Math.cos(a) * spd,
        1.2 + Math.random() * 2.4,
        Math.sin(a) * spd,
        0.34 + Math.random() * 0.34
      );
    }
  }

  function emitFrostBurst(origin: THREE.Vector3): void {
    for (let i = 0; i < 24; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 1.0 + Math.random() * 2.6;
      spawn(
        spellFrostBursts,
        origin.x + (Math.random() - 0.5) * 0.2,
        origin.y + (Math.random() - 0.5) * 0.2,
        origin.z + (Math.random() - 0.5) * 0.2,
        Math.cos(a) * spd,
        0.4 + Math.random() * 2.2,
        Math.sin(a) * spd,
        0.36 + Math.random() * 0.36
      );
    }
  }

  function update(
    dt: number,
    elapsed: number,
    firePower: number,
    fireflyFactor: number,
    chimneyTop: THREE.Vector3,
    forgePos: THREE.Vector3,
    grindPos: THREE.Vector3,
    quenchPos: THREE.Vector3,
    runePos: THREE.Vector3,
    brazierPos: THREE.Vector3,
    cauldronPos?: THREE.Vector3,
    grimoirePos?: THREE.Vector3,
    towerApexPos?: THREE.Vector3,
    homeChimneyTop?: THREE.Vector3
  ): void {
    // Shock ring decay
    if (ringLife > 0) {
      ringLife -= dt;
      if (ringLife <= 0) {
        ringMat.opacity = 0;
        shockRing.position.y = -999;
      } else {
        const t = 1 - ringLife / 0.34;
        shockRing.scale.setScalar(1 + t * 5.2);
        ringMat.opacity = (1 - t) * 0.85;
      }
    }

    // Grindstone spark arc spray (flung tangentially off wheel rim)
    grindTimer += dt;
    if (grindTimer > 0.022) {
      grindTimer = 0;
      spawn(
        grindSparks,
        grindPos.x + (Math.random() - 0.5) * 0.06,
        grindPos.y,
        grindPos.z + (Math.random() - 0.5) * 0.06,
        -0.55 - Math.random() * 0.9,
        0.4 + Math.random() * 1.1,
        1.1 + Math.random() * 1.6,
        0.24 + Math.random() * 0.28
      );
    }

    // Forge embers + chimney sparks
    emberTimer += dt;
    const emberInterval = Math.max(0.045, 0.13 - firePower * 0.065);
    if (emberTimer > emberInterval) {
      emberTimer = 0;
      spawn(
        embers,
        forgePos.x + (Math.random() - 0.5) * 0.9,
        forgePos.y + Math.random() * 0.18,
        forgePos.z + (Math.random() - 0.5) * 0.5,
        (Math.random() - 0.5) * 0.5,
        1.1 + Math.random() * 1.25 * firePower,
        (Math.random() - 0.5) * 0.4,
        0.75 + Math.random() * 0.55
      );
      if (Math.random() > 0.4) {
        spawn(
          embers,
          chimneyTop.x + (Math.random() - 0.5) * 0.4,
          chimneyTop.y,
          chimneyTop.z + (Math.random() - 0.5) * 0.4,
          0.35 + (Math.random() - 0.5) * 0.5,
          1.4 + Math.random() * 1.15,
          (Math.random() - 0.5) * 0.4,
          1.35 + Math.random() * 0.85
        );
      }
    }

    // Billowing chimney smoke
    smokeTimer += dt;
    if (smokeTimer > 0.18 - firePower * 0.045) {
      smokeTimer = 0;
      spawn(
        smoke,
        chimneyTop.x + (Math.random() - 0.5) * 0.32,
        chimneyTop.y + 0.1,
        chimneyTop.z + (Math.random() - 0.5) * 0.32,
        0.52 + Math.random() * 0.25,
        1.08 + Math.random() * 0.35,
        -0.18 + (Math.random() - 0.5) * 0.25,
        4.4 + Math.random() * 1.6
      );
      if (homeChimneyTop && Math.random() > 0.38) {
        spawn(
          smoke,
          homeChimneyTop.x + (Math.random() - 0.5) * 0.2,
          homeChimneyTop.y + 0.08,
          homeChimneyTop.z + (Math.random() - 0.5) * 0.2,
          0.32 + (Math.random() - 0.5) * 0.18,
          0.76 + Math.random() * 0.24,
          -0.12 + (Math.random() - 0.5) * 0.18,
          3.8 + Math.random() * 1.3
        );
      }
    }

    // Quench trough steam wisps
    steamTimer += dt;
    if (steamTimer > 0.22) {
      steamTimer = 0;
      spawn(
        steam,
        quenchPos.x + (Math.random() - 0.5) * 0.45,
        quenchPos.y,
        quenchPos.z + (Math.random() - 0.5) * 0.45,
        0.12 + (Math.random() - 0.5) * 0.15,
        0.48 + Math.random() * 0.28,
        (Math.random() - 0.5) * 0.12,
        1.7 + Math.random() * 0.9
      );
    }

    // Arcane cyan motes drifting from runic blade, brazier, grimoire & tower crystal
    runeTimer += dt;
    if (runeTimer > 0.14) {
      runeTimer = 0;
      const fromBrazier = Math.random() > 0.5;
      const src = fromBrazier ? brazierPos : runePos;
      const a = Math.random() * Math.PI * 2;
      spawn(
        runeMotes,
        src.x + Math.cos(a) * (fromBrazier ? 0.18 : 0.36),
        src.y + (fromBrazier ? 0.05 : -0.35 + Math.random() * 0.45),
        src.z + Math.sin(a) * (fromBrazier ? 0.18 : 0.36),
        Math.cos(a) * 0.14,
        fromBrazier ? 0.55 + Math.random() * 0.35 : 0.35 + Math.random() * 0.25,
        Math.sin(a) * 0.14,
        1.6 + Math.random() * 0.8
      );
      if (grimoirePos) {
        spawn(
          runeMotes,
          grimoirePos.x + (Math.random() - 0.5) * 0.5,
          grimoirePos.y,
          grimoirePos.z + (Math.random() - 0.5) * 0.4,
          (Math.random() - 0.5) * 0.18,
          0.42 + Math.random() * 0.25,
          (Math.random() - 0.5) * 0.18,
          1.4 + Math.random() * 0.6
        );
      }
      if (towerApexPos) {
        const ta = Math.random() * Math.PI * 2;
        spawn(
          runeMotes,
          towerApexPos.x + Math.cos(ta) * 0.6,
          towerApexPos.y + (Math.random() - 0.5) * 0.4,
          towerApexPos.z + Math.sin(ta) * 0.6,
          Math.cos(ta) * 0.22,
          0.35 + Math.random() * 0.35,
          Math.sin(ta) * 0.22,
          1.9 + Math.random() * 0.9
        );
      }
    }

    // Bubbling glowing emerald fumes rising from potion cauldron
    if (cauldronPos) {
      potionTimer += dt;
      if (potionTimer > 0.13) {
        potionTimer = 0;
        const a = Math.random() * Math.PI * 2;
        const r = Math.random() * 0.3;
        spawn(
          potionBubbles,
          cauldronPos.x + Math.cos(a) * r,
          cauldronPos.y,
          cauldronPos.z + Math.sin(a) * r,
          (Math.random() - 0.5) * 0.16,
          0.62 + Math.random() * 0.45,
          (Math.random() - 0.5) * 0.16,
          1.45 + Math.random() * 0.7
        );
      }
    }

    // Update ambient drifting fireflies
    flyMat.opacity = Math.max(0.0, fireflyFactor * (0.62 + Math.sin(elapsed * 2.2) * 0.16));
    if (flyMat.opacity > 0.01) {
      for (let i = 0; i < flyCount; i++) {
        const bx = flySeeds[i * 4];
        const by = flySeeds[i * 4 + 1];
        const bz = flySeeds[i * 4 + 2];
        const ph = flySeeds[i * 4 + 3];
        flyPositions[i * 3] = bx + Math.sin(elapsed * 0.65 + ph) * 0.55;
        flyPositions[i * 3 + 1] = by + Math.sin(elapsed * 1.15 + ph * 1.3) * 0.32;
        flyPositions[i * 3 + 2] = bz + Math.cos(elapsed * 0.55 + ph * 0.8) * 0.55;
      }
      flyGeo.attributes.position.needsUpdate = true;
    }

    stepPool(anvilSparks, dt, -9.8, 0.985, 0.16);
    stepPool(grindSparks, dt, -8.5, 0.98, 0.16);
    stepPool(embers, dt, 0.25, 0.985, null, 0.2);
    stepPool(smoke, dt, 0.08, 0.992, null, 0.25);
    stepPool(steam, dt, 0.12, 0.985, null, 0.1);
    stepPool(runeMotes, dt, 0.04, 0.99, null, 0.0);
    stepPool(potionBubbles, dt, 0.08, 0.985, null, 0.06);
    stepPool(spellFireBursts, dt, -2.5, 0.95, null, 0);
    stepPool(spellFrostBursts, dt, -1.5, 0.95, null, 0);
  }

  return {
    group,
    emitAnvilSparks,
    emitFireBurst,
    emitFrostBurst,
    update,
    dispose: () => {
      pools.forEach((p) => {
        p.points.geometry.dispose();
        (p.points.material as THREE.Material).dispose();
      });
      ringGeo.dispose();
      ringMat.dispose();
      flyGeo.dispose();
      flyMat.dispose();
    },
  };
}
