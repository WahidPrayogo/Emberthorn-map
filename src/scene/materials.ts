import * as THREE from 'three';
import { TextureSet } from './textures';

export interface MaterialLibrary {
  stone: THREE.MeshStandardMaterial;
  stoneDark: THREE.MeshStandardMaterial;
  cobble: THREE.MeshStandardMaterial;
  plaster: THREE.MeshStandardMaterial;
  darkOak: THREE.MeshStandardMaterial;
  plank: THREE.MeshStandardMaterial;
  warmWood: THREE.MeshStandardMaterial;
  shingle: THREE.MeshStandardMaterial;
  grass: THREE.MeshStandardMaterial;
  earth: THREE.MeshStandardMaterial;
  plinthStone: THREE.MeshStandardMaterial;
  foliageDark: THREE.MeshStandardMaterial;
  foliageMid: THREE.MeshStandardMaterial;
  foliageLight: THREE.MeshStandardMaterial;
  iron: THREE.MeshStandardMaterial;
  darkIron: THREE.MeshStandardMaterial;
  polishedSteel: THREE.MeshStandardMaterial;
  brass: THREE.MeshStandardMaterial;
  leather: THREE.MeshStandardMaterial;
  leatherDark: THREE.MeshStandardMaterial;
  burlap: THREE.MeshStandardMaterial;
  coal: THREE.MeshStandardMaterial;
  hotBlade: THREE.MeshStandardMaterial;
  runeBlade: THREE.MeshStandardMaterial;
  runeCrystal: THREE.MeshStandardMaterial;
  windowGlow: THREE.MeshStandardMaterial;
  lanternGlass: THREE.MeshStandardMaterial;
  signFace: THREE.MeshStandardMaterial;
  blueprint: THREE.MeshStandardMaterial;
  sandstone: THREE.MeshStandardMaterial;
  water: THREE.MeshPhysicalMaterial;
  skinLight: THREE.MeshStandardMaterial;
  skinWarm: THREE.MeshStandardMaterial;
  skinTan: THREE.MeshStandardMaterial;
  hairDark: THREE.MeshStandardMaterial;
  hairBrown: THREE.MeshStandardMaterial;
  hairAuburn: THREE.MeshStandardMaterial;
  tunicCream: THREE.MeshStandardMaterial;
  tunicForest: THREE.MeshStandardMaterial;
  tunicSlate: THREE.MeshStandardMaterial;
  tunicRust: THREE.MeshStandardMaterial;
  magicShingle: THREE.MeshStandardMaterial;
  magicWindow: THREE.MeshStandardMaterial;
  runeCircle: THREE.MeshStandardMaterial;
  grimoirePage: THREE.MeshStandardMaterial;
  potionGreen: THREE.MeshStandardMaterial;
  potionRuby: THREE.MeshStandardMaterial;
  potionSapphire: THREE.MeshStandardMaterial;
  potionAmber: THREE.MeshStandardMaterial;
  arcaneViolet: THREE.MeshStandardMaterial;
  robeIndigo: THREE.MeshStandardMaterial;
  robeEmerald: THREE.MeshStandardMaterial;
  robeCrimson: THREE.MeshStandardMaterial;
  robeSapphire: THREE.MeshStandardMaterial;
  hairSilver: THREE.MeshStandardMaterial;
  straw: THREE.MeshStandardMaterial;
  awningRed: THREE.MeshStandardMaterial;
  awningGold: THREE.MeshStandardMaterial;
  awningTeal: THREE.MeshStandardMaterial;
  awningPlum: THREE.MeshStandardMaterial;
  noticeBoard: THREE.MeshStandardMaterial;
  appleRed: THREE.MeshStandardMaterial;
  pumpkinOrange: THREE.MeshStandardMaterial;
  breadCrust: THREE.MeshStandardMaterial;
  cheeseGold: THREE.MeshStandardMaterial;
  cabbageGreen: THREE.MeshStandardMaterial;
  clothTeal: THREE.MeshStandardMaterial;
  clothPlum: THREE.MeshStandardMaterial;
  clothGold: THREE.MeshStandardMaterial;
  foliageAutumn: THREE.MeshStandardMaterial;
  soilTilled: THREE.MeshStandardMaterial;
  roofTerracotta: THREE.MeshStandardMaterial;
  wheatGold: THREE.MeshStandardMaterial;
  wheatStalk: THREE.MeshStandardMaterial;
  woolCream: THREE.MeshStandardMaterial;
  cloakHero: THREE.MeshStandardMaterial;
  sunflowerYellow: THREE.MeshStandardMaterial;
  dispose: () => void;
}

