import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { BouquetConfiguration } from "../../../types/bloomtn";
import { ensureSpeciesReady } from "../../../three/flowerAssetLoader";
import { buildBouquetArrangement } from "../../../three/components/BouquetArrangement";
import { disposeObject3D } from "../../../three/flowerBuilders";
import { FloatingPetals3D } from "../../../three/FloatingPetals3D";

interface BouquetModel3DProps {
  config: BouquetConfiguration;
  onLoadingChange: (loading: boolean) => void;
  livingMotion?: boolean;
  bloomingPulse?: boolean;
}

export const BouquetModel3D: React.FC<BouquetModel3DProps> = ({
  config,
  onLoadingChange,
  livingMotion = true,
  bloomingPulse = false,
}) => {
  const [bouquetGroup, setBouquetGroup] = useState<THREE.Group | null>(null);
  const currentGroupRef = useRef<THREE.Group | null>(null);
  const requestSeqRef = useRef(0);
  const bloomProgressRef = useRef(0.84);

  const floralHeadRef = useRef<THREE.Object3D | null>(null);
  const leafClusterRef = useRef<THREE.Object3D | null>(null);
  const ribbonTailsRef = useRef<THREE.Object3D | null>(null);
  const ribbonLoopsRef = useRef<THREE.Object3D | null>(null);
  const flowerItemsRef = useRef<THREE.Object3D[]>([]);

  useEffect(() => {
    let active = true;
    const seq = ++requestSeqRef.current;

    const speciesIds = config.flowers
      .filter((f) => f.quantity > 0)
      .map((f) => f.flowerId);

    const buildArrangement = async () => {
      onLoadingChange(true);
      try {
        await ensureSpeciesReady(speciesIds);
        if (!active || seq !== requestSeqRef.current) return;

        const nextGroup = buildBouquetArrangement(config);
        const prevGroup = currentGroupRef.current;
        currentGroupRef.current = nextGroup;

        floralHeadRef.current = nextGroup.getObjectByName("floral_head") ?? null;
        leafClusterRef.current = nextGroup.getObjectByName("leaf_cluster") ?? null;
        ribbonTailsRef.current = nextGroup.getObjectByName("ribbon_tails") ?? null;
        ribbonLoopsRef.current = nextGroup.getObjectByName("ribbon_loops") ?? null;

        const items: THREE.Object3D[] = [];
        floralHeadRef.current?.children.forEach((child) => {
          child.userData.baseRotX = child.rotation.x;
          child.userData.baseRotZ = child.rotation.z;
          items.push(child);
        });
        flowerItemsRef.current = items;

        leafClusterRef.current?.children.forEach((child) => {
          child.userData.baseRotX = child.rotation.x;
          child.userData.baseRotZ = child.rotation.z;
        });

        bloomProgressRef.current = livingMotion ? 0.85 : 1;
        setBouquetGroup(nextGroup);

        if (prevGroup) {
          disposeObject3D(prevGroup);
        }
      } finally {
        if (active && seq === requestSeqRef.current) {
          onLoadingChange(false);
        }
      }
    };

    void buildArrangement();

    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [config, onLoadingChange]);

  useEffect(() => {
    return () => {
      if (currentGroupRef.current) {
        disposeObject3D(currentGroupRef.current);
        currentGroupRef.current = null;
      }
    };
  }, []);

  // Gentle organic breeze, leaf shimmer, ribbon flutter, and smooth blooming addition animation
  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.08);
    const t = clock.getElapsedTime();

    const head = floralHeadRef.current;
    const leaves = leafClusterRef.current;
    const tails = ribbonTailsRef.current;
    const loops = ribbonLoopsRef.current;

    if (livingMotion) {
      bloomProgressRef.current = THREE.MathUtils.damp(
        bloomProgressRef.current,
        1,
        4.0,
        dt
      );
      const pulse = bloomingPulse ? 1 + Math.sin(t * 1.45) * 0.032 : 1 + Math.sin(t * 0.85) * 0.01;
      const s = bloomProgressRef.current * pulse;

      if (head) {
        head.scale.set(s, s, s);
      }

      // Per-flower subtle harmonic movement
      const items = flowerItemsRef.current;
      for (let i = 0; i < items.length; i++) {
        const item = items[i];
        const phase = Number(item.userData.swayPhase ?? i * 0.9);
        item.rotation.z = Number(item.userData.baseRotZ ?? 0) + Math.sin(t * 0.95 + phase) * 0.016;
        item.rotation.x = Number(item.userData.baseRotX ?? 0) + Math.cos(t * 0.72 + phase) * 0.012;
      }

      // Delicate independent leaf & eucalyptus movement
      if (leaves) {
        const lChildren = leaves.children;
        for (let i = 0; i < lChildren.length; i++) {
          const leaf = lChildren[i];
          const phase = Number(leaf.userData.swayPhase ?? i * 1.3);
          leaf.rotation.z = Number(leaf.userData.baseRotZ ?? 0) + Math.sin(t * 1.25 + phase) * 0.024;
          leaf.rotation.x = Number(leaf.userData.baseRotX ?? 0) + Math.cos(t * 0.9 + phase) * 0.015;
        }
      }

      // Soft satin ribbon bow flutter
      if (tails) {
        tails.rotation.z = Math.sin(t * 1.15 + 0.5) * 0.022;
        tails.rotation.x = Math.cos(t * 0.85 + 0.2) * 0.014;
      }
      if (loops) {
        loops.rotation.z = Math.sin(t * 1.05 + 1.1) * 0.012;
      }
    } else {
      if (head) head.scale.set(1, 1, 1);
      flowerItemsRef.current.forEach((item) => {
        item.rotation.z = Number(item.userData.baseRotZ ?? 0);
        item.rotation.x = Number(item.userData.baseRotX ?? 0);
      });
      leaves?.children.forEach((leaf) => {
        leaf.rotation.z = Number(leaf.userData.baseRotZ ?? 0);
        leaf.rotation.x = Number(leaf.userData.baseRotX ?? 0);
      });
      if (tails) tails.rotation.set(0, 0, 0);
      if (loops) loops.rotation.set(0, 0, 0);
    }
  });

  if (!bouquetGroup) return null;

  return (
    <>
      <primitive object={bouquetGroup} />
      <FloatingPetals3D enabled={livingMotion} />
    </>
  );
};
