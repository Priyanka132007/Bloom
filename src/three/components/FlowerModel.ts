import * as THREE from "three";
import { FlowerId } from "../../types/bloomtn";
import {
  getLilyTextureSet,
  getRoseTextureSet,
  getSunflowerDiscTexture,
  getTulipTextureSet,
} from "../flowerTextures";
import {
  createPetalMaterial,
  createPetalWhorl,
  createSculptedPetalGeometry,
} from "./FlowerPetals";
import { buildBotanicalLeafCluster, buildEucalyptusBranch } from "./FlowerLeaves";
import { buildBranchStem, getStemMaterial } from "./FlowerStem";

/**
 * 1. Oriental Lily — 6 sculpted reflexed petals + speckled throat + perianth tube + 6 stamens + pistil + glossy leaves
 */
function buildLilyHead(hex: string, innerHex: string): THREE.Group {
  const group = new THREE.Group();
  const tex = getLilyTextureSet();
  const petalMat = createPetalMaterial(hex, {
    sheenColor: innerHex,
    roughness: 0.38,
    texPair: tex,
    bumpScale: 0.015,
    sheen: 0.65,
  });

  const outerGeo = createSculptedPetalGeometry({
    width: 0.36,
    length: 0.78,
    cupDepth: 0.095,
    tipCurl: 0.24,
    pointedTip: true,
    ruffleAmp: 0.018,
    basePinch: 0.2,
    segsU: 10,
    segsV: 12,
  });
  const innerGeo = createSculptedPetalGeometry({
    width: 0.42,
    length: 0.76,
    cupDepth: 0.11,
    tipCurl: 0.21,
    pointedTip: true,
    ruffleAmp: 0.022,
    basePinch: 0.22,
    segsU: 10,
    segsV: 12,
  });

  for (let i = 0; i < 6; i++) {
    const angle = (i / 6) * Math.PI * 2;
    const isOuter = i % 2 === 0;
    const holder = new THREE.Group();
    holder.rotation.y = angle;
    const petal = new THREE.Mesh(isOuter ? outerGeo : innerGeo, petalMat);
    petal.rotation.x = isOuter ? 1.02 : 0.88;
    petal.position.y = isOuter ? 0.01 : 0.025;
    petal.castShadow = true;
    petal.receiveShadow = true;
    holder.add(petal);
    group.add(holder);
  }

  // Green trumpet perianth base (visible from side & rear angles)
  const throatGeo = new THREE.LatheGeometry(
    [
      new THREE.Vector2(0.024, -0.14),
      new THREE.Vector2(0.052, -0.05),
      new THREE.Vector2(0.088, 0.028),
    ],
    12
  );
  const throat = new THREE.Mesh(throatGeo, getStemMaterial("#688a55"));
  throat.castShadow = true;
  group.add(throat);

  // 6 stamens with velvety rust-gold anthers + central green pistil
  const filamentMat = new THREE.MeshStandardMaterial({ color: "#e8ebd0", roughness: 0.5 });
  const antherMat = new THREE.MeshStandardMaterial({ color: "#8c4223", roughness: 0.78 });
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + 0.25;
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.02, 0),
      new THREE.Vector3(Math.cos(a) * 0.08, 0.24, Math.sin(a) * 0.08),
      new THREE.Vector3(Math.cos(a) * 0.16, 0.36, Math.sin(a) * 0.16),
    ]);
    const fil = new THREE.Mesh(new THREE.TubeGeometry(curve, 8, 0.008, 5, false), filamentMat);
    group.add(fil);

    const anther = new THREE.Mesh(new THREE.CapsuleGeometry(0.014, 0.048, 4, 7), antherMat);
    anther.position.set(Math.cos(a) * 0.17, 0.37, Math.sin(a) * 0.17);
    anther.rotation.set(0.6, a, Math.PI * 0.42);
    group.add(anther);
  }
  const pistil = new THREE.Mesh(
    new THREE.CylinderGeometry(0.011, 0.009, 0.4, 7),
    getStemMaterial("#a6bf8a")
  );
  pistil.position.y = 0.2;
  group.add(pistil);
  const stigma = new THREE.Mesh(
    new THREE.SphereGeometry(0.022, 8, 8),
    new THREE.MeshStandardMaterial({ color: "#cfbe8c", roughness: 0.7 })
  );
  stigma.position.y = 0.4;
  group.add(stigma);

  group.add(buildBotanicalLeafCluster({ count: 3, length: 0.46, width: 0.15, hex: "#3f6039", tilt: 1.15 }));
  return group;
}

