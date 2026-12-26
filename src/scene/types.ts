export type CameraPresetId =
  | 'overview'
  | 'anvil'
  | 'forge'
  | 'grindstone'
  | 'weapons'
  | 'tower'
  | 'alchemy'
  | 'arena'
  | 'market'
  | 'stalls'
  | 'home'
  | 'farm';

export type LightingPresetId = 'dusk' | 'morning' | 'night';

export interface CameraPreset {
  id: CameraPresetId;
  label: string;
  position: [number, number, number];
  target: [number, number, number];
}

export interface LightingPreset {
  id: LightingPresetId;
  label: string;
  skyTop: string;
  skyBottom: string;
  fogColor: string;
  fogDensity: number;
  hemiSky: number;
  hemiGround: number;
  hemiIntensity: number;
  keyColor: number;
  keyIntensity: number;
  keyPos: [number, number, number];
  fillColor: number;
  fillIntensity: number;
  rimColor: number;
  rimIntensity: number;
  forgeBaseIntensity: number;
  windowGlow: number;
  lanternGlow: number;
  exposure: number;
  starOpacity: number;
}

export interface SceneCallbacks {
  onFocusChange?: (preset: CameraPresetId) => void;
  onHoverChange?: (label: string | null) => void;
  onWebGLUnavailable?: () => void;
}

export const STATION_LABELS: Record<Exclude<CameraPresetId, 'overview'>, string> = {
  anvil: 'Master Pandai Besi · Landasan Tempa',
  forge: 'Magang Tungku · Api & Bellows',
  grindstone: 'Pengrajin Asah · Roda Gerinda',
  weapons: 'Rak Senjata & Pedang Rune',
  tower: 'Menara Sihir · Ruang Studi Arcane',
  alchemy: 'Stasiun Alkemi · Ramuan Potion',
  arena: 'Lapangan Latihan · Sihir Api & Es',
  market: 'Pasar Umum · Air Mancur & Alun-Alun',
  stalls: 'Kios Pasar · Buah, Roti, Kain & Rempah',
  home: 'Rumah Pribadi · Pondok & Kebun Bunga',
  farm: 'Ladang & Kincir Angin · Karakter Utama',
};

export interface SceneController {
  setCameraPreset: (id: CameraPresetId) => void;
  setLightingPreset: (id: LightingPresetId) => void;
  setSpeed: (speed: number) => void;
  setAutoRotate: (enabled: boolean) => void;
  setAudioEnabled: (enabled: boolean) => boolean;
  resetView: () => void;
  dispose: () => void;
}

export const CAMERA_PRESETS: CameraPreset[] = [
  {
    id: 'overview',
    label: 'Semua',
    position: [-0.6, 27.5, 55.5],
    target: [-0.4, 2.0, -5.8],
  },
  {
    id: 'anvil',
    label: 'Tempa',
    position: [3.8, 3.0, 5.4],
    target: [0.15, 1.35, 1.45],
  },
  {
    id: 'forge',
    label: 'Tungku',
    position: [-0.6, 3.1, 4.9],
    target: [-2.8, 1.5, 0.2],
  },
  {
    id: 'grindstone',
    label: 'Asahan',
    position: [6.4, 2.7, 4.4],
    target: [3.3, 1.25, 1.15],
  },
  {
    id: 'weapons',
    label: 'Senjata',
    position: [6.8, 3.2, 2.8],
    target: [2.9, 1.65, -1.2],
  },
  {
    id: 'tower',
    label: 'Menara',
    position: [13.8, 7.2, 9.2],
    target: [17.6, 4.2, -2.9],
  },
  {
    id: 'alchemy',
    label: 'Potion',
    position: [13.2, 3.4, 3.2],
    target: [16.3, 1.15, -1.2],
  },
  {
    id: 'arena',
    label: 'Latihan',
    position: [22.2, 4.6, 8.6],
    target: [21.8, 1.3, 1.7],
  },
  {
    id: 'market',
    label: 'Pasar',
    position: [-20.0, 9.2, 12.6],
    target: [-20.0, 1.2, -0.6],
  },
  {
    id: 'stalls',
    label: 'Kios',
    position: [-18.4, 4.2, 2.8],
    target: [-19.9, 1.45, -4.1],
  },
  {
    id: 'home',
    label: 'Rumah',
    position: [-7.2, 5.2, -10.8],
    target: [-4.1, 2.0, -19.5],
  },
  {
    id: 'farm',
    label: 'Ladang',
    position: [7.8, 5.6, -9.8],
    target: [4.8, 1.6, -18.5],
  },
];

export const LIGHTING_PRESETS: Record<LightingPresetId, LightingPreset> = {
  dusk: {
    id: 'dusk',
    label: 'Senja',
    skyTop: '#161b2f',
    skyBottom: '#6a4035',
    fogColor: '#2d232b',
    fogDensity: 0.0085,
    hemiSky: 0x8ea0c8,
    hemiGround: 0x4b3324,
    hemiIntensity: 0.78,
    keyColor: 0xffb375,
    keyIntensity: 2.15,
    keyPos: [18, 18, 14],
    fillColor: 0x6f8cc9,
    fillIntensity: 0.68,
    rimColor: 0x7aa7e8,
    rimIntensity: 0.92,
    forgeBaseIntensity: 28,
    windowGlow: 1.9,
    lanternGlow: 2.4,
    exposure: 1.08,
    starOpacity: 0.48,
  },
  morning: {
    id: 'morning',
    label: 'Pagi',
    skyTop: '#5b90c2',
    skyBottom: '#f2cfa0',
    fogColor: '#c9bba8',
    fogDensity: 0.0058,
    hemiSky: 0xfff3de,
    hemiGround: 0x6f5a44,
    hemiIntensity: 1.18,
    keyColor: 0xffe4b8,
    keyIntensity: 3.1,
    keyPos: [20, 22, 14],
    fillColor: 0xaad0f5,
    fillIntensity: 0.88,
    rimColor: 0xfff1d6,
    rimIntensity: 0.55,
    forgeBaseIntensity: 16,
    windowGlow: 0.58,
    lanternGlow: 0.92,
    exposure: 1.02,
    starOpacity: 0.0,
  },
  night: {
    id: 'night',
    label: 'Malam',
    skyTop: '#070b17',
    skyBottom: '#18243d',
    fogColor: '#0e1526',
    fogDensity: 0.0098,
    hemiSky: 0x4c689e,
    hemiGround: 0x1c1718,
    hemiIntensity: 0.48,
    keyColor: 0x9bb8eb,
    keyIntensity: 1.2,
    keyPos: [-8, 18, 15],
    fillColor: 0x3b5384,
    fillIntensity: 0.48,
    rimColor: 0x8cb8ff,
    rimIntensity: 0.98,
    forgeBaseIntensity: 36,
    windowGlow: 2.55,
    lanternGlow: 3.15,
    exposure: 1.14,
    starOpacity: 1.0,
  },
};
