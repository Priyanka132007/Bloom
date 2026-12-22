import * as THREE from "three";
import { WrappingOption } from "../../types/bloomtn";
import { getPaperTextureSet } from "../flowerTextures";

/**
 * Generates an organically curved, pleated editorial wrapping sheet
 * with natural rolled edges and cinched waist gather.
 */
function createEditorialSheetGeometry(params: {
  topWidth: number;
  bottomWidth: number;
  height: number;
  cupDepth: number;
  pleatCount?: number;
  pleatAmp?: number;
  edgeCurl?: number;
  topPeak?: number;
  skewX?: number;
  segsU?: number;
  segsV?: number;
}): THREE.BufferGeometry {
  const {
    topWidth,
    bottomWidth,
    height,
    cupDepth,
    pleatCount = 2.4,
    pleatAmp = 0.055,
    edgeCurl = 0.08,
    topPeak = 0.14,
    skewX = 0,
    segsU = 18,
    segsV = 18,
  } = params;

  const geo = new THREE.PlaneGeometry(1, 1, segsU, segsV);
  const pos = geo.attributes.position;

  for (let i = 0; i < pos.count; i++) {
    const u = THREE.MathUtils.clamp(pos.getX(i) * 2, -1, 1); // -1..1
    const v = THREE.MathUtils.clamp(pos.getY(i) + 0.5, 0, 1); // 0..1

    const halfW = THREE.MathUtils.lerp(bottomWidth, topWidth, Math.pow(v, 0.88)) * 0.5;
    const x = u * halfW + v * skewX;
    // Slight soft diagonal peak at center-top of paper sheet
    const y = v * height + Math.cos(u * Math.PI * 0.5) * topPeak * Math.pow(v, 1.8);

    // Architectural pleats radiating upward from cinched waist
    const pleat = Math.sin(u * Math.PI * pleatCount) * pleatAmp * Math.pow(v, 0.8);
    // Natural forward cup wrapping around bouquet back & sides
    const cup = (1 - u * u) * -cupDepth * (0.25 + 0.75 * v);
    // Gentle outward roll along top margin for crisp paper silhouette
    const topRoll = Math.pow(Math.max(0, v - 0.74) / 0.26, 2) * edgeCurl;
    const waistFlare = -0.14 * Math.pow(v, 1.2);

    pos.setXYZ(i, x, y, pleat + cup - topRoll + waistFlare);
  }

  pos.needsUpdate = true;
  geo.computeVertexNormals();
  geo.computeBoundingSphere();
  return geo;
}

/**
 * Reusable BouquetWrapping component building a tall, slender, multi-layered
 * upright hand-tied editorial wrap anchored precisely at the ribbon waist (y = 0.88)
 * with lower flared skirt ending at y = 0.34 so real stems extend cleanly to y = 0.0.
 */