export function createMaterials(tex: TextureSet, isSoftwareGl: boolean): MaterialLibrary {
  const mats: THREE.Material[] = [];
  const reg = <T extends THREE.Material>(m: T): T => {
    mats.push(m);
    return m;
  };

  return {
    stone: reg(
      new THREE.MeshStandardMaterial({
        map: tex.stoneMap,
        bumpMap: tex.stoneBump,
        bumpScale: 0.06,
        roughness: 0.9,
        metalness: 0.04,
      })
    ),
    stoneDark: reg(
      new THREE.MeshStandardMaterial({
        color: 0x5c5752,
        map: tex.stoneMap,
        bumpMap: tex.stoneBump,
        bumpScale: 0.08,
        roughness: 0.92,
        metalness: 0.06,
      })
    ),
    cobble: reg(
      new THREE.MeshStandardMaterial({
        map: tex.cobbleMap,
        bumpMap: tex.cobbleBump,
        bumpScale: 0.07,
        roughness: 0.88,
        metalness: 0.05,
      })
    ),
    plaster: reg(
      new THREE.MeshStandardMaterial({
        map: tex.plasterMap,
        bumpMap: tex.plasterBump,
        bumpScale: 0.03,
        roughness: 0.93,
        metalness: 0.0,
      })
    ),
    darkOak: reg(
      new THREE.MeshStandardMaterial({
        map: tex.woodMap,
        bumpMap: tex.woodBump,
        bumpScale: 0.04,
        color: 0x9c7b5c,
        roughness: 0.84,
        metalness: 0.02,
      })
    ),
    plank: reg(
      new THREE.MeshStandardMaterial({
        map: tex.plankMap,
        bumpMap: tex.plankBump,
        bumpScale: 0.04,
        roughness: 0.8,
        metalness: 0.02,
      })
    ),
    warmWood: reg(
      new THREE.MeshStandardMaterial({
        color: 0x99653c,
        roughness: 0.78,
        metalness: 0.02,
      })
    ),
    shingle: reg(
      new THREE.MeshStandardMaterial({
        map: tex.shingleMap,
        bumpMap: tex.shingleBump,
        bumpScale: 0.08,
        roughness: 0.82,
        metalness: 0.06,
      })
    ),
    grass: reg(
      new THREE.MeshStandardMaterial({
        map: tex.grassMap,
        bumpMap: tex.grassBump,
        bumpScale: 0.05,
        roughness: 0.95,
        metalness: 0.0,
      })
    ),
    earth: reg(
      new THREE.MeshStandardMaterial({
        map: tex.earthMap,
        roughness: 0.97,
        metalness: 0.0,
      })
    ),
    plinthStone: reg(
      new THREE.MeshStandardMaterial({
        color: 0x332f2e,
        roughness: 0.72,
        metalness: 0.14,
      })
    ),
    foliageDark: reg(
      new THREE.MeshStandardMaterial({
        color: 0x2f4b28,
        roughness: 0.9,
        metalness: 0.0,
      })
    ),
    foliageMid: reg(
      new THREE.MeshStandardMaterial({
        color: 0x476b32,
        roughness: 0.88,
        metalness: 0.0,
      })
    ),
    foliageLight: reg(
      new THREE.MeshStandardMaterial({
        color: 0x62853e,
        roughness: 0.86,
        metalness: 0.0,
      })
    ),
    iron: reg(
      new THREE.MeshStandardMaterial({
        color: 0x3d3f44,
        roughness: 0.42,
        metalness: 0.86,
      })
    ),
    darkIron: reg(
      new THREE.MeshStandardMaterial({
        color: 0x24262b,
        roughness: 0.48,
        metalness: 0.82,
      })
    ),
    polishedSteel: reg(
      new THREE.MeshStandardMaterial({
        color: 0xcad3dc,
        roughness: 0.2,
        metalness: 0.94,
      })
    ),
    brass: reg(
      new THREE.MeshStandardMaterial({
        color: 0xd0a24c,
        roughness: 0.26,
        metalness: 0.9,
      })
    ),
    leather: reg(
      new THREE.MeshStandardMaterial({
        color: 0x6d3d22,
        roughness: 0.76,
        metalness: 0.05,
      })
    ),
    leatherDark: reg(
      new THREE.MeshStandardMaterial({
        color: 0x3f2416,
        roughness: 0.78,
        metalness: 0.04,
      })
    ),
    burlap: reg(
      new THREE.MeshStandardMaterial({
        color: 0x9b8259,
        roughness: 0.96,
        metalness: 0.0,
      })
    ),
    coal: reg(
      new THREE.MeshStandardMaterial({
        map: tex.coalMap,
        emissiveMap: tex.coalEmissive,
        emissive: new THREE.Color(0xff7218),
        emissiveIntensity: 2.2,
        roughness: 0.95,
        metalness: 0.05,
      })
    ),
    hotBlade: reg(
      new THREE.MeshStandardMaterial({
        color: 0xff6e1a,
        emissive: new THREE.Color(0xff5a0a),
        emissiveIntensity: 2.4,
        roughness: 0.35,
        metalness: 0.7,
      })
    ),
    runeBlade: reg(
      new THREE.MeshStandardMaterial({
        color: 0x92e6ff,
        emissive: new THREE.Color(0x2fbfff),
        emissiveIntensity: 1.85,
        roughness: 0.16,
        metalness: 0.9,
      })
    ),
    runeCrystal: reg(
      new THREE.MeshStandardMaterial({
        color: 0x58d4ff,
        emissive: new THREE.Color(0x2299e8),
        emissiveIntensity: 1.5,
        roughness: 0.18,
        metalness: 0.25,
      })
    ),
    windowGlow: reg(
      new THREE.MeshStandardMaterial({
        map: tex.windowMap,
        emissiveMap: tex.windowMap,
        emissive: new THREE.Color(0xffa93c),
        emissiveIntensity: 1.8,
        roughness: 0.28,
        metalness: 0.1,
      })
    ),
    lanternGlass: reg(
      new THREE.MeshStandardMaterial({
        color: 0xffe6a3,
        emissive: new THREE.Color(0xff9d2e),
        emissiveIntensity: 2.4,
        roughness: 0.2,
        metalness: 0.0,
      })
    ),
    signFace: reg(
      new THREE.MeshStandardMaterial({
        map: tex.signMap,
        roughness: 0.72,
        metalness: 0.1,
      })
    ),
    blueprint: reg(
      new THREE.MeshStandardMaterial({
        map: tex.blueprintMap,
        roughness: 0.92,
        metalness: 0.0,
      })
    ),
    sandstone: reg(
      new THREE.MeshStandardMaterial({
        color: 0x8f8574,
        roughness: 0.88,
        metalness: 0.02,
      })
    ),
    water: reg(
      new THREE.MeshPhysicalMaterial({
        color: 0x1e4252,
        roughness: 0.08,
        metalness: 0.05,
        transmission: isSoftwareGl ? 0 : 0.65,
        transparent: true,
        opacity: isSoftwareGl ? 0.72 : 0.9,
        ior: 1.33,
        thickness: 0.6,
        clearcoat: 1.0,
        clearcoatRoughness: 0.06,
      })
    ),
    skinLight: reg(
      new THREE.MeshStandardMaterial({
        color: 0xe2b491,
        roughness: 0.72,
        metalness: 0.0,
      })
    ),
    skinWarm: reg(
      new THREE.MeshStandardMaterial({
        color: 0xd19c76,
        roughness: 0.74,
        metalness: 0.0,
      })
    ),
    skinTan: reg(
      new THREE.MeshStandardMaterial({
        color: 0xc28a63,
        roughness: 0.75,
        metalness: 0.0,
      })
    ),
    hairDark: reg(
      new THREE.MeshStandardMaterial({
        color: 0x261d19,
        roughness: 0.88,
        metalness: 0.0,
      })
    ),
    hairBrown: reg(
      new THREE.MeshStandardMaterial({
        color: 0x52341e,
        roughness: 0.88,
        metalness: 0.0,
      })
    ),
    hairAuburn: reg(
      new THREE.MeshStandardMaterial({
        color: 0x6e351c,
        roughness: 0.88,
        metalness: 0.0,
      })
    ),
    tunicCream: reg(
      new THREE.MeshStandardMaterial({
        color: 0xd7cbb6,
        roughness: 0.92,
        metalness: 0.0,
      })
    ),
    tunicForest: reg(
      new THREE.MeshStandardMaterial({
        color: 0x35543c,
        roughness: 0.9,
        metalness: 0.0,
      })
    ),
    tunicSlate: reg(
      new THREE.MeshStandardMaterial({
        color: 0x3c4b62,
        roughness: 0.9,
        metalness: 0.0,
      })
    ),
    tunicRust: reg(
      new THREE.MeshStandardMaterial({
        color: 0x7c3e2c,
        roughness: 0.9,
        metalness: 0.0,
      })
    ),
    magicShingle: reg(
      new THREE.MeshStandardMaterial({
        map: tex.magicShingleMap,
        bumpMap: tex.shingleBump,
        bumpScale: 0.07,
        roughness: 0.72,
        metalness: 0.14,
      })
    ),
    magicWindow: reg(
      new THREE.MeshStandardMaterial({
        map: tex.magicWindowMap,
        emissiveMap: tex.magicWindowMap,
        emissive: new THREE.Color(0x69b8ff),
        emissiveIntensity: 1.75,
        roughness: 0.24,
        metalness: 0.1,
      })
    ),
    runeCircle: reg(
      new THREE.MeshStandardMaterial({
        map: tex.runeCircleMap,
        emissiveMap: tex.runeCircleMap,
        emissive: new THREE.Color(0x52cfff),
        emissiveIntensity: 0.75,
        roughness: 0.84,
        metalness: 0.08,
      })
    ),
    grimoirePage: reg(
      new THREE.MeshStandardMaterial({
        map: tex.grimoireMap,
        roughness: 0.9,
        metalness: 0.0,
      })
    ),
    potionGreen: reg(
      new THREE.MeshStandardMaterial({
        color: 0x45f09e,
        emissive: new THREE.Color(0x1cd975),
        emissiveIntensity: 1.8,
        roughness: 0.14,
        metalness: 0.12,
      })
    ),
    potionRuby: reg(
      new THREE.MeshStandardMaterial({
        color: 0xff4b6e,
        emissive: new THREE.Color(0xe62955),
        emissiveIntensity: 1.45,
        roughness: 0.16,
        metalness: 0.1,
      })
    ),
    potionSapphire: reg(
      new THREE.MeshStandardMaterial({
        color: 0x4ca8ff,
        emissive: new THREE.Color(0x2878ff),
        emissiveIntensity: 1.45,
        roughness: 0.16,
        metalness: 0.1,
      })
    ),
    potionAmber: reg(
      new THREE.MeshStandardMaterial({
        color: 0xffbd42,
        emissive: new THREE.Color(0xf08c18),
        emissiveIntensity: 1.35,
        roughness: 0.16,
        metalness: 0.1,
      })
    ),
    arcaneViolet: reg(
      new THREE.MeshStandardMaterial({
        color: 0xb784ff,
        emissive: new THREE.Color(0x8844ff),
        emissiveIntensity: 1.9,
        roughness: 0.2,
        metalness: 0.35,
      })
    ),
    robeIndigo: reg(
      new THREE.MeshStandardMaterial({
        color: 0x2c3668,
        roughness: 0.86,
        metalness: 0.04,
      })
    ),
    robeEmerald: reg(
      new THREE.MeshStandardMaterial({
        color: 0x245848,
        roughness: 0.86,
        metalness: 0.04,
      })
    ),
    robeCrimson: reg(
      new THREE.MeshStandardMaterial({
        color: 0x7a2736,
        roughness: 0.86,
        metalness: 0.04,
      })
    ),
    robeSapphire: reg(
      new THREE.MeshStandardMaterial({
        color: 0x265480,
        roughness: 0.86,
        metalness: 0.04,
      })
    ),
    hairSilver: reg(
      new THREE.MeshStandardMaterial({
        color: 0xd0d4dc,
        roughness: 0.82,
        metalness: 0.0,
      })
    ),
    straw: reg(
      new THREE.MeshStandardMaterial({
        color: 0xc29e5a,
        roughness: 0.96,
        metalness: 0.0,
      })
    ),
    awningRed: reg(
      new THREE.MeshStandardMaterial({
        map: tex.awningRedMap,
        roughness: 0.92,
        metalness: 0.0,
        side: THREE.DoubleSide,
      })
    ),
    awningGold: reg(
      new THREE.MeshStandardMaterial({
        map: tex.awningGoldMap,
        roughness: 0.92,
        metalness: 0.0,
        side: THREE.DoubleSide,
      })
    ),
    awningTeal: reg(
      new THREE.MeshStandardMaterial({
        map: tex.awningTealMap,
        roughness: 0.92,
        metalness: 0.0,
        side: THREE.DoubleSide,
      })
    ),
    awningPlum: reg(
      new THREE.MeshStandardMaterial({
        map: tex.awningPlumMap,
        roughness: 0.92,
        metalness: 0.0,
        side: THREE.DoubleSide,
      })
    ),
    noticeBoard: reg(
      new THREE.MeshStandardMaterial({
        map: tex.noticeBoardMap,
        roughness: 0.88,
        metalness: 0.0,
      })
    ),
    appleRed: reg(
      new THREE.MeshStandardMaterial({
        color: 0xc9352f,
        roughness: 0.42,
        metalness: 0.02,
      })
    ),
    pumpkinOrange: reg(
      new THREE.MeshStandardMaterial({
        color: 0xd97324,
        roughness: 0.68,
        metalness: 0.0,
      })
    ),
    breadCrust: reg(
      new THREE.MeshStandardMaterial({
        color: 0xb87a3c,
        roughness: 0.88,
        metalness: 0.0,
      })
    ),
    cheeseGold: reg(
      new THREE.MeshStandardMaterial({
        color: 0xe3b848,
        roughness: 0.72,
        metalness: 0.0,
      })
    ),
    cabbageGreen: reg(
      new THREE.MeshStandardMaterial({
        color: 0x5c8f3d,
        roughness: 0.78,
        metalness: 0.0,
      })
    ),
    clothTeal: reg(
      new THREE.MeshStandardMaterial({
        color: 0x2c7873,
        roughness: 0.88,
        metalness: 0.02,
      })
    ),
    clothPlum: reg(
      new THREE.MeshStandardMaterial({
        color: 0x6f396d,
        roughness: 0.88,
        metalness: 0.02,
      })
    ),
    clothGold: reg(
      new THREE.MeshStandardMaterial({
        color: 0xd6a43e,
        roughness: 0.84,
        metalness: 0.04,
      })
    ),
    foliageAutumn: reg(
      new THREE.MeshStandardMaterial({
        color: 0xb3742d,
        roughness: 0.88,
        metalness: 0.0,
      })
    ),
    soilTilled: reg(
      new THREE.MeshStandardMaterial({
        map: tex.soilMap,
        roughness: 0.96,
        metalness: 0.0,
      })
    ),
    roofTerracotta: reg(
      new THREE.MeshStandardMaterial({
        map: tex.roofTerracottaMap,
        bumpMap: tex.shingleBump,
        bumpScale: 0.07,
        roughness: 0.8,
        metalness: 0.04,
      })
    ),
    wheatGold: reg(
      new THREE.MeshStandardMaterial({
        color: 0xd9b355,
        roughness: 0.88,
        metalness: 0.0,
      })
    ),
    wheatStalk: reg(
      new THREE.MeshStandardMaterial({
        color: 0x9b8642,
        roughness: 0.92,
        metalness: 0.0,
      })
    ),
    woolCream: reg(
      new THREE.MeshStandardMaterial({
        color: 0xe6dfd0,
        roughness: 0.95,
        metalness: 0.0,
      })
    ),
    cloakHero: reg(
      new THREE.MeshStandardMaterial({
        color: 0x1e6e68,
        roughness: 0.82,
        metalness: 0.05,
      })
    ),
    sunflowerYellow: reg(
      new THREE.MeshStandardMaterial({
        color: 0xf0be32,
        roughness: 0.78,
        metalness: 0.0,
      })
    ),
    dispose: () => {
      mats.forEach((m) => m.dispose());
    },
  };
}
