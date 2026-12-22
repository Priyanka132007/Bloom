import React, { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";

interface FloatingPetals3DProps {
  enabled: boolean;
  count?: number;
  tintHex?: string;
}

const _dummy = new THREE.Object3D();

export const FloatingPetals3D: React.FC<FloatingPetals3DProps> = ({
  enabled,
  count = 22,
  tintHex = "#f4cad4",
}) => {
  const meshRef = useRef<THREE.InstancedMesh | null>(null);

  const petalGeo = useMemo(() => {
    const geo = new THREE.PlaneGeometry(0.11, 0.14, 3, 4);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const u = x / 0.055;
      const v = (y + 0.07) / 0.14;
      const taper = Math.sin(Math.pow(THREE.MathUtils.clamp(v, 0, 1), 0.55) * Math.PI);
      const cup = (1 - u * u) * 0.02 + Math.sin(v * Math.PI) * 0.015;
      pos.setXYZ(i, x * (0.25 + 0.75 * taper), y, cup);
    }
    pos.needsUpdate = true;
    geo.computeVertexNormals();
    return geo;
  }, []);

  const seeds = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        radius: 1.15 + ((i * 37) % 100) / 100 * 1.1,
        angleOffset: (i / count) * Math.PI * 2,
        heightOffset: 0.4 + ((i * 53) % 100) / 100 * 2.8,
        speed: 0.12 + ((i * 19) % 100) / 100 * 0.16,
        bobAmp: 0.14 + ((i * 29) % 100) / 100 * 0.22,
        rotSpeed: 0.45 + ((i * 17) % 100) / 100 * 0.6,
        scale: 0.68 + ((i * 41) % 100) / 100 * 0.62,
      })),
    [count]
  );

  useFrame(({ clock }) => {
    const inst = meshRef.current;
    if (!inst) return;
    if (!enabled) {
      inst.visible = false;
      return;
    }
    inst.visible = true;
    const t = clock.getElapsedTime();

    for (let i = 0; i < count; i++) {
      const s = seeds[i];
      const ang = s.angleOffset + t * s.speed * 0.42;
      const x = Math.cos(ang) * s.radius;
      const z = Math.sin(ang) * s.radius;
      const fall = ((s.heightOffset - t * s.speed * 0.7) % 3.2 + 3.2) % 3.2 + 0.35;
      const y = fall + Math.sin(t * 1.1 + i) * s.bobAmp;

      _dummy.position.set(x, y, z);
      _dummy.rotation.set(
        t * s.rotSpeed * 0.6 + i,
        ang + t * s.rotSpeed * 0.3,
        Math.sin(t + i) * 0.8
      );
      _dummy.scale.setScalar(s.scale);
      _dummy.updateMatrix();
      inst.setMatrixAt(i, _dummy.matrix);
    }
    inst.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh
      ref={meshRef}
      args={[petalGeo, undefined, count]}
      frustumCulled={false}
    >
      <meshPhysicalMaterial
        color={tintHex}
        roughness={0.55}
        metalness={0}
        sheen={0.5}
        sheenColor="#ffffff"
        transparent
        opacity={0.78}
        side={THREE.DoubleSide}
      />
    </instancedMesh>
  );
};
