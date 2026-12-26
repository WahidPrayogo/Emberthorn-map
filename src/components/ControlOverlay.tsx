import {
  Camera,
  ChevronDown,
  ChevronUp,
  Pause,
  Play,
  RotateCw,
  Sun,
  Moon,
  Sunset,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  CAMERA_PRESETS,
  CameraPresetId,
  LightingPresetId,
} from '../scene/types';

interface ControlOverlayProps {
  activeCamera: CameraPresetId;
  activeLighting: LightingPresetId;
  speed: number;
  autoRotate: boolean;
  audioEnabled: boolean;
  dockOpen: boolean;
  hoverLabel: string | null;
  onToggleDock: () => void;
  onCameraChange: (id: CameraPresetId) => void;
  onLightingChange: (id: LightingPresetId) => void;
  onSpeedChange: (speed: number) => void;
  onToggleAutoRotate: () => void;
  onToggleAudio: () => void;
}

const LIGHTING_OPTIONS: Array<{
  id: LightingPresetId;
  label: string;
  Icon: typeof Sunset;
}> = [
  { id: 'dusk', label: 'Senja', Icon: Sunset },
  { id: 'morning', label: 'Pagi', Icon: Sun },
  { id: 'night', label: 'Malam', Icon: Moon },
];

const SPEED_OPTIONS = [
  { value: 0.5, label: '0.5×' },
  { value: 1, label: '1×' },
  { value: 1.8, label: '1.8×' },
];

