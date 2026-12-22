import * as THREE from "three";
import { getFoliageTextureSet } from "../flowerTextures";
import { createSculptedPetalGeometry } from "./FlowerPetals";
import { buildBranchStem } from "./FlowerStem";

export function createLeafMaterial(hex = "#4e6b46", roughness = 0.46): THREE.MeshPhysicalMaterial {
  const tex = getFoliageTextureSet();
  return new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(hex),
    map: tex.map,
    bumpMap: tex.bumpMap,
    bumpScale: 0.014,
    roughness,
    metalness: 0.02,
    clearcoat: 0.24,
    clearcoatRoughness: 0.42,
    side: THREE.DoubleSide,
  });
}

/**
 * Sculpted rose / lily / peony botanical leaf attached directly beneath blooms
 * or emerging naturally along upper bouquet stems.
 */
export function buildBotanicalLeafCluster(options: {
  count: number;
  length?: number;
  width?: number;
  hex?: string;
  spreadRadius?: number;
  tilt?: number;
}): THREE.Group {
  const {
    count,
    length = 0.42,
    width = 0.19,
    hex = "#4a6a42",
    spreadRadius = 0.04,
    tilt = 1.05,
  } = options;
  const group = new THREE.Group();
  const leafGeo = createSculptedPetalGeometry({
    width,
    length,
    cupDepth: 0.036,
    tipCurl: 0.075,
    pointedTip: true,
    ruffleAmp: 0.01,
    basePinch: 0.18,
    segsU: 6,
    segsV: 10,
  });
  const mat = createLeafMaterial(hex, 0.44);

  for (let i = 0; i < count; i++) {
    const ang = (i / Math.max(1, count)) * Math.PI * 2 + 0.35;
    const pivot = new THREE.Group();
    pivot.position.set(Math.cos(ang) * spreadRadius, -0.06 - (i % 2) * 0.05, Math.sin(ang) * spreadRadius);
    pivot.rotation.order = "YXZ";
    pivot.rotation.y = -ang + Math.PI * 0.5;
    pivot.rotation.x = tilt + ((i % 3) - 1) * 0.12;
    const leaf = new THREE.Mesh(leafGeo, mat);
    leaf.scale.setScalar(0.88 + (i % 3) * 0.12);
    leaf.castShadow = true;
    leaf.receiveShadow = true;
    pivot.add(leaf);
    group.add(pivot);
  }
  return group;
}

/**
 * Tall silver-dollar eucalyptus branch with opposite rounded cupped leaves
 * extending organically above and outward around the upright hand-tied bouquet.
 */
export function buildEucalyptusBranch(hex = "#6a8169", height = 1.38): THREE.Group {
  const group = new THREE.Group();
  const leafGeo = createSculptedPetalGeometry({
    width: 0.24,
    length: 0.24,
    cupDepth: 0.034,
    tipCurl: 0.03,
    pointedTip: false,
    ruffleAmp: 0.008,
    basePinch: 0.26,
    segsU: 7,
    segsV: 7,
  });
  const leafMat = createLeafMaterial(hex, 0.62);

  const curvePts = [
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0.06, height * 0.36, -0.03),
    new THREE.Vector3(-0.04, height * 0.72, 0.04),
    new THREE.Vector3(0.03, height, -0.02),
  ];
  const stemCurve = new THREE.CatmullRomCurve3(curvePts);
  group.add(buildBranchStem(curvePts, 0.014, "#586d57"));

  const pairs = 7;
  for (let i = 1; i <= pairs; i++) {
    const t = i / (pairs + 0.35);
    const pt = stemCurve.getPoint(t);
    const scale = 1.18 - t * 0.52;
    const rotBase = i * 1.15;

    [-1, 1].forEach((side) => {
      const leaf = new THREE.Mesh(leafGeo, leafMat);
      leaf.scale.setScalar(scale);
      leaf.position.set(
        pt.x + side * Math.cos(rotBase) * 0.032,
        pt.y,
        pt.z + side * Math.sin(rotBase) * 0.032
      );
      leaf.rotation.order = "YXZ";
      leaf.rotation.y = rotBase + (side === 1 ? 0 : Math.PI);
      leaf.rotation.x = 0.78 + t * 0.25;
      leaf.castShadow = true;
      leaf.receiveShadow = true;
      group.add(leaf);
    });
  }

  return group;
}

/**
 * Slender tall botanical leaf accent spears (Italian ruscus / salal / lily leaves)
 * rising between the floral crown and wrapping paper collar.
 */
export function buildFoliageAccentSpray(hex = "#4c6e47", length = 1.18): THREE.Group {
  const group = new THREE.Group();
  const pts = [
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0.04, length * 0.45, 0.02),
    new THREE.Vector3(-0.03, length, -0.04),
  ];
  const curve = new THREE.CatmullRomCurve3(pts);
  group.add(buildBranchStem(pts, 0.012, "#46633f"));

  const bladeGeo = createSculptedPetalGeometry({
    width: 0.17,
    length: 0.42,
    cupDepth: 0.042,
    tipCurl: 0.09,
    pointedTip: true,
    ruffleAmp: 0.01,
    basePinch: 0.16,
    segsU: 6,
    segsV: 10,
  });
  const mat = createLeafMaterial(hex, 0.42);

  for (let i = 1; i <= 5; i++) {
    const t = 0.2 + i * 0.15;
    const pt = curve.getPoint(Math.min(0.98, t));
    const side = i % 2 === 0 ? 1 : -1;
    const leaf = new THREE.Mesh(bladeGeo, mat);
    leaf.position.copy(pt);
    leaf.scale.setScalar(1.05 - i * 0.1);
    leaf.rotation.order = "YXZ";
    leaf.rotation.y = side * 0.72 + (i * 0.4);
    leaf.rotation.x = 0.56 + i * 0.08;
    leaf.castShadow = true;
    leaf.receiveShadow = true;
    group.add(leaf);
  }

  return group;
}