/**
 * 2. Tall Unopened Green Lily Bud (adds verticality above the bouquet crown)
 */
export function buildLilyBudModel(tintHex = "#f2b8c6"): THREE.Group {
  const group = new THREE.Group();
  const profile = [
    new THREE.Vector2(0.016, 0),
    new THREE.Vector2(0.055, 0.14),
    new THREE.Vector2(0.068, 0.26),
    new THREE.Vector2(0.045, 0.38),
    new THREE.Vector2(0.006, 0.46),
  ];
  const budGeo = new THREE.LatheGeometry(profile, 14);
  const budMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color("#769b62").lerp(new THREE.Color(tintHex), 0.24),
    roughness: 0.42,
    clearcoat: 0.32,
    clearcoatRoughness: 0.38,
    sheen: 0.25,
  });
  const bud = new THREE.Mesh(budGeo, budMat);
  bud.castShadow = true;
  group.add(bud);

  group.add(buildBotanicalLeafCluster({ count: 2, length: 0.36, width: 0.11, hex: "#44663d", tilt: 0.78 }));
  return group;
}

/**
 * 3. Garden Rose — tightly spiraled velvet center opening into reflexed guard petals + green sepals
 */
function buildRoseHead(hex: string, innerHex: string): THREE.Group {
  const group = new THREE.Group();
  const roseTex = getRoseTextureSet();

  const innerMat = createPetalMaterial(innerHex, {
    sheenColor: hex,
    roughness: 0.56,
    texPair: roseTex,
    bumpScale: 0.014,
    sheen: 0.85,
  });
  const midMat = createPetalMaterial(hex, {
    sheenColor: "#ffffff",
    roughness: 0.5,
    texPair: roseTex,
    bumpScale: 0.014,
    sheen: 0.8,
  });
  const outerMat = createPetalMaterial(hex, {
    sheenColor: "#fff8f8",
    roughness: 0.46,
    texPair: roseTex,
    bumpScale: 0.014,
    sheen: 0.72,
    tintShift: 0.35,
  });

  const innerGeo = createSculptedPetalGeometry({
    width: 0.18,
    length: 0.23,
    cupDepth: 0.088,
    tipCurl: 0.03,
    ruffleAmp: 0.012,
    basePinch: 0.24,
    segsU: 8,
    segsV: 10,
  });
  const midGeo = createSculptedPetalGeometry({
    width: 0.24,
    length: 0.28,
    cupDepth: 0.085,
    tipCurl: 0.08,
    ruffleAmp: 0.016,
    basePinch: 0.2,
    segsU: 9,
    segsV: 10,
  });
  const outerGeo = createSculptedPetalGeometry({
    width: 0.29,
    length: 0.3,
    cupDepth: 0.072,
    tipCurl: 0.145,
    ruffleAmp: 0.02,
    basePinch: 0.18,
    segsU: 10,
    segsV: 11,
  });

  // 4 layered Fibonacci rose whorls (32 sculpted petals)
  group.add(createPetalWhorl({ count: 5, radius: 0.028, yOffset: 0.035, tilt: 0.24, geometry: innerGeo, material: innerMat, jitter: 0.04 }));
  group.add(createPetalWhorl({ count: 7, radius: 0.056, yOffset: 0.022, tilt: 0.5, angleOffset: 0.55, geometry: midGeo, material: innerMat, scale: 0.94, jitter: 0.06 }));
  group.add(createPetalWhorl({ count: 9, radius: 0.086, yOffset: 0.008, tilt: 0.82, angleOffset: 1.12, geometry: midGeo, material: midMat, jitter: 0.07 }));
  group.add(createPetalWhorl({ count: 11, radius: 0.115, yOffset: -0.012, tilt: 1.16, angleOffset: 0.32, geometry: outerGeo, material: outerMat, jitter: 0.08 }));

  // Green calyx & pointed sepals underneath
  const calyx = new THREE.Mesh(
    new THREE.LatheGeometry([new THREE.Vector2(0.02, -0.1), new THREE.Vector2(0.075, -0.01), new THREE.Vector2(0.04, 0.02)], 10),
    getStemMaterial("#4a6b42")
  );
  group.add(calyx);

  const sepalGeo = createSculptedPetalGeometry({
    width: 0.09,
    length: 0.2,
    cupDepth: 0.025,
    tipCurl: 0.08,
    pointedTip: true,
    segsU: 4,
    segsV: 6,
  });
  group.add(createPetalWhorl({ count: 5, radius: 0.048, yOffset: -0.02, tilt: 1.85, geometry: sepalGeo, material: getStemMaterial("#4f7046"), jitter: 0.05 }));
  group.add(buildBotanicalLeafCluster({ count: 3, length: 0.3, width: 0.15, hex: "#3e5c37", tilt: 1.18 }));
  return group;
}