export function ControlOverlay({
  activeCamera,
  activeLighting,
  speed,
  autoRotate,
  audioEnabled,
  dockOpen,
  hoverLabel,
  onToggleDock,
  onCameraChange,
  onLightingChange,
  onSpeedChange,
  onToggleAutoRotate,
  onToggleAudio,
}: ControlOverlayProps) {
  const isPaused = speed === 0;

  return (
    <div className="pointer-events-none fixed inset-0 z-10 flex flex-col justify-between">
      {/* Minimal Top-Left Title — Unobstructed center viewport, no pills or glowing dots */}
      <header className="px-6 pt-5 sm:px-8 sm:pt-6">
        <div
          className="inline-block"
          style={{ textShadow: '0 2px 12px rgba(0, 0, 0, 0.65)' }}
        >
          <h1 className="font-display text-2xl font-bold tracking-wide text-[#f6eee2] sm:text-[26px]">
            Pandai Besi Emberthorn
          </h1>
          <p className="mt-0.5 text-xs tracking-wide text-[#d4c4b0]/90">
            {hoverLabel
              ? `${hoverLabel} · Klik untuk fokus`
              : 'Diorama 3D Medieval Fantasi · Klik stasiun untuk fokus'}
          </p>
        </div>
      </header>

      {/* Unified Collapsible Bottom Dock — Zero side-panel occlusion, no backdrop-blur over WebGL */}
      <div className="flex flex-col items-center px-3 pb-4 sm:pb-5">
        <button
          type="button"
          onClick={onToggleDock}
          className="pointer-events-auto btn-ui mb-2 flex items-center gap-1.5 rounded-t-lg rounded-b-sm border border-[#e6cfa8]/18 bg-[rgba(22,17,14,0.88)] px-3.5 py-1.5 text-xs font-medium text-[#e7d9c6] hover:bg-[rgba(38,29,23,0.94)] focus-visible:outline-2 focus-visible:outline-[#e09145]"
          aria-expanded={dockOpen}
          title="Tekan H untuk sembunyikan/tampilkan kontrol"
        >
          {dockOpen ? (
            <>
              <ChevronDown className="h-3.5 w-3.5" />
              <span className="whitespace-nowrap">Sembunyikan Kontrol</span>
            </>
          ) : (
            <>
              <ChevronUp className="h-3.5 w-3.5" />
              <span className="whitespace-nowrap">Tampilkan Kontrol</span>
            </>
          )}
        </button>

        <div
          className={`dock-transition w-full max-w-[min(1360px,98vw)] ${
            dockOpen
              ? 'pointer-events-auto translate-y-0 opacity-100'
              : 'pointer-events-none translate-y-24 opacity-0'
          }`}
        >
          <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-2 rounded-xl border border-[#e6cfa8]/16 bg-[rgba(20,16,13,0.9)] px-3 py-2 shadow-[0_12px_36px_rgba(0,0,0,0.48)] xl:flex-nowrap xl:justify-between">
            {/* Camera Viewpoints */}
            <div className="flex max-w-full items-center gap-1.5 overflow-x-auto">
              <Camera className="mr-0.5 hidden h-3.5 w-3.5 shrink-0 text-[#c99b5d] sm:block" />
              <div className="flex items-center gap-0.5 rounded-lg bg-[#2c231c]/75 p-0.5">
                {CAMERA_PRESETS.map((preset) => {
                  const active = activeCamera === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => onCameraChange(preset.id)}
                      className={`btn-ui whitespace-nowrap shrink-0 rounded-md px-2 py-1 text-[11px] font-medium xl:px-2.5 xl:text-xs ${
                        active
                          ? 'bg-[#c9742e] text-[#fff8f0]'
                          : 'text-[#d8c8b4] hover:bg-[#3d3026] hover:text-[#f8efe3]'
                      }`}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="hidden h-5 w-px bg-[#e6cfa8]/14 sm:block" />

            {/* Time of Day / Lighting Presets */}
            <div className="flex items-center gap-1 rounded-lg bg-[#2c231c]/75 p-0.5">
              {LIGHTING_OPTIONS.map(({ id, label, Icon }) => {
                const active = activeLighting === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => onLightingChange(id)}
                    className={`btn-ui flex items-center gap-1 whitespace-nowrap shrink-0 rounded-md px-2.5 py-1 text-xs font-medium ${
                      active
                        ? 'bg-[#3f506b] text-[#f5f0e8]'
                        : 'text-[#d8c8b4] hover:bg-[#3d3026] hover:text-[#f8efe3]'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>

            <div className="hidden h-5 w-px bg-[#e6cfa8]/14 sm:block" />

            {/* Speed, Pause, Auto-Rotate, Audio */}
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => onSpeedChange(isPaused ? 1 : 0)}
                className="btn-ui flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-[#e6cfa8]/16 bg-[#2c231c]/80 text-[#efe3d2] hover:bg-[#3d3026]"
                title={isPaused ? 'Lanjutkan animasi' : 'Jeda animasi'}
                aria-label={isPaused ? 'Lanjutkan animasi' : 'Jeda animasi'}
              >
                {isPaused ? (
                  <Play className="h-3.5 w-3.5" />
                ) : (
                  <Pause className="h-3.5 w-3.5" />
                )}
              </button>

              <div className="flex items-center gap-0.5 rounded-lg bg-[#2c231c]/75 p-0.5">
                {SPEED_OPTIONS.map((opt) => {
                  const active = !isPaused && Math.abs(speed - opt.value) < 0.05;
                  return (
                    <button
                      key={opt.label}
                      type="button"
                      onClick={() => onSpeedChange(opt.value)}
                      className={`btn-ui whitespace-nowrap shrink-0 rounded-md px-2 py-1 text-xs font-medium tabular-nums ${
                        active
                          ? 'bg-[#c9742e] text-[#fff8f0]'
                          : 'text-[#d8c8b4] hover:bg-[#3d3026] hover:text-[#f8efe3]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={onToggleAutoRotate}
                className={`btn-ui flex h-7 w-7 shrink-0 items-center justify-center rounded-md border ${
                  autoRotate
                    ? 'border-[#c9742e] bg-[#c9742e] text-[#fff8f0]'
                    : 'border-[#e6cfa8]/16 bg-[#2c231c]/80 text-[#d8c8b4] hover:bg-[#3d3026]'
                }`}
                title="Putar kamera otomatis"
                aria-label="Putar kamera otomatis"
              >
                <RotateCw className="h-3.5 w-3.5" />
              </button>

              <button
                type="button"
                onClick={onToggleAudio}
                className={`btn-ui flex h-7 w-7 shrink-0 items-center justify-center rounded-md border ${
                  audioEnabled
                    ? 'border-[#c9742e] bg-[#c9742e] text-[#fff8f0]'
                    : 'border-[#e6cfa8]/16 bg-[#2c231c]/80 text-[#d8c8b4] hover:bg-[#3d3026]'
                }`}
                title={audioEnabled ? 'Matikan suara tempa' : 'Nyalakan suara tempa'}
                aria-label={audioEnabled ? 'Matikan suara tempa' : 'Nyalakan suara tempa'}
              >
                {audioEnabled ? (
                  <Volume2 className="h-3.5 w-3.5" />
                ) : (
                  <VolumeX className="h-3.5 w-3.5" />
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
