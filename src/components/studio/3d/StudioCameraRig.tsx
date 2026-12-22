import { forwardRef, useImperativeHandle, useRef } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";

export type CameraPresetId = "atelier" | "front" | "left" | "right" | "back" | "top";

/**
 * Upright hand-tied bouquet camera framing (plinth y=0.0, top spires y~3.0):
 * Default camera is a crisp front three-quarter perspective showing the full
 * standing silhouette from exposed stems & satin bow up to the floral crown.
 */
export const CAMERA_PRESETS: Record<
  CameraPresetId,
  { label: string; pos: [number, number, number]; target: [number, number, number] }
> = {
  atelier: { label: "3/4 View", pos: [2.25, 1.92, 5.05], target: [0, 1.48, 0] },
  front: { label: "Front", pos: [0, 1.72, 5.35], target: [0, 1.48, 0] },
  left: { label: "Left", pos: [-5.15, 1.85, 0.25], target: [0, 1.48, 0] },
  right: { label: "Right", pos: [5.15, 1.85, 0.25], target: [0, 1.48, 0] },
  back: { label: "Back", pos: [0, 1.88, -5.35], target: [0, 1.48, 0] },
  top: { label: "Top", pos: [0.08, 5.05, 1.95], target: [0, 1.68, 0] },
};

export interface StudioCameraRigHandle {
  setPreset: (presetId: CameraPresetId) => void;
  rotateStep: (deltaAzimuthRad: number) => void;
  zoomStep: (factor: number) => void;
  resetView: () => void;
}

interface StudioCameraRigProps {
  isSoftwareGl: boolean;
  autoRotate: boolean;
  onAzimuthDegreesChange: (deg: number) => void;
  onPresetClear?: () => void;
}

const _offset = new THREE.Vector3();
const _spherical = new THREE.Spherical();

export const StudioCameraRig = forwardRef<StudioCameraRigHandle, StudioCameraRigProps>(
  ({ isSoftwareGl, autoRotate, onAzimuthDegreesChange, onPresetClear }, ref) => {
    const controlsRef = useRef<OrbitControlsImpl | null>(null);
    const { camera } = useThree();
    const lastReportedDegRef = useRef<number>(-1);

    const transitionRef = useRef<{
      active: boolean;
      pos: THREE.Vector3;
      target: THREE.Vector3;
    }>({
      active: false,
      pos: new THREE.Vector3(...CAMERA_PRESETS.atelier.pos),
      target: new THREE.Vector3(...CAMERA_PRESETS.atelier.target),
    });

    useImperativeHandle(ref, () => ({
      setPreset(presetId: CameraPresetId) {
        const preset = CAMERA_PRESETS[presetId];
        transitionRef.current.pos.set(...preset.pos);
        transitionRef.current.target.set(...preset.target);
        transitionRef.current.active = true;
      },
      rotateStep(deltaAzimuthRad: number) {
        const controls = controlsRef.current;
        if (!controls) return;
        const target = transitionRef.current.active
          ? transitionRef.current.target
          : controls.target;
        const currentPos = transitionRef.current.active
          ? transitionRef.current.pos
          : camera.position;

        _offset.copy(currentPos).sub(target);
        _spherical.setFromVector3(_offset);
        _spherical.theta += deltaAzimuthRad;
        _offset.setFromSpherical(_spherical);

        transitionRef.current.pos.copy(target).add(_offset);
        transitionRef.current.target.copy(target);
        transitionRef.current.active = true;
      },
      zoomStep(factor: number) {
        const controls = controlsRef.current;
        if (!controls) return;
        const target = transitionRef.current.active
          ? transitionRef.current.target
          : controls.target;
        const currentPos = transitionRef.current.active
          ? transitionRef.current.pos
          : camera.position;

        _offset.copy(currentPos).sub(target).multiplyScalar(factor);
        const len = THREE.MathUtils.clamp(_offset.length(), 2.8, 8.8);
        _offset.setLength(len).add(target);

        transitionRef.current.pos.copy(_offset);
        transitionRef.current.target.copy(target);
        transitionRef.current.active = true;
      },
      resetView() {
        const preset = CAMERA_PRESETS.atelier;
        transitionRef.current.pos.set(...preset.pos);
        transitionRef.current.target.set(...preset.target);
        transitionRef.current.active = true;
      },
    }));

    useFrame((_, delta) => {
      const controls = controlsRef.current;
      if (!controls) return;
      const dt = Math.min(delta, 0.08);

      if (transitionRef.current.active) {
        const lambda = 7.5;
        camera.position.x = THREE.MathUtils.damp(
          camera.position.x,
          transitionRef.current.pos.x,
          lambda,
          dt
        );
        camera.position.y = THREE.MathUtils.damp(
          camera.position.y,
          transitionRef.current.pos.y,
          lambda,
          dt
        );
        camera.position.z = THREE.MathUtils.damp(
          camera.position.z,
          transitionRef.current.pos.z,
          lambda,
          dt
        );
        controls.target.x = THREE.MathUtils.damp(
          controls.target.x,
          transitionRef.current.target.x,
          lambda,
          dt
        );
        controls.target.y = THREE.MathUtils.damp(
          controls.target.y,
          transitionRef.current.target.y,
          lambda,
          dt
        );
        controls.target.z = THREE.MathUtils.damp(
          controls.target.z,
          transitionRef.current.target.z,
          lambda,
          dt
        );

        const remaining =
          camera.position.distanceTo(transitionRef.current.pos) +
          controls.target.distanceTo(transitionRef.current.target);

        if (remaining < 0.015) {
          camera.position.copy(transitionRef.current.pos);
          controls.target.copy(transitionRef.current.target);
          transitionRef.current.active = false;
        }
        controls.update();
      } else if (autoRotate && isSoftwareGl) {
        _offset.copy(camera.position).sub(controls.target);
        _spherical.setFromVector3(_offset);
        _spherical.theta += dt * 0.45;
        _offset.setFromSpherical(_spherical);
        camera.position.copy(controls.target).add(_offset);
        controls.update();
      }

      _offset.copy(camera.position).sub(controls.target);
      const rawDeg =
        ((Math.atan2(_offset.x, _offset.z) * 180) / Math.PI + 360) % 360;
      const roundedDeg = Math.round(rawDeg);
      if (Math.abs(roundedDeg - lastReportedDegRef.current) >= 2) {
        lastReportedDegRef.current = roundedDeg;
        onAzimuthDegreesChange(roundedDeg);
      }
    });

    return (
      <OrbitControls
        ref={controlsRef}
        makeDefault
        target={CAMERA_PRESETS.atelier.target}
        enableDamping={!isSoftwareGl}
        dampingFactor={0.075}
        enablePan={false}
        enableZoom={true}
        minDistance={2.8}
        maxDistance={8.8}
        minPolarAngle={0.14}
        maxPolarAngle={Math.PI * 0.64}
        minAzimuthAngle={-Infinity}
        maxAzimuthAngle={Infinity}
        autoRotate={autoRotate && !isSoftwareGl}
        autoRotateSpeed={1.35}
        onStart={() => {
          transitionRef.current.active = false;
          onPresetClear?.();
        }}
      />
    );
  }
);

StudioCameraRig.displayName = "StudioCameraRig";
