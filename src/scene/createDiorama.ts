import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { ForgeAudio } from './audio';
import { buildEnvironment } from './buildEnvironment';
import { buildFarmFolk } from './buildFarmFolk';
import { buildFarmIsland } from './buildFarmIsland';
import { buildMages } from './buildMages';
import { buildMagicIsland } from './buildMagicIsland';
import { buildMarketFolk } from './buildMarketFolk';
import { buildMarketIsland } from './buildMarketIsland';
import { buildProps } from './buildProps';
import { buildBlacksmithShop } from './buildShop';
import { buildWorkers } from './buildWorkers';
import { createMaterials } from './materials';
import { createParticleSystem } from './particles';
import { createProceduralTextures } from './textures';
import {
  CAMERA_PRESETS,
  CameraPresetId,
  LIGHTING_PRESETS,
  LightingPresetId,
  STATION_LABELS,
  SceneCallbacks,
  SceneController,
} from './types';

function detectSoftwareGl(): boolean {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export function createDiorama(
  container: HTMLElement,
  callbacks: SceneCallbacks = {}
): SceneController {
  const isSoftwareGl = detectSoftwareGl();

  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
  } catch {
    callbacks.onWebGLUnavailable?.();
    return {
      setCameraPreset: () => undefined,
      setLightingPreset: () => undefined,
      setSpeed: () => undefined,
      setAutoRotate: () => undefined,
      setAudioEnabled: () => false,
      resetView: () => undefined,
      dispose: () => undefined,
    };
  }

  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = LIGHTING_PRESETS.dusk.exposure;
  renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = !isSoftwareGl;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.setSize(container.clientWidth || window.innerWidth, container.clientHeight || window.innerHeight);
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const initialFog = new THREE.Color(LIGHTING_PRESETS.dusk.fogColor);
  scene.background = initialFog.clone();
  const fog = new THREE.FogExp2(LIGHTING_PRESETS.dusk.fogColor, LIGHTING_PRESETS.dusk.fogDensity);
  scene.fog = fog;

  // Studio PMREM reflection environment for realistic iron, steel, brass, and glass
  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  scene.environmentIntensity = 0.72;
  pmremGenerator.dispose();

  const camera = new THREE.PerspectiveCamera(
    39,
    (container.clientWidth || window.innerWidth) / (container.clientHeight || window.innerHeight),
    0.2,
    340
  );
  const overview = CAMERA_PRESETS[0];
  camera.position.set(...overview.position);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.set(...overview.target);
  controls.enableDamping = !isSoftwareGl;
  controls.dampingFactor = 0.06;
  controls.minDistance = 4.2;
  controls.maxDistance = 88;
  controls.maxPolarAngle = Math.PI * 0.49;
  controls.minPolarAngle = 0.18;
  controls.autoRotate = false;
  controls.autoRotateSpeed = 0.65;
  controls.update();

  // Gradient Sky Dome with subtle sun/moon glow aligned with key light
  const skyGeo = new THREE.SphereGeometry(180, 24, 16);
  const skyUniforms = {
    topColor: { value: new THREE.Color(LIGHTING_PRESETS.dusk.skyTop) },
    bottomColor: { value: new THREE.Color(LIGHTING_PRESETS.dusk.skyBottom) },
    glowDir: { value: new THREE.Vector3(...LIGHTING_PRESETS.dusk.keyPos).normalize() },
    glowColor: { value: new THREE.Color(0xffcfa0) },
  };
  const skyMat = new THREE.ShaderMaterial({
    uniforms: skyUniforms,
    side: THREE.BackSide,
    depthWrite: false,
    vertexShader: `
      varying vec3 vWorldPos;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform vec3 topColor;
      uniform vec3 bottomColor;
      uniform vec3 glowDir;
      uniform vec3 glowColor;
      varying vec3 vWorldPos;
      void main() {
        vec3 dir = normalize(vWorldPos);
        float t = smoothstep(-0.18, 0.72, dir.y);
        vec3 col = mix(bottomColor, topColor, t);
        float sunAmt = max(dot(dir, normalize(glowDir)), 0.0);
        col += glowColor * pow(sunAmt, 14.0) * 0.28;
        col += glowColor * pow(sunAmt, 180.0) * 0.55;
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  const skyDome = new THREE.Mesh(skyGeo, skyMat);
  scene.add(skyDome);

  // Subtle twinkling starfield for dusk & night presets
  const starCount = 260;
  const starGeo = new THREE.BufferGeometry();
  const starPos = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(0.18 + Math.random() * 0.82);
    const r = 140 + Math.random() * 18;
    starPos[i * 3] = Math.sin(phi) * Math.cos(theta) * r;
    starPos[i * 3 + 1] = Math.cos(phi) * r;
    starPos[i * 3 + 2] = Math.sin(phi) * Math.sin(theta) * r;
  }
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  const starMat = new THREE.PointsMaterial({
    color: 0xe6eeff,
    size: 0.48,
    transparent: true,
    opacity: LIGHTING_PRESETS.dusk.starOpacity,
    depthWrite: false,
    sizeAttenuation: true,
  });
  const stars = new THREE.Points(starGeo, starMat);
  scene.add(stars);

  // === THREE-POINT STUDIO & ATMOSPHERIC LIGHTING ===
  const hemiLight = new THREE.HemisphereLight(
    LIGHTING_PRESETS.dusk.hemiSky,
    LIGHTING_PRESETS.dusk.hemiGround,
    LIGHTING_PRESETS.dusk.hemiIntensity
  );
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight(
    LIGHTING_PRESETS.dusk.keyColor,
    LIGHTING_PRESETS.dusk.keyIntensity
  );
  keyLight.position.set(...LIGHTING_PRESETS.dusk.keyPos);
  keyLight.castShadow = !isSoftwareGl;
  keyLight.shadow.mapSize.set(2048, 2048);
  keyLight.shadow.camera.left = -36;
  keyLight.shadow.camera.right = 36;
  keyLight.shadow.camera.top = 34;
  keyLight.shadow.camera.bottom = -22;
  keyLight.shadow.camera.near = 2;
  keyLight.shadow.camera.far = 96;
  keyLight.shadow.bias = -0.0005;
  keyLight.shadow.normalBias = 0.025;
  keyLight.target.position.set(0, 0, -6);
  scene.add(keyLight.target);
  scene.add(keyLight);

  const fillLight = new THREE.DirectionalLight(
    LIGHTING_PRESETS.dusk.fillColor,
    LIGHTING_PRESETS.dusk.fillIntensity
  );
  fillLight.position.set(-12, 7, 8);
  scene.add(fillLight);

  const rimLight = new THREE.DirectionalLight(
    LIGHTING_PRESETS.dusk.rimColor,
    LIGHTING_PRESETS.dusk.rimIntensity
  );
  rimLight.position.set(-6, 10, -14);
  scene.add(rimLight);

  // Procedural Textures & Materials
  const maxAniso = renderer.capabilities.getMaxAnisotropy();
  const textures = createProceduralTextures(maxAniso);
  const mats = createMaterials(textures, isSoftwareGl);

  // Soft grounding contact shadow disks beneath both floating diorama plinths
  const plinthShadowGeo = new THREE.PlaneGeometry(25, 22);
  const plinthShadowMat = new THREE.MeshBasicMaterial({
    map: textures.shadowSprite,
    transparent: true,
    opacity: 0.42,
    depthWrite: false,
  });
  const plinthShadow = new THREE.Mesh(plinthShadowGeo, plinthShadowMat);
  plinthShadow.rotation.x = -Math.PI / 2;
  plinthShadow.position.y = -2.52;
  scene.add(plinthShadow);

  const plinthShadow2 = new THREE.Mesh(plinthShadowGeo, plinthShadowMat);
  plinthShadow2.rotation.x = -Math.PI / 2;
  plinthShadow2.scale.setScalar(0.82);
  plinthShadow2.position.set(19.6, -2.52, -1.2);
  scene.add(plinthShadow2);

  const plinthShadow3 = new THREE.Mesh(plinthShadowGeo, plinthShadowMat);
  plinthShadow3.rotation.x = -Math.PI / 2;
  plinthShadow3.scale.setScalar(0.86);
  plinthShadow3.position.set(-20.2, -2.52, -0.8);
  scene.add(plinthShadow3);

  const plinthShadow4 = new THREE.Mesh(plinthShadowGeo, plinthShadowMat);
  plinthShadow4.rotation.x = -Math.PI / 2;
  plinthShadow4.scale.set(0.98, 0.85, 1);
  plinthShadow4.position.set(0.2, -2.52, -19.2);
  scene.add(plinthShadow4);

  // Collect glowing glass meshes so atmosphere presets smoothly adjust their intensity
  const windowGlassMeshes: THREE.Mesh[] = [];
  const magicWindowMeshes: THREE.Mesh[] = [];
  const lanternGlassMeshes: THREE.Mesh[] = [];

  // Build world modules
  const env = buildEnvironment(mats, lanternGlassMeshes);
  scene.add(env.group);

  const shop = buildBlacksmithShop(mats, windowGlassMeshes, lanternGlassMeshes);
  scene.add(shop.group);

  const props = buildProps(mats);
  scene.add(props.group);

  const magicIsland = buildMagicIsland(mats, magicWindowMeshes, lanternGlassMeshes);
  scene.add(magicIsland.group);

  const marketIsland = buildMarketIsland(mats, lanternGlassMeshes);
  scene.add(marketIsland.group);

  const farmIsland = buildFarmIsland(mats, windowGlassMeshes, lanternGlassMeshes);
  scene.add(farmIsland.group);

  const particles = createParticleSystem(
    textures.sparkSprite,
    textures.smokeSprite,
    textures.glowSprite
  );
  scene.add(particles.group);

  const audio = new ForgeAudio();

  let anvilStrikeLightFlash = 0;
  let fireSpellFlash = 0;
  let frostSpellFlash = 0;

  const workers = buildWorkers(mats, {
    onAnvilStrike: () => {
      particles.emitAnvilSparks(props.anvilTopPos);
      anvilStrikeLightFlash = 1.0;
      audio.playAnvilStrike(0.85 + Math.random() * 0.25);
    },
    onBellowsPush: () => {
      audio.playBellowsPuff();
    },
  });
  scene.add(workers.group);

  const mages = buildMages(mats, {
    onFireHit: (pos) => {
      particles.emitFireBurst(pos);
      fireSpellFlash = 1.0;
    },
    onFrostHit: (pos) => {
      particles.emitFrostBurst(pos);
      frostSpellFlash = 1.0;
    },
  });
  scene.add(mages.group);

  const marketFolk = buildMarketFolk(mats);
  scene.add(marketFolk.group);

  const farmFolk = buildFarmFolk(mats);
  scene.add(farmFolk.group);

  // Dynamic localized warm forge & anvil glow + enchanted rune blade cyan light
  const forgeLight = new THREE.PointLight(0xff7722, LIGHTING_PRESETS.dusk.forgeBaseIntensity, 16, 1.7);
  forgeLight.position.copy(props.forgeFirePos).add(new THREE.Vector3(0.35, 0.35, 0.7));
  scene.add(forgeLight);

  const anvilFlashLight = new THREE.PointLight(0xffbb55, 0, 8, 2.0);
  anvilFlashLight.position.copy(props.anvilTopPos).add(new THREE.Vector3(0, 0.35, 0.25));
  scene.add(anvilFlashLight);

  const lanternLight = new THREE.PointLight(0xffab44, 6.5, 11, 1.8);
  lanternLight.position.set(0.25, 2.05, 3.6);
  scene.add(lanternLight);

  const runeLight = new THREE.PointLight(0x3bc8ff, 4.8, 7.5, 1.7);
  runeLight.position.set(4.95, 1.4, -0.72);
  scene.add(runeLight);

  // Localized fantasy lighting for alchemy cauldron, tower apex crystal, and training spell bursts
  const potionLight = new THREE.PointLight(0x38f294, 5.5, 8.5, 1.7);
  potionLight.position.set(15.1, 1.55, -1.5);
  scene.add(potionLight);

  const towerLight = new THREE.PointLight(0x9e6cff, 7.5, 12, 1.6);
  towerLight.position.copy(magicIsland.towerApexPos);
  scene.add(towerLight);

  const fireSpellLight = new THREE.PointLight(0xff7a22, 0, 7.5, 2.0);
  fireSpellLight.position.copy(magicIsland.dummyHitPos);
  scene.add(fireSpellLight);

  const frostSpellLight = new THREE.PointLight(0x55d8ff, 0, 7.5, 2.0);
  frostSpellLight.position.copy(magicIsland.prismHitPos);
  scene.add(frostSpellLight);

  // Warm evening glow illuminating the public market plaza and stalls
  const marketPlazaLight = new THREE.PointLight(0xffb866, 9.5, 18, 1.5);
  marketPlazaLight.position.set(-19.8, 3.6, -1.6);
  scene.add(marketPlazaLight);

  const marketStallLight = new THREE.PointLight(0xffa04a, 6.2, 13, 1.6);
  marketStallLight.position.set(-19.4, 2.1, -3.5);
  scene.add(marketStallLight);

  // Cozy warm porch lantern glow on the protagonist's home
  const homeLight = new THREE.PointLight(0xffb45c, 7.2, 14, 1.6);
  homeLight.position.set(-4.3, 2.35, -17.3);
  scene.add(homeLight);

  // State for smooth transitions
  let targetPreset = LIGHTING_PRESETS.dusk;
  let speed = 1.0;
  let camTransitionActive = false;
  const camTargetPos = new THREE.Vector3(...overview.position);
  const camTargetLook = new THREE.Vector3(...overview.target);

  // Pre-allocated color helpers (zero GC inside animation loop)
  const _colTop = new THREE.Color();
  const _colBot = new THREE.Color();
  const _colFog = new THREE.Color();
  const _colHemiSky = new THREE.Color();
  const _colHemiGround = new THREE.Color();
  const _colKey = new THREE.Color();
  const _colFill = new THREE.Color();
  const _colRim = new THREE.Color();
  const _posTarget = new THREE.Vector3();

  // Cancel camera preset transition immediately when user manually orbits
  const onControlStart = () => {
    camTransitionActive = false;
  };
  controls.addEventListener('start', onControlStart);

  // Click raycasting on crafting stations & workers to glide camera focus
  const raycaster = new THREE.Raycaster();
  const pointerNdc = new THREE.Vector2();
  const clickables = [
    ...props.clickableTargets,
    ...workers.clickableTargets,
    ...magicIsland.clickableTargets,
    ...mages.clickableTargets,
    ...marketIsland.clickableTargets,
    ...marketFolk.clickableTargets,
    ...farmIsland.clickableTargets,
    ...farmFolk.clickableTargets,
  ];
  let downX = 0;
  let downY = 0;

  let lastHoverCheck = 0;
  let activeHoverLabel: string | null = null;
  const onPointerMove = (e: PointerEvent) => {
    const now = performance.now();
    if (now - lastHoverCheck < 75) return;
    lastHoverCheck = now;
    const rect = renderer.domElement.getBoundingClientRect();
    pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointerNdc, camera);
    let foundLabel: string | null = null;
    for (const entry of clickables) {
      const hits = raycaster.intersectObject(entry.obj, true);
      if (hits.length > 0) {
        foundLabel = STATION_LABELS[entry.preset];
        break;
      }
    }
    if (foundLabel !== activeHoverLabel) {
      activeHoverLabel = foundLabel;
      renderer.domElement.style.cursor = foundLabel ? 'pointer' : '';
      callbacks.onHoverChange?.(foundLabel);
    }
  };
  const onPointerDown = (e: PointerEvent) => {
    downX = e.clientX;
    downY = e.clientY;
  };
  const onPointerUp = (e: PointerEvent) => {
    const moved = Math.hypot(e.clientX - downX, e.clientY - downY);
    if (moved > 6) return;
    const rect = renderer.domElement.getBoundingClientRect();
    pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointerNdc, camera);
    for (const entry of clickables) {
      const hits = raycaster.intersectObject(entry.obj, true);
      if (hits.length > 0) {
        setCameraPreset(entry.preset);
        callbacks.onFocusChange?.(entry.preset);
        break;
      }
    }
  };
  renderer.domElement.addEventListener('pointermove', onPointerMove);
  renderer.domElement.addEventListener('pointerdown', onPointerDown);
  renderer.domElement.addEventListener('pointerup', onPointerUp);

  // Resize listener
  const onResize = () => {
    const w = container.clientWidth || window.innerWidth;
    const h = container.clientHeight || window.innerHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  };
  window.addEventListener('resize', onResize);

  // Handle WebGL context loss/restore gracefully
  const onContextLost = (e: Event) => {
    e.preventDefault();
  };
  renderer.domElement.addEventListener('webglcontextlost', onContextLost);

  // Pre-compile shaders once on GPU
  if (!isSoftwareGl) {
    renderer.compile(scene, camera);
  }

  // Camera transition helper
  function setCameraPreset(id: CameraPresetId): void {
    const preset = CAMERA_PRESETS.find((p) => p.id === id) || CAMERA_PRESETS[0];
    camTargetPos.set(...preset.position);
    camTargetLook.set(...preset.target);
    camTransitionActive = true;
  }

  function setLightingPreset(id: LightingPresetId): void {
    targetPreset = LIGHTING_PRESETS[id];
  }

  // Animation loop with software WebGL afterDraw pacing
  let disposed = false;
  let frameId = 0;
  let lastTime = performance.now();
  let simElapsed = 0;
  let envElapsed = 0;

  function afterDraw(cb: () => void): void {
    const gl = renderer.getContext() as WebGL2RenderingContext;
    if (!gl || !gl.fenceSync) {
      frameId = window.setTimeout(cb, 80);
      return;
    }
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (disposed) {
        if (sync) gl.deleteSync(sync);
        return;
      }
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        frameId = window.setTimeout(cb, 80);
      }
    };
    frameId = window.setTimeout(poll, 5);
  }

  function tick(): void {
    if (disposed) return;

    const now = performance.now();
    const rawDt = Math.min((now - lastTime) / 1000, 0.08);
    lastTime = now;
    const simDt = rawDt * speed;

    envElapsed += rawDt;
    simElapsed += simDt;

    // 1. Update workers, bellows, grindstone, anvil flash
    const { firePower } = workers.update(simDt, simElapsed, {
      bellowsTopPlate: props.bellowsTopPlate,
      bellowsLeather: props.bellowsLeather,
      bellowsLever: props.bellowsLever,
      grindWheel: props.grindWheel,
      grindTreadle: props.grindTreadle,
      hotSwordMesh: props.hotSwordMesh,
      hotBladeMat: mats.hotBlade,
    });
    audio.setFireIntensity(firePower);

    // 1b. Update mages, cauldron stirring, grimoire study, fireball & frost spellcasting
    const { fireImpact, frostImpact } = mages.update(simDt, simElapsed, {
      dummyPivot: magicIsland.dummyPivot,
      prismTarget: magicIsland.prismTarget,
      dummyHitPos: magicIsland.dummyHitPos,
      prismHitPos: magicIsland.prismHitPos,
    });

    // 1c. Update animated market stall merchants, strolling shoppers & bridge courier
    marketFolk.update(simDt, simElapsed);

    // 1d. Update protagonist tending farmland, loyal dog, grazing sheep & pecking chickens
    farmFolk.update(simDt, simElapsed);

    // Keep bellows iron linkage rod vertically synced with pump lever angle
    props.bellowsLink.position.y = 1.38 + Math.sin(props.bellowsLever.rotation.z) * 0.22;

    // 2. Flicker flames, arcane brazier, anvil flash, guild sign, pennant, raven
    props.flameMeshes.forEach((f, idx) => {
      const p = f.userData.phase as number;
      const flick = 0.85 + Math.sin(envElapsed * 11 + p) * 0.22 + Math.cos(envElapsed * 17 + p) * 0.14;
      f.scale.set(
        0.92 + Math.sin(envElapsed * 9 + p) * 0.08,
        flick * (0.78 + firePower * 0.42),
        0.92 + Math.cos(envElapsed * 10 + p) * 0.08
      );
      f.rotation.y += simDt * (idx % 2 === 0 ? 1.4 : -1.2);
    });

    props.brazierFlames.forEach((bf, idx) => {
      const p = bf.userData.phase as number;
      const flick = 0.88 + Math.sin(envElapsed * 8 + p) * 0.2;
      bf.scale.set(0.95, flick, 0.95);
      bf.rotation.y += simDt * (idx % 2 === 0 ? 1.1 : -1.0);
    });

    const lightFlick = 0.9 + Math.sin(envElapsed * 13.7) * 0.1 + Math.cos(envElapsed * 21.3) * 0.06;
    forgeLight.intensity = THREE.MathUtils.damp(
      forgeLight.intensity,
      targetPreset.forgeBaseIntensity * firePower * lightFlick,
      8,
      rawDt
    );
    mats.coal.emissiveIntensity = 1.65 + firePower * 1.15 * lightFlick;

    // Hammer strike warm bounce flash
    anvilStrikeLightFlash = Math.max(0, anvilStrikeLightFlash - rawDt * 4.6);
    anvilFlashLight.intensity = anvilStrikeLightFlash * anvilStrikeLightFlash * 15;

    // Enchanted runic blade gentle hover + soft shimmer
    props.runeSwordGroup.position.y = 1.38 + Math.sin(envElapsed * 2.1) * 0.07;
    props.runeSwordGroup.rotation.y = Math.sin(envElapsed * 0.85) * 0.35;
    runeLight.intensity = 4.2 + Math.sin(envElapsed * 2.8) * 1.05;

    // Magic tower apex orrery, crystal, grimoire, pennant, potion liquid & arcane trees
    magicIsland.orreryOuter.rotation.x += simDt * 0.7;
    magicIsland.orreryOuter.rotation.y += simDt * 0.55;
    magicIsland.orreryInner.rotation.z -= simDt * 1.1;
    magicIsland.orreryInner.rotation.x += simDt * 0.45;
    magicIsland.apexCrystal.rotation.y += simDt * 1.1;
    magicIsland.apexCrystal.position.y = 14.8 + Math.sin(envElapsed * 1.8) * 0.14;
    magicIsland.grimoireGroup.position.y = 1.38 + Math.sin(envElapsed * 2.2) * 0.06;
    magicIsland.grimoireGroup.rotation.y = Math.sin(envElapsed * 0.9) * 0.14;
    magicIsland.pennantPivot.rotation.y = Math.sin(envElapsed * 2.3 + 0.8) * 0.22;
    magicIsland.pennantPivot.rotation.z = Math.cos(envElapsed * 1.8 + 0.4) * 0.06;
    magicIsland.potionLiquid.scale.setScalar(0.98 + Math.sin(envElapsed * 4.5) * 0.025);
    magicIsland.swayTrees.forEach((t, i) => {
      t.rotation.z = Math.sin(envElapsed * 0.85 + i * 2.1) * 0.015;
    });

    // Public market wishing fountain ripple, swinging bell, bunting breeze & trees
    const ripple = 0.65 + ((envElapsed * 0.72) % 1.0) * 1.15;
    marketIsland.fountainRing.scale.set(ripple, ripple, 1);
    marketIsland.fountainJet.scale.set(
      0.92 + Math.sin(envElapsed * 8.5) * 0.08,
      0.94 + Math.cos(envElapsed * 10.2) * 0.07,
      0.92 + Math.sin(envElapsed * 8.5) * 0.08
    );
    marketIsland.marketBellPivot.rotation.z = Math.sin(envElapsed * 1.75) * 0.14;
    marketIsland.buntingGroup.position.y = Math.sin(envElapsed * 1.8) * 0.025;
    marketIsland.swayTrees.forEach((t, i) => {
      t.rotation.z = Math.sin(envElapsed * 0.8 + i * 1.9 + 0.5) * 0.016;
    });

    // Windmill sails, well bucket sway, golden wheat breeze & apple trees
    farmIsland.windmillSailPivot.rotation.z -= simDt * 0.72;
    farmIsland.wellBucketPivot.rotation.z = Math.sin(envElapsed * 1.3) * 0.06;
    farmIsland.wheatPatches.forEach((w, i) => {
      w.rotation.z = Math.sin(envElapsed * 1.7 + i * 0.45) * 0.08;
    });
    farmIsland.swayTrees.forEach((t, i) => {
      t.rotation.z = Math.sin(envElapsed * 0.75 + i * 2.3 + 1.0) * 0.015;
    });

    // Dynamic fantasy point lights & spell burst flashes
    fireSpellFlash = Math.max(0, fireSpellFlash - rawDt * 3.6);
    frostSpellFlash = Math.max(0, frostSpellFlash - rawDt * 3.6);
    const fireGlow = Math.max(fireSpellFlash, fireImpact);
    const frostGlow = Math.max(frostSpellFlash, frostImpact);
    fireSpellLight.intensity = fireGlow * fireGlow * 14;
    frostSpellLight.intensity = frostGlow * frostGlow * 13;
    potionLight.intensity = 4.8 + Math.sin(envElapsed * 3.9) * 1.1 + Math.cos(envElapsed * 7.2) * 0.45;
    towerLight.intensity = 6.8 + Math.sin(envElapsed * 2.3) * 1.4;

    // Gentle breeze sway on hanging sign, pennant banner, lanterns & trees
    shop.signPivot.rotation.z = Math.sin(envElapsed * 1.45) * 0.055;
    shop.pennantPivot.rotation.y = Math.sin(envElapsed * 2.6) * 0.2;
    shop.pennantPivot.rotation.z = Math.cos(envElapsed * 1.9) * 0.05;
    shop.hangingLanterns.forEach((l, i) => {
      l.rotation.z = Math.sin(envElapsed * 1.6 + i * 1.1) * 0.05;
    });
    env.swayTargets.forEach((t, i) => {
      t.rotation.z = Math.sin(envElapsed * 0.9 + i * 1.7) * 0.014;
    });

    // Perched raven curious head glances & tiny occasional hop
    props.ravenHead.rotation.y = Math.sin(simElapsed * 1.2) * 0.55;
    props.ravenHead.rotation.z = Math.sin(simElapsed * 2.1) * 0.14;
    const hop = Math.max(0, Math.sin(simElapsed * 0.85) - 0.92) * 12;
    props.ravenGroup.position.y = 1.78 + hop * 0.06;

    // 3. Particles (sparks, shock ring, embers, smoke, steam, arcane motes, potion bubbles, fireflies)
    const fireflyFactor = targetPreset.id === 'morning' ? 0 : targetPreset.id === 'night' ? 1.0 : 0.72;
    particles.update(
      simDt,
      envElapsed,
      firePower,
      fireflyFactor,
      shop.chimneyTop,
      props.forgeFirePos,
      props.grindContactPos,
      props.quenchPos,
      props.runePos,
      props.brazierPos,
      magicIsland.cauldronPos,
      magicIsland.grimoirePos,
      magicIsland.towerApexPos,
      farmIsland.homeChimneyTop
    );

    // 4. Smoothly damp lighting & sky colors toward selected preset
    const lerpAlpha = 1 - Math.exp(-3.5 * rawDt);
    _colTop.set(targetPreset.skyTop);
    _colBot.set(targetPreset.skyBottom);
    _colFog.set(targetPreset.fogColor);
    skyUniforms.topColor.value.lerp(_colTop, lerpAlpha);
    skyUniforms.bottomColor.value.lerp(_colBot, lerpAlpha);
    fog.color.lerp(_colFog, lerpAlpha);
    (scene.background as THREE.Color).lerp(_colFog, lerpAlpha);
    fog.density = THREE.MathUtils.damp(fog.density, targetPreset.fogDensity, 3.5, rawDt);

    _colHemiSky.setHex(targetPreset.hemiSky);
    _colHemiGround.setHex(targetPreset.hemiGround);
    _colKey.setHex(targetPreset.keyColor);
    _colFill.setHex(targetPreset.fillColor);
    _colRim.setHex(targetPreset.rimColor);
    hemiLight.color.lerp(_colHemiSky, lerpAlpha);
    hemiLight.groundColor.lerp(_colHemiGround, lerpAlpha);
    hemiLight.intensity = THREE.MathUtils.damp(hemiLight.intensity, targetPreset.hemiIntensity, 3.5, rawDt);

    keyLight.color.lerp(_colKey, lerpAlpha);
    keyLight.intensity = THREE.MathUtils.damp(keyLight.intensity, targetPreset.keyIntensity, 3.5, rawDt);
    _posTarget.set(...targetPreset.keyPos);
    keyLight.position.lerp(_posTarget, lerpAlpha);
    skyUniforms.glowDir.value.copy(keyLight.position).normalize();
    skyUniforms.glowColor.value.lerp(_colKey, lerpAlpha);

    fillLight.color.lerp(_colFill, lerpAlpha);
    fillLight.intensity = THREE.MathUtils.damp(fillLight.intensity, targetPreset.fillIntensity, 3.5, rawDt);
    rimLight.color.lerp(_colRim, lerpAlpha);
    rimLight.intensity = THREE.MathUtils.damp(rimLight.intensity, targetPreset.rimIntensity, 3.5, rawDt);

    mats.windowGlow.emissiveIntensity = THREE.MathUtils.damp(
      mats.windowGlow.emissiveIntensity,
      targetPreset.windowGlow,
      3.5,
      rawDt
    );
    mats.magicWindow.emissiveIntensity = THREE.MathUtils.damp(
      mats.magicWindow.emissiveIntensity,
      targetPreset.windowGlow * 0.95,
      3.5,
      rawDt
    );
    const targetRuneGlow = targetPreset.id === 'morning' ? 0.35 : targetPreset.id === 'night' ? 1.15 : 0.78;
    mats.runeCircle.emissiveIntensity = THREE.MathUtils.damp(
      mats.runeCircle.emissiveIntensity,
      targetRuneGlow,
      3.5,
      rawDt
    );
    mats.lanternGlass.emissiveIntensity = THREE.MathUtils.damp(
      mats.lanternGlass.emissiveIntensity,
      targetPreset.lanternGlow * (0.94 + Math.sin(envElapsed * 9) * 0.06),
      5.0,
      rawDt
    );
    lanternLight.intensity = THREE.MathUtils.damp(
      lanternLight.intensity,
      targetPreset.lanternGlow * 3.1,
      4.0,
      rawDt
    );
    marketPlazaLight.intensity = THREE.MathUtils.damp(
      marketPlazaLight.intensity,
      targetPreset.lanternGlow * 4.2,
      4.0,
      rawDt
    );
    marketStallLight.intensity = THREE.MathUtils.damp(
      marketStallLight.intensity,
      targetPreset.lanternGlow * 2.8,
      4.0,
      rawDt
    );
    homeLight.intensity = THREE.MathUtils.damp(
      homeLight.intensity,
      targetPreset.lanternGlow * 3.0,
      4.0,
      rawDt
    );
    renderer.toneMappingExposure = THREE.MathUtils.damp(
      renderer.toneMappingExposure,
      targetPreset.exposure,
      3.5,
      rawDt
    );
    starMat.opacity = THREE.MathUtils.damp(starMat.opacity, targetPreset.starOpacity, 3.0, rawDt);

    // 5. Smoothly damp camera preset transitions
    if (camTransitionActive) {
      const k = 1 - Math.exp(-4.8 * rawDt);
      camera.position.lerp(camTargetPos, k);
      controls.target.lerp(camTargetLook, k);
      if (
        camera.position.distanceTo(camTargetPos) < 0.06 &&
        controls.target.distanceTo(camTargetLook) < 0.04
      ) {
        camera.position.copy(camTargetPos);
        controls.target.copy(camTargetLook);
        camTransitionActive = false;
      }
    }

    controls.update();
    renderer.render(scene, camera);

    if (isSoftwareGl) {
      afterDraw(tick);
    } else {
      frameId = requestAnimationFrame(tick);
    }
  }

  // Trigger initial spark burst & start loop
  particles.emitAnvilSparks(props.anvilTopPos);
  tick();

  return {
    setCameraPreset,
    setLightingPreset,
    setSpeed: (s: number) => {
      speed = Math.max(0, Math.min(2.5, s));
    },
    setAutoRotate: (enabled: boolean) => {
      controls.autoRotate = isSoftwareGl ? false : enabled;
    },
    setAudioEnabled: (enabled: boolean) => audio.setEnabled(enabled),
    resetView: () => {
      setCameraPreset('overview');
      callbacks.onFocusChange?.('overview');
    },
    dispose: () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', onResize);
      controls.removeEventListener('start', onControlStart);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      controls.dispose();
      audio.dispose();
      particles.dispose();
      skyGeo.dispose();
      skyMat.dispose();
      starGeo.dispose();
      starMat.dispose();
      plinthShadowGeo.dispose();
      plinthShadowMat.dispose();
      mats.dispose();
      textures.dispose();
      envTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentElement === container) {
        container.removeChild(renderer.domElement);
      }
    },
  };
}