/**
 * 4. Tulip — crisp silky cupped chalice of 6 overlapping petals
 */
function buildTulipHead(hex: string, innerHex: string): THREE.Group {
  const group = new THREE.Group();
  const tex = getTulipTextureSet();
  const mat = createPetalMaterial(hex, {
    sheenColor: innerHex,
    roughness: 0.38,
    texPair: tex,
    sheen: 0.55,
  });

  const petalGeo = createSculptedPetalGeometry({
    width: 0.27,
    length: 0.44,
    cupDepth: 0.115,
    tipCurl: -0.045,
    ruffleAmp: 0.008,
    basePinch: 0.24,
    segsU: 9,
    segsV: 11,
  });

  group.add(createPetalWhorl({ count: 3, radius: 0.036, yOffset: 0.0, tilt: 0.28, geometry: petalGeo, material: mat, jitter: 0.03 }));
  group.add(createPetalWhorl({ count: 3, radius: 0.055, yOffset: -0.01, tilt: 0.42, angleOffset: Math.PI / 3, geometry: petalGeo, material: mat, scale: 1.03, jitter: 0.04 }));

  // Subtle dark stamens tucked deep inside chalice
  const stamenMat = new THREE.MeshStandardMaterial({ color: "#3d2f2a", roughness: 0.8 });
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const st = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.007, 0.18, 5), stamenMat);
    st.position.set(Math.cos(a) * 0.025, 0.1, Math.sin(a) * 0.025);
    group.add(st);
  }
  group.add(buildBotanicalLeafCluster({ count: 2, length: 0.48, width: 0.14, hex: "#507348", tilt: 0.58 }));
  return group;
}

/**
 * 5. Orchid Spray — graceful arching spray of 5 sculpted Phalaenopsis moth blooms
 */
