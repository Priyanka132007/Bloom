import React, { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Canvas } from "@react-three/fiber";
import {
  ChevronDown,
  ChevronUp,
  Compass,
  Flower2,
  Loader2,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  Volume2,
  VolumeX,
  Wind,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { BouquetConfiguration } from "../../types/bloomtn";
import { REF_BOUQUET_IMAGE, STUDIO_MOODS } from "../../data/catalog";
import { ambientSound } from "../../utils/ambientSound";
import { StudioLightingAndStage } from "./3d/StudioLightingAndStage";
import { BouquetModel3D } from "./3d/BouquetModel3D";
import {
  CAMERA_PRESETS,
  CameraPresetId,
  StudioCameraRig,
  StudioCameraRigHandle,
} from "./3d/StudioCameraRig";

export interface Bouquet3DViewerProps {
  config: BouquetConfiguration;
  compact?: boolean;
  defaultAutoRotate?: boolean;
  showcaseMode?: boolean;
  onToggleShowcase?: () => void;
}

export const Bouquet3DViewer: React.FC<Bouquet3DViewerProps> = ({
  config,
  compact = false,
  defaultAutoRotate = false,
  showcaseMode = false,
  onToggleShowcase,
}) => {
  const cameraRigRef = useRef<StudioCameraRigHandle | null>(null);

  const [activePreset, setActivePreset] = useState<CameraPresetId | null>("atelier");
  const [autoRotate, setAutoRotate] = useState(defaultAutoRotate);
  const [livingMotion, setLivingMotion] = useState(() => {
    if (typeof window === "undefined") return true;
    return !window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  });
  const [bloomingPulse, setBloomingPulse] = useState(false);
  const [soundOn, setSoundOn] = useState(false);
  const [dockOpen, setDockOpen] = useState(!compact);
  const [azimuthDeg, setAzimuthDeg] = useState(24);
  const [isPreparingModels, setIsPreparingModels] = useState(false);
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  const activeMood = useMemo(
    () => STUDIO_MOODS.find((m) => m.id === config.mood) ?? STUDIO_MOODS[0],
    [config.mood]
  );
  const isEveningMood = config.mood === "evening";

  useEffect(() => {
    return () => {
      ambientSound.stop();
    };
  }, []);

  const isSoftwareGl = useMemo(() => {
    try {
      const probeCanvas = document.createElement("canvas");
      const gl = probeCanvas.getContext("webgl2");
      if (!gl) return true;
      const ext = gl.getExtension("WEBGL_debug_renderer_info");
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param));
      gl.getExtension("WEBGL_lose_context")?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    } catch {
      return true;
    }
  }, []);

  const handleSelectPreset = (presetId: CameraPresetId) => {
    setActivePreset(presetId);
    cameraRigRef.current?.setPreset(presetId);
  };

  const handleToggleSound = () => {
    if (soundOn) {
      ambientSound.stop();
      setSoundOn(false);
    } else {
      ambientSound.start();
      setSoundOn(true);
    }
  };

  const handleResetView = () => {
    setAutoRotate(false);
    setActivePreset("atelier");
    cameraRigRef.current?.resetView();
  };

  const handleLoadingChange = useCallback((loading: boolean) => {
    setIsPreparingModels(loading);
  }, []);

  const cardData = useMemo(
    () => ({
      occasion: config.decorations.cardOccasion,
      recipient: config.decorations.recipientName,
      sender: config.decorations.senderName,
      message: config.decorations.personalizedMessage,
    }),
    [
      config.decorations.cardOccasion,
      config.decorations.recipientName,
      config.decorations.senderName,
      config.decorations.personalizedMessage,
    ]
  );

  if (webglUnavailable) {
    return (
      <div
        className="canvas3d-shell"
        style={{
          backgroundColor: activeMood.bgHex,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: "1.5rem",
          textAlign: "center",
          gap: "0.75rem",
        }}
      >
        <img
          src={REF_BOUQUET_IMAGE}
          alt="Luxury upright bouquet preview"
          referrerPolicy="no-referrer"
          style={{ width: 220, height: 270, objectFit: "cover", borderRadius: 12 }}
        />
        <p className="font-serif" style={{ fontSize: "1.35rem", margin: 0, color: isEveningMood ? "#F7F3EB" : "#292725" }}>
          3D Preview Paused on This Device
        </p>
        <p style={{ fontSize: "0.85rem", maxWidth: "34ch", margin: 0, color: isEveningMood ? "rgba(247,243,235,0.78)" : "#5c5350" }}>
          Your stem selection, wrapping, and live price summary continue updating seamlessly.
        </p>
      </div>
    );
  }

  return (
    <div className="canvas3d-shell" style={{ backgroundColor: activeMood.bgHex }}>
      <Canvas
        shadows={!isSoftwareGl}
        dpr={isSoftwareGl ? 1 : [1, 2]}
        camera={{
          fov: 38,
          near: 0.1,
          far: 55,
          position: CAMERA_PRESETS.atelier.pos,
        }}
        gl={{
          antialias: !isSoftwareGl,
          powerPreference: "high-performance",
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.06,
        }}
        onCreated={({ gl }) => {
          gl.outputColorSpace = THREE.SRGBColorSpace;
          const canvasEl = gl.domElement;
          canvasEl.addEventListener("webglcontextlost", (e) => {
            e.preventDefault();
            setWebglUnavailable(true);
          });
          canvasEl.addEventListener("webglcontextrestored", () => {
            setWebglUnavailable(false);
          });
        }}
        style={{ width: "100%", height: "100%", cursor: "grab" }}
      >
        <StudioLightingAndStage
          isSoftwareGl={isSoftwareGl}
          showCard={config.decorations.greetingCard}
          cardData={cardData}
          moodId={config.mood}
        />

        <Suspense fallback={null}>
          <BouquetModel3D
            config={config}
            onLoadingChange={handleLoadingChange}
            livingMotion={livingMotion}
            bloomingPulse={bloomingPulse}
          />
        </Suspense>

        <StudioCameraRig
          ref={cameraRigRef}
          isSoftwareGl={isSoftwareGl}
          autoRotate={autoRotate}
          onAzimuthDegreesChange={setAzimuthDeg}
          onPresetClear={() => setActivePreset(null)}
        />
      </Canvas>

      {/* Top HUD */}
      <div className="canvas3d-hud-top">
        <div className="canvas3d-hud-left">
          <span className="canvas3d-badge">
            <Compass size={13} color="#713D4C" />
            360° · {azimuthDeg}°
          </span>
          {!compact && (
            <span
              className="canvas3d-hint"
              style={{ color: isEveningMood ? "rgba(247,243,235,0.86)" : "#5c5350" }}
            >
              Drag to orbit · Scroll to zoom
            </span>
          )}
        </div>

        <div className="canvas3d-hud-right">
          {isPreparingModels && (
            <span className="canvas3d-badge">
              <Loader2 size={13} />
              Updating stems...
            </span>
          )}

          {onToggleShowcase && (
            <button
              type="button"
              className="canvas3d-badge"
              onClick={onToggleShowcase}
              title={showcaseMode ? "Exit showcase view" : "Fullscreen showcase"}
              style={{ cursor: "pointer" }}
            >
              {showcaseMode ? <Minimize2 size={13} /> : <Maximize2 size={13} />}
              {showcaseMode ? "Exit Showcase" : "Showcase"}
            </button>
          )}
        </div>
      </div>

      {/* Collapsible Bottom Control Dock (Zero backdrop-filter over WebGL) */}
      <div className="canvas3d-dock">
        <button
          type="button"
          className="canvas3d-dock-toggle"
          onClick={() => setDockOpen((prev) => !prev)}
        >
          {dockOpen ? <ChevronDown size={12} /> : <ChevronUp size={12} />}
          {dockOpen ? "Hide Controls" : "Show Controls"}
        </button>

        {dockOpen && (
          <div className="canvas3d-dock-bar">
            {(Object.keys(CAMERA_PRESETS) as CameraPresetId[]).map((presetKey) => (
              <button
                key={presetKey}
                type="button"
                onClick={() => handleSelectPreset(presetKey)}
                className={`dock-btn ${activePreset === presetKey ? "active" : ""}`}
              >
                {CAMERA_PRESETS[presetKey].label}
              </button>
            ))}

            <span className="dock-sep" aria-hidden="true" />

            <button
              type="button"
              onClick={() => {
                setActivePreset(null);
                cameraRigRef.current?.rotateStep(-Math.PI / 4);
              }}
              aria-label="Rotate left"
              className="dock-btn"
            >
              <RotateCcw size={14} />
            </button>
            <button
              type="button"
              onClick={() => {
                setActivePreset(null);
                cameraRigRef.current?.rotateStep(Math.PI / 4);
              }}
              aria-label="Rotate right"
              className="dock-btn"
            >
              <RotateCw size={14} />
            </button>
            <button
              type="button"
              onClick={() => cameraRigRef.current?.zoomStep(0.84)}
              aria-label="Zoom in"
              className="dock-btn"
            >
              <ZoomIn size={14} />
            </button>
            <button
              type="button"
              onClick={() => cameraRigRef.current?.zoomStep(1.18)}
              aria-label="Zoom out"
              className="dock-btn"
            >
              <ZoomOut size={14} />
            </button>

            <span className="dock-sep" aria-hidden="true" />

            <button
              type="button"
              onClick={() => setAutoRotate((p) => !p)}
              className={`dock-btn ${autoRotate ? "active-sage" : ""}`}
            >
              {autoRotate ? <Pause size={12} /> : <Play size={12} />}
              Auto
            </button>
            <button
              type="button"
              onClick={() => setLivingMotion((p) => !p)}
              title="Toggle breeze, leaf & ribbon animation"
              className={`dock-btn ${livingMotion ? "active-sage" : ""}`}
            >
              <Wind size={12} />
              Breeze
            </button>
            <button
              type="button"
              onClick={() => {
                setLivingMotion(true);
                setBloomingPulse((p) => !p);
              }}
              title="Toggle optional flower blooming pulse animation"
              className={`dock-btn ${bloomingPulse && livingMotion ? "active" : ""}`}
            >
              <Flower2 size={12} />
              Bloom
            </button>
            <button
              type="button"
              onClick={handleToggleSound}
              title="Toggle optional ambient botanical sound"
              className={`dock-btn ${soundOn ? "active" : ""}`}
            >
              {soundOn ? <Volume2 size={13} /> : <VolumeX size={13} />}
            </button>
            <button type="button" onClick={handleResetView} className="dock-btn">
              Reset
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
