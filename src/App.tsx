import { useCallback, useEffect, useRef, useState } from 'react';
import { ControlOverlay } from './components/ControlOverlay';
import { createDiorama } from './scene/createDiorama';
import {
  CameraPresetId,
  LightingPresetId,
  SceneController,
} from './scene/types';

export default function App() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const controllerRef = useRef<SceneController | null>(null);

  const [activeCamera, setActiveCamera] = useState<CameraPresetId>('overview');
  const [activeLighting, setActiveLighting] = useState<LightingPresetId>('dusk');
  const [speed, setSpeed] = useState<number>(1);
  const [autoRotate, setAutoRotate] = useState<boolean>(false);
  const [audioEnabled, setAudioEnabled] = useState<boolean>(false);
  const [dockOpen, setDockOpen] = useState<boolean>(true);
  const [hoverLabel, setHoverLabel] = useState<string | null>(null);
  const [webglFailed, setWebglFailed] = useState<boolean>(false);

  useEffect(() => {
    const el = mountRef.current;
    if (!el) return;

    const controller = createDiorama(el, {
      onFocusChange: (preset) => {
        setActiveCamera(preset);
      },
      onHoverChange: (label) => {
        setHoverLabel(label);
      },
      onWebGLUnavailable: () => {
        setWebglFailed(true);
      },
    });
    controllerRef.current = controller;

    return () => {
      controller.dispose();
      controllerRef.current = null;
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'h' || e.key === 'H') {
        setDockOpen((prev) => !prev);
      } else if (e.key === 'r' || e.key === 'R') {
        controllerRef.current?.resetView();
      } else if (e.key === ' ') {
        e.preventDefault();
        setSpeed((prev) => {
          const next = prev === 0 ? 1 : 0;
          controllerRef.current?.setSpeed(next);
          return next;
        });
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleCameraChange = useCallback((id: CameraPresetId) => {
    setActiveCamera(id);
    controllerRef.current?.setCameraPreset(id);
  }, []);

  const handleLightingChange = useCallback((id: LightingPresetId) => {
    setActiveLighting(id);
    controllerRef.current?.setLightingPreset(id);
  }, []);

  const handleSpeedChange = useCallback((nextSpeed: number) => {
    setSpeed(nextSpeed);
    controllerRef.current?.setSpeed(nextSpeed);
  }, []);

  const handleToggleAutoRotate = useCallback(() => {
    setAutoRotate((prev) => {
      const next = !prev;
      controllerRef.current?.setAutoRotate(next);
      return next;
    });
  }, []);

  const handleToggleAudio = useCallback(() => {
    setAudioEnabled((prev) => {
      const result = controllerRef.current?.setAudioEnabled(!prev) ?? false;
      return result;
    });
  }, []);

  return (
    <main className="relative h-screen w-screen overflow-hidden bg-[#14110f]">
      {/* Isolated WebGL canvas mount outside React HUD siblings */}
      <div
        ref={mountRef}
        className="h-full w-full cursor-grab active:cursor-grabbing"
        aria-label="Diorama 3D toko pandai besi medieval fantasi"
      />

      {webglFailed ? (
        <div className="fixed inset-0 z-20 flex items-center justify-center bg-[#14110f] px-6 text-center">
          <div className="max-w-md rounded-xl border border-[#e6cfa8]/20 bg-[#1e1814] p-6">
            <h2 className="font-display text-xl font-bold text-[#f6eee2]">
              WebGL Tidak Tersedia
            </h2>
            <p className="mt-2 text-sm text-[#cbb8a0]">
              Perangkat atau browser ini tidak mendukung rendering 3D WebGL.
              Aktifkan akselerasi perangkat keras untuk melihat diorama pandai besi.
            </p>
          </div>
        </div>
      ) : (
        <ControlOverlay
          activeCamera={activeCamera}
          activeLighting={activeLighting}
          speed={speed}
          autoRotate={autoRotate}
          audioEnabled={audioEnabled}
          dockOpen={dockOpen}
          hoverLabel={hoverLabel}
          onToggleDock={() => setDockOpen((v) => !v)}
          onCameraChange={handleCameraChange}
          onLightingChange={handleLightingChange}
          onSpeedChange={handleSpeedChange}
          onToggleAutoRotate={handleToggleAutoRotate}
          onToggleAudio={handleToggleAudio}
        />
      )}
    </main>
  );
}