function buildOrchidSprayHead(hex: string, innerHex: string): THREE.Group {
  const group = new THREE.Group();
  const spinePts = [
    new THREE.Vector3(0, -0.15, 0),
    new THREE.Vector3(0.04, 0.24, 0.05),
    new THREE.Vector3(0.14, 0.58, 0.18),
    new THREE.Vector3(0.28, 0.78, 0.36),
  ];
  const curve = new THREE.CatmullRomCurve3(spinePts);
  group.add(buildBranchStem(spinePts, 0.015, "#556e4d"));

  const petalMat = createPetalMaterial(hex, { roughness: 0.4, sheenColor: "#ffffff", sheen: 0.52 });
  const lipMat = createPetalMaterial(innerHex, { roughness: 0.48, sheenColor: "#ffe19e", sheen: 0.4 });
  const wingGeo = createSculptedPetalGeometry({ width: 0.22, length: 0.22, cupDepth: 0.032, tipCurl: 0.045, basePinch: 0.2, segsU: 7, segsV: 8 });
  const sepalGeo = createSculptedPetalGeometry({ width: 0.14, length: 0.21, cupDepth: 0.024, tipCurl: 0.03, pointedTip: true, segsU: 6, segsV: 7 });

  const positions = [0.22, 0.42, 0.62, 0.8, 0.96];
  positions.forEach((t, idx) => {
    const pt = curve.getPoint(t);
    const bloom = new THREE.Group();
    const s = 1.0 - idx * 0.1;
    bloom.scale.setScalar(s);
    bloom.position.copy(pt);
    bloom.rotation.set(0.35 + idx * 0.08, (idx % 2 === 0 ? 1 : -1) * 0.45, (idx % 2 === 0 ? -1 : 1) * 0.15);

    // Dorsal sepal + 2 lower lateral sepals
    const topSepal = new THREE.Mesh(sepalGeo, petalMat);
    topSepal.position.set(0, 0.02, 0);
    topSepal.castShadow = true;
    bloom.add(topSepal);

    [-1, 1].forEach((side) => {
      const wing = new THREE.Mesh(wingGeo, petalMat);
      wing.rotation.z = -side * Math.PI * 0.48;
      wing.rotation.x = 0.22;
      wing.castShadow = true;
      bloom.add(wing);

      const lower = new THREE.Mesh(sepalGeo, petalMat);
      lower.rotation.z = -side * 2.45;
      lower.rotation.x = 0.12;
      bloom.add(lower);
    });

    // Sculpted contrasting labellum lip
    const lip = new THREE.Mesh(
      createSculptedPetalGeometry({ width: 0.11, length: 0.13, cupDepth: 0.04, tipCurl: -0.02, pointedTip: true, segsU: 5, segsV: 6 }),
      lipMat
    );
    lip.position.set(0, -0.01, 0.04);
    lip.rotation.x = 1.15;
    bloom.add(lip);

    group.add(bloom);
  });

  return group;
}

/**
 * 6. Sunflower — Fibonacci textured seed disc + double ring of 32 golden pointed ray petals
 */
function buildSunflowerHead(hex: string, innerHex: string): THREE.Group {
  const group = new THREE.Group();
  const discTex = getSunflowerDiscTexture();
  const discMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(innerHex || "#3d2616"),
    map: discTex.map,
    bumpMap: discTex.bumpMap,
    bumpScale: 0.032,
    roughness: 0.9,
    metalness: 0.0,
  });
  const disc = new THREE.Mesh(new THREE.SphereGeometry(0.24, 24, 14), discMat);
  disc.scale.set(1, 0.36, 1);
  disc.position.y = 0.04;
  disc.castShadow = true;
  group.add(disc);

  const rayMat = createPetalMaterial(hex, { roughness: 0.5, sheenColor: "#fff1a8", sheen: 0.55 });
  const rayGeo = createSculptedPetalGeometry({
    width: 0.115,
    length: 0.34,
    cupDepth: 0.026,
    tipCurl: 0.055,
    pointedTip: true,
    ruffleAmp: 0.008,
    basePinch: 0.32,
    segsU: 5,
    segsV: 9,
  });

  group.add(createPetalWhorl({ count: 16, radius: 0.19, yOffset: 0.02, tilt: 1.42, geometry: rayGeo, material: rayMat, jitter: 0.05 }));
  group.add(createPetalWhorl({ count: 16, radius: 0.18, yOffset: 0.005, tilt: 1.54, angleOffset: Math.PI / 16, geometry: rayGeo, material: rayMat, scale: 1.08, jitter: 0.06 }));

  const backCalyx = new THREE.Mesh(
    new THREE.ConeGeometry(0.22, 0.14, 14),
    getStemMaterial("#436339")
  );
  backCalyx.position.y = -0.05;
  backCalyx.rotation.x = Math.PI;
  group.add(backCalyx);
  group.add(buildBotanicalLeafCluster({ count: 3, length: 0.4, width: 0.24, hex: "#3f5f36", tilt: 1.15 }));
  return group;
}

