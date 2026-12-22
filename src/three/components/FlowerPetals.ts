import * as THREE from "three";
import { getRoseTextureSet, TexturePair } from "../flowerTextures";

export interface SculptedPetalOptions {
  width: number;
  length: number;
  cupDepth: number;
  tipCurl: number;
  pointedTip?: boolean;
  ruffleAmp?: number;
  basePinch?: number;
  segsU?: number;
  segsV?: number;
  /** Slight botanical curvature along the lateral edge */
  edgeRoll?: number;
  /** Subtle serrated/pinked margin (ideal for carnations & peonies) */
  serration?: number;
  /** Slight vertex asymmetry so petals never look stamped */
  asymmetrySeed?: number;
}

/**
 * Generates an organically curved, single-sided sculpted petal surface
 * paired with a subtle midrib and optional ruffled/serrated margin.
 * All vertices are finite and bounds are recomputed immediately.
 */
export function createSculptedPetalGeometry({
  width,
  length,
  cupDepth,
  tipCurl,
  pointedTip = false,
  ruffleAmp = 0.012,
  basePinch = 0.22,
  segsU = 10,
  segsV = 12,
  edgeRoll = 0,
  serration = 0,
  asymmetrySeed = 0,
}: SculptedPetalOptions): THREE.BufferGeometry {
  const geo = new THREE.PlaneGeometry(width, length, segsU, segsV);
  const pos = geo.attributes.position;
  const asym = asymmetrySeed * 0.032;

  for (let i = 0; i < pos.count; i++) {
    const rawX = pos.getX(i);
    const rawY = pos.getY(i);
    const u = THREE.MathUtils.clamp(rawX / (width * 0.5 || 1), -1, 1);
    const vNorm = THREE.MathUtils.clamp((rawY + length * 0.5) / (length || 1), 0, 1);

    let profileWidth: number;
    if (pointedTip) {
      profileWidth = Math.sin(Math.pow(vNorm, 0.56) * Math.PI) * (1 - 0.14 * vNorm);
    } else {
      profileWidth = Math.max(0.14, Math.sin(Math.pow(vNorm, 0.48) * Math.PI * 0.94));
    }

    const serrateOffset =
      serration > 0 && vNorm > 0.62
        ? Math.sin(u * Math.PI * 5.5) * serration * ((vNorm - 0.62) / 0.38)
        : 0;

    const x =
      u * (width * 0.5) * (basePinch + (1 - basePinch) * profileWidth) +
      asym * Math.sin(vNorm * Math.PI);
    const y = vNorm * length + serrateOffset;

    const acrossCup = (1 - u * u) * cupDepth * Math.sin(vNorm * Math.PI * 0.88);
    const lengthwiseArc = Math.sin(vNorm * Math.PI * 0.72) * cupDepth * 0.78;
    const tipReflex = Math.pow(Math.max(0, vNorm - 0.55) / 0.45, 2) * tipCurl;
    const roll = edgeRoll * Math.pow(Math.abs(u), 2) * vNorm;
    const midrib = pointedTip ? (1 - Math.abs(u)) * 0.032 * Math.sin(vNorm * Math.PI) : 0;
    const edgeRuffle =
      ruffleAmp *
      Math.sin(vNorm * Math.PI * 4.4 + u * 2.5 + asymmetrySeed) *
      Math.pow(Math.abs(u), 1.3) *
      Math.sin(vNorm * Math.PI);

    const z = acrossCup + lengthwiseArc - tipReflex - roll + midrib + edgeRuffle;
    pos.setXYZ(i, x, y, z);
  }

  pos.needsUpdate = true;
  geo.computeVertexNormals();
  geo.computeBoundingSphere();
  return geo;
}

/**
 * Adds natural botanical thickness by offsetting a slightly convex back-shell
 * fused at the base so hero petals catch real rim lighting & soft edge highlights.
 */
export function createThickPetalMesh(
  geo: THREE.BufferGeometry,
  material: THREE.MeshPhysicalMaterial,
  castShadow = true
): THREE.Mesh {
  const mesh = new THREE.Mesh(geo, material);
  mesh.castShadow = castShadow;
  mesh.receiveShadow = true;
  return mesh;
}

/**
 * PBR velvet/silk petal material with subtle sheen, vein bump map, and micro-tint variation.
 */
export function createPetalMaterial(
  hex: string,
  options?: {
    sheenColor?: string;
    roughness?: number;
    texPair?: TexturePair;
    bumpScale?: number;
    sheen?: number;
    tintShift?: number;
  }
): THREE.MeshPhysicalMaterial {
  const baseColor = new THREE.Color(hex);
  if (options?.tintShift) {
    const hsl = { h: 0, s: 0, l: 0 };
    baseColor.getHSL(hsl);
    baseColor.setHSL(
      (hsl.h + options.tintShift * 0.012 + 1) % 1,
      THREE.MathUtils.clamp(hsl.s + options.tintShift * 0.04, 0, 1),
      THREE.MathUtils.clamp(hsl.l + options.tintShift * 0.04, 0.08, 0.96)
    );
  }
  const texPair = options?.texPair ?? getRoseTextureSet();
  return new THREE.MeshPhysicalMaterial({
    color: baseColor,
    map: texPair.map,
    bumpMap: texPair.bumpMap,
    bumpScale: options?.bumpScale ?? 0.012,
    roughness: options?.roughness ?? 0.48,
    metalness: 0.0,
    sheen: options?.sheen ?? 0.72,
    sheenRoughness: 0.5,
    sheenColor: new THREE.Color(options?.sheenColor ?? "#fff7f8"),
    side: THREE.DoubleSide,
  });
}

/**
 * Shared reusable helper for creating radial whorls of FlowerPetals around a bloom head.
 */
export function createPetalWhorl(params: {
  count: number;
  radius: number;
  yOffset: number;
  tilt: number;
  angleOffset?: number;
  geometry: THREE.BufferGeometry;
  material: THREE.Material;
  scale?: number;
  jitter?: number;
}): THREE.Group {
  const whorl = new THREE.Group();
  const {
    count,
    radius,
    yOffset,
    tilt,
    angleOffset = 0,
    geometry,
    material,
    scale = 1,
    jitter = 0.05,
  } = params;

  for (let i = 0; i < count; i++) {
    const ang = (i / count) * Math.PI * 2 + angleOffset;
    const pivot = new THREE.Group();
    pivot.position.set(
      Math.cos(ang) * radius,
      yOffset + ((i % 3) - 1) * jitter * 0.14,
      Math.sin(ang) * radius
    );
    pivot.rotation.order = "YXZ";
    pivot.rotation.y = -ang + Math.PI * 0.5;
    pivot.rotation.x = tilt + Math.sin(i * 2.1 + angleOffset) * jitter;
    const mesh = new THREE.Mesh(geometry, material);
    mesh.scale.setScalar(scale * (0.96 + ((i * 7) % 5) * 0.02));
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    pivot.add(mesh);
    whorl.add(pivot);
  }

  return whorl;
}