export function buildBouquetWrapping(wrapping: WrappingOption): THREE.Group {
  const group = new THREE.Group();
  group.name = "wrap_assembly";

  const isKraft = wrapping.id === "kraft-paper";
  const paperTex = getPaperTextureSet(isKraft);
  const isTransparent = Boolean(wrapping.opacity);

  const outerMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(wrapping.outerHex),
    map: isTransparent ? null : paperTex.map,
    bumpMap: paperTex.bumpMap,
    bumpScale: isTransparent ? 0.005 : 0.018,
    roughness: wrapping.roughness,
    metalness: 0.0,
    transparent: isTransparent,
    opacity: wrapping.opacity ?? 1,
    clearcoat: isTransparent ? 0.88 : 0.04,
    clearcoatRoughness: isTransparent ? 0.16 : 0.72,
    sheen: isTransparent ? 0.22 : 0.45,
    sheenColor: new THREE.Color("#ffffff"),
    side: THREE.DoubleSide,
  });

  const innerMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(wrapping.innerHex),
    map: isTransparent ? null : paperTex.map,
    bumpMap: paperTex.bumpMap,
    bumpScale: 0.014,
    roughness: Math.min(0.95, wrapping.roughness + 0.06),
    transparent: isTransparent,
    opacity: isTransparent ? Math.min(0.55, (wrapping.opacity ?? 0.36) + 0.15) : 1,
    sheen: 0.38,
    sheenColor: new THREE.Color("#fffafb"),
    side: THREE.DoubleSide,
  });

  const WAIST_Y = 0.88;

  // 1. Tall Editorial Rear Fan Sheets (framing upright flowers cleanly from front, side, and back!)
  const tallRearGeo = createEditorialSheetGeometry({
    topWidth: 1.56,
    bottomWidth: 0.34,
    height: 1.76,
    cupDepth: 0.28,
    pleatCount: 2.2,
    pleatAmp: 0.062,
    edgeCurl: 0.14,
    topPeak: 0.22,
  });
  const tallSideGeo = createEditorialSheetGeometry({
    topWidth: 1.24,
    bottomWidth: 0.3,
    height: 1.5,
    cupDepth: 0.25,
    pleatCount: 2.0,
    pleatAmp: 0.052,
    edgeCurl: 0.12,
    topPeak: 0.16,
  });

  // Center-back soaring crown sheet
  const backCenter = new THREE.Mesh(tallRearGeo, outerMat);
  backCenter.position.set(0, WAIST_Y - 0.04, -0.24);
  backCenter.rotation.set(-0.24, Math.PI, 0);
  backCenter.castShadow = true;
  backCenter.receiveShadow = true;
  group.add(backCenter);

  // Two angled shoulder sheets flanking rear crown
  [-1, 1].forEach((side) => {
    const holder = new THREE.Group();
    holder.rotation.y = side * 0.56;
    const sheet = new THREE.Mesh(tallRearGeo, outerMat);
    sheet.scale.set(0.9, 0.94, 1);
    sheet.position.set(side * 0.06, WAIST_Y - 0.06, -0.26);
    sheet.rotation.set(-0.28, Math.PI + side * 0.18, side * 0.12);
    sheet.castShadow = true;
    sheet.receiveShadow = true;
    holder.add(sheet);
    group.add(holder);

    // Side wing cradle wrap
    const sideHolder = new THREE.Group();
    sideHolder.rotation.y = side * 1.48;
    const wing = new THREE.Mesh(tallSideGeo, outerMat);
    wing.position.set(0, WAIST_Y - 0.05, -0.24);
    wing.rotation.set(-0.22, Math.PI, side * -0.06);
    wing.castShadow = true;
    wing.receiveShadow = true;
    sideHolder.add(wing);
    group.add(sideHolder);
  });

  // 2. Soft Contrasting Inner Tissue/Linen Layer peeking delicately beneath upper blooms
  const innerSheetGeo = createEditorialSheetGeometry({
    topWidth: 1.38,
    bottomWidth: 0.3,
    height: 1.56,
    cupDepth: 0.24,
    pleatCount: 3.1,
    pleatAmp: 0.045,
    edgeCurl: 0.1,
    topPeak: 0.14,
  });

  [-0.9, 0, 0.9].forEach((az, i) => {
    const holder = new THREE.Group();
    holder.rotation.y = az;
    const inner = new THREE.Mesh(innerSheetGeo, innerMat);
    inner.position.set(0, WAIST_Y - 0.02 + (i === 1 ? 0.1 : 0.02), -0.19);
    inner.rotation.set(-0.21, Math.PI, 0);
    inner.scale.set(0.92, i === 1 ? 0.98 : 0.88, 1);
    inner.receiveShadow = true;
    holder.add(inner);
    group.add(holder);
  });

  // 3. Diagonal Crossed Front Lapel Folds (signature hand-tied V-neckline opening toward front blooms!)
  const frontLapelGeo = createEditorialSheetGeometry({
    topWidth: 1.06,
    bottomWidth: 0.28,
    height: 0.96,
    cupDepth: 0.2,
    pleatCount: 1.6,
    pleatAmp: 0.036,
    edgeCurl: 0.12,
    topPeak: 0.08,
  });

  [-1, 1].forEach((side, idx) => {
    const lapel = new THREE.Mesh(frontLapelGeo, idx === 0 ? outerMat : innerMat);
    lapel.position.set(side * 0.14, WAIST_Y - 0.04, 0.16 + idx * 0.028);
    lapel.rotation.set(0.32, side * 0.56, side * -0.26);
    lapel.castShadow = true;
    lapel.receiveShadow = true;
    group.add(lapel);
  });

  // 4. Sculpted Cinched Collar Body (360° seamless gather wrapping stems just above bow)
  const collarPoints = [
    new THREE.Vector2(0.2, 0.0),
    new THREE.Vector2(0.24, 0.16),
    new THREE.Vector2(0.46, 0.44),
    new THREE.Vector2(0.76, 0.72),
  ];
  const collarGeo = new THREE.LatheGeometry(collarPoints, 42, 0, Math.PI * 2);
  const cPos = collarGeo.attributes.position;
  for (let i = 0; i < cPos.count; i++) {
    const x = cPos.getX(i);
    const y = cPos.getY(i);
    const z = cPos.getZ(i);
    const ang = Math.atan2(z, x);
    // Gentle front dip so front blooms cascade forward naturally
    const frontDip = z > 0 ? z * 0.28 : 0;
    const pleat = 1 + 0.075 * Math.sin(ang * 9) * (y / 0.72);
    cPos.setXYZ(i, x * pleat, y - frontDip, z * pleat);
  }
  cPos.needsUpdate = true;
  collarGeo.computeVertexNormals();
  collarGeo.computeBoundingSphere();

  const collarMesh = new THREE.Mesh(collarGeo, outerMat);
  collarMesh.position.y = WAIST_Y - 0.02;
  collarMesh.castShadow = true;
  collarMesh.receiveShadow = true;
  group.add(collarMesh);

  // 5. Flared Lower Wrapping Skirt Cone (tapered waist at y=0.88 fanning gently down to y=0.34)
  const skirtPoints = [
    new THREE.Vector2(0.38, 0.0),
    new THREE.Vector2(0.31, 0.2),
    new THREE.Vector2(0.22, 0.54),
  ];
  const skirtGeo = new THREE.LatheGeometry(skirtPoints, 38, 0, Math.PI * 2);
  const sPos = skirtGeo.attributes.position;
  for (let i = 0; i < sPos.count; i++) {
    const x = sPos.getX(i);
    const y = sPos.getY(i);
    const z = sPos.getZ(i);
    const ang = Math.atan2(z, x);
    const gather = 1 + 0.065 * Math.sin(ang * 10) * (1 - y / 0.54);
    const slant = (z > 0 ? -0.04 : 0.02) * (1 - y / 0.54);
    sPos.setXYZ(i, x * gather, y + slant, z * gather);
  }
  sPos.needsUpdate = true;
  skirtGeo.computeVertexNormals();
  skirtGeo.computeBoundingSphere();

  const skirtOuter = new THREE.Mesh(skirtGeo, outerMat);
  skirtOuter.position.y = 0.34;
  skirtOuter.castShadow = true;
  skirtOuter.receiveShadow = true;
  group.add(skirtOuter);

  const skirtInner = new THREE.Mesh(skirtGeo.clone().scale(0.95, 1.04, 0.95), innerMat);
  skirtInner.position.y = 0.31;
  skirtInner.receiveShadow = true;
  group.add(skirtInner);

  return group;
}