/**
 * 7. Peony — lush multi-tiered cloud of 42 scalloped silk petals
 */
function buildPeonyHead(hex: string, innerHex: string): THREE.Group {
  const group = new THREE.Group();
  const roseTex = getRoseTextureSet();
  const innerMat = createPetalMaterial(innerHex, { sheenColor: "#ffeef2", roughness: 0.56, texPair: roseTex, sheen: 0.7 });
  const outerMat = createPetalMaterial(hex, { sheenColor: "#fff8fa", roughness: 0.52, texPair: roseTex, sheen: 0.78 });

  const innerGeo = createSculptedPetalGeometry({ width: 0.24, length: 0.26, cupDepth: 0.09, tipCurl: 0.035, ruffleAmp: 0.028, serration: 0.015, segsU: 8, segsV: 10 });
  const outerGeo = createSculptedPetalGeometry({ width: 0.34, length: 0.33, cupDepth: 0.085, tipCurl: 0.075, ruffleAmp: 0.03, serration: 0.018, segsU: 10, segsV: 11 });

  group.add(createPetalWhorl({ count: 8, radius: 0.04, yOffset: 0.07, tilt: 0.38, geometry: innerGeo, material: innerMat, jitter: 0.07 }));
  group.add(createPetalWhorl({ count: 11, radius: 0.08, yOffset: 0.045, tilt: 0.66, angleOffset: 0.42, geometry: innerGeo, material: innerMat, scale: 1.05, jitter: 0.08 }));
  group.add(createPetalWhorl({ count: 12, radius: 0.12, yOffset: 0.015, tilt: 0.96, angleOffset: 0.9, geometry: outerGeo, material: outerMat, jitter: 0.08 }));
  group.add(createPetalWhorl({ count: 11, radius: 0.155, yOffset: -0.02, tilt: 1.24, angleOffset: 0.22, geometry: outerGeo, material: outerMat, scale: 1.06, jitter: 0.09 }));

  group.add(buildBotanicalLeafCluster({ count: 3, length: 0.32, width: 0.17, hex: "#3e5e39", tilt: 1.2 }));
  return group;
}

/**
 * 8. Carnation — serrated ruffled concentric clusters cradled inside a ribbed green calyx
 */
function buildCarnationHead(hex: string, innerHex: string): THREE.Group {
  const group = new THREE.Group();
  const tex = getRoseTextureSet();
  const mat = createPetalMaterial(hex, { sheenColor: "#ffffff", roughness: 0.62, texPair: tex, sheen: 0.55 });
  const innerMat = createPetalMaterial(innerHex, { sheenColor: hex, roughness: 0.65, texPair: tex, sheen: 0.5 });

  const calyx = new THREE.Mesh(
    new THREE.LatheGeometry([new THREE.Vector2(0.028, -0.14), new THREE.Vector2(0.068, -0.05), new THREE.Vector2(0.078, 0.02)], 10),
    getStemMaterial("#52724a")
  );
  calyx.castShadow = true;
  group.add(calyx);

  const petalGeo = createSculptedPetalGeometry({
    width: 0.22,
    length: 0.23,
    cupDepth: 0.055,
    tipCurl: 0.02,
    ruffleAmp: 0.036,
    serration: 0.024,
    basePinch: 0.18,
    segsU: 10,
    segsV: 10,
  });

  group.add(createPetalWhorl({ count: 8, radius: 0.03, yOffset: 0.06, tilt: 0.44, geometry: petalGeo, material: innerMat, jitter: 0.07 }));
  group.add(createPetalWhorl({ count: 10, radius: 0.065, yOffset: 0.04, tilt: 0.78, angleOffset: 0.35, geometry: petalGeo, material: mat, jitter: 0.08 }));
  group.add(createPetalWhorl({ count: 12, radius: 0.1, yOffset: 0.015, tilt: 1.12, angleOffset: 0.72, geometry: petalGeo, material: mat, jitter: 0.08 }));

  return group;
}

/**
 * 9. Daisy — tufted textured golden center surrounded by 20 crisp radiating petals
 */
function buildDaisyHead(hex: string, innerHex: string): THREE.Group {
  const group = new THREE.Group();
  const centerTex = getSunflowerDiscTexture();
  const centerMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(innerHex || "#eab839"),
    bumpMap: centerTex.bumpMap,
    bumpScale: 0.022,
    roughness: 0.85,
  });
  const center = new THREE.Mesh(new THREE.SphereGeometry(0.11, 16, 10), centerMat);
  center.scale.set(1, 0.46, 1);
  center.position.y = 0.035;
  group.add(center);

  const petalMat = createPetalMaterial(hex, { roughness: 0.48, sheenColor: "#ffffff", sheen: 0.45 });
  const rayGeo = createSculptedPetalGeometry({
    width: 0.08,
    length: 0.27,
    cupDepth: 0.022,
    tipCurl: 0.03,
    pointedTip: true,
    ruffleAmp: 0.006,
    basePinch: 0.34,
    segsU: 5,
    segsV: 8,
  });

  group.add(createPetalWhorl({ count: 10, radius: 0.085, yOffset: 0.02, tilt: 1.42, geometry: rayGeo, material: petalMat, jitter: 0.05 }));
  group.add(createPetalWhorl({ count: 10, radius: 0.088, yOffset: 0.012, tilt: 1.54, angleOffset: Math.PI / 10, geometry: rayGeo, material: petalMat, jitter: 0.06 }));
  return group;
}

/**
 * 10. Hydrangea — authentic lush cloud of 22 individual 4-petal sculpted florets (ZERO spheres!)
 */
function buildHydrangeaHead(hex: string, innerHex: string): THREE.Group {
  const group = new THREE.Group();
  const tex = getRoseTextureSet();
  const floretMatA = createPetalMaterial(hex, { roughness: 0.56, texPair: tex, sheen: 0.62, tintShift: 0.2 });
  const floretMatB = createPetalMaterial(hex, { roughness: 0.58, texPair: tex, sheen: 0.6, tintShift: -0.35 });
  const eyeMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(innerHex || "#dde4cd"), roughness: 0.72 });

  const floretPetalGeo = createSculptedPetalGeometry({
    width: 0.13,
    length: 0.135,
    cupDepth: 0.028,
    tipCurl: 0.025,
    ruffleAmp: 0.01,
    basePinch: 0.22,
    segsU: 5,
    segsV: 6,
  });

  const floretCount = 22;
  const goldenAngle = 2.39996323;
  const domeRadius = 0.27;

  for (let i = 0; i < floretCount; i++) {
    // Fibonacci hemisphere distribution for realistic dense hydrangea cluster
    const t = (i + 0.5) / floretCount;
    const polar = Math.acos(1 - t * 0.78);
    const az = i * goldenAngle;

    const fx = Math.sin(polar) * Math.cos(az) * domeRadius;
    const fy = Math.cos(polar) * domeRadius * 0.85;
    const fz = Math.sin(polar) * Math.sin(az) * domeRadius;

    const floret = new THREE.Group();
    floret.position.set(fx, fy, fz);
    // Orient floret outward from hydrangea center
    const normal = new THREE.Vector3(fx, fy, fz).normalize();
    floret.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), normal);

    const mat = i % 2 === 0 ? floretMatA : floretMatB;
    for (let p = 0; p < 4; p++) {
      const petal = new THREE.Mesh(floretPetalGeo, mat);
      petal.rotation.order = "YXZ";
      petal.rotation.y = (p / 4) * Math.PI * 2 + (i % 3) * 0.2;
      petal.rotation.x = 1.18 + (p % 2) * 0.12;
      petal.castShadow = true;
      petal.receiveShadow = true;
      floret.add(petal);
    }

    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.018, 6, 6), eyeMat);
    eye.position.y = 0.012;
    floret.add(eye);

    group.add(floret);
  }

  group.add(buildBotanicalLeafCluster({ count: 4, length: 0.36, width: 0.22, hex: "#43633c", spreadRadius: 0.1, tilt: 1.25 }));
  return group;
}

/**
 * 11. Baby's Breath — airy forked gypsophila branchlets tipped with delicate 5-petal florets
 */
function buildBabysBreathHead(hex: string): THREE.Group {
  const group = new THREE.Group();
  const petalMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(hex),
    roughness: 0.62,
    metalness: 0.0,
    side: THREE.DoubleSide,
  });
  const miniPetalGeo = createSculptedPetalGeometry({
    width: 0.032,
    length: 0.038,
    cupDepth: 0.008,
    tipCurl: 0.005,
    basePinch: 0.25,
    segsU: 3,
    segsV: 4,
  });

  const twigCount = 12;
  for (let i = 0; i < twigCount; i++) {
    const a = i * 2.39996;
    const spread = 0.09 + (i % 4) * 0.068;
    const topY = 0.14 + (i % 3) * 0.1;
    const tip = new THREE.Vector3(Math.cos(a) * spread, topY, Math.sin(a) * spread);
    group.add(
      buildBranchStem(
        [
          new THREE.Vector3(0, -0.08, 0),
          new THREE.Vector3(tip.x * 0.45, topY * 0.5, tip.z * 0.45),
          tip,
        ],
        0.006,
        "#688062"
      )
    );

    const blossom = new THREE.Group();
    blossom.position.copy(tip);
    blossom.rotation.set((i % 3) * 0.3, a, (i % 2) * 0.25);
    for (let p = 0; p < 5; p++) {
      const mp = new THREE.Mesh(miniPetalGeo, petalMat);
      mp.rotation.order = "YXZ";
      mp.rotation.y = (p / 5) * Math.PI * 2;
      mp.rotation.x = 1.05;
      blossom.add(mp);
    }
    group.add(blossom);
  }
  return group;
}

/**
 * Reusable FlowerModel factory for all 10 requested bloom species + Eucalyptus
 */
export function buildFlowerModel(
  flowerId: FlowerId,
  hex: string,
  innerHex: string
): THREE.Group {
  switch (flowerId) {
    case "pink-lily":
    case "white-lily":
      return buildLilyHead(hex, innerHex);
    case "pink-rose":
    case "red-rose":
    case "white-rose":
      return buildRoseHead(hex, innerHex);
    case "tulip":
      return buildTulipHead(hex, innerHex);
    case "orchid":
      return buildOrchidSprayHead(hex, innerHex);
    case "sunflower":
      return buildSunflowerHead(hex, innerHex);
    case "peony":
      return buildPeonyHead(hex, innerHex);
    case "carnation":
      return buildCarnationHead(hex, innerHex);
    case "daisy":
      return buildDaisyHead(hex, innerHex);
    case "hydrangea":
      return buildHydrangeaHead(hex, innerHex);
    case "babys-breath":
      return buildBabysBreathHead(hex);
    case "eucalyptus":
      return buildEucalyptusBranch(hex, 1.32);
  }
}
