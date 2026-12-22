import * as THREE from "three";
import {
  BouquetConfiguration,
  FlowerId,
  RibbonOption,
  WrappingOption,
} from "../types/bloomtn";
import {
  FLOWERS_CATALOG,
  RIBBON_OPTIONS,
  WRAPPING_OPTIONS,
} from "../data/catalog";
import {
  getContactShadowTexture,
  getFoliageTextureSet,
  getLilyTextureSet,
  getPaperTextureSet,
  getRoseTextureSet,
  getSatinRibbonBumpTexture,
  getSunflowerDiscTexture,
  getTulipTextureSet,
  TexturePair,
} from "./flowerTextures";

export { getContactShadowTexture as createContactShadowTexture };

interface PetalOptions {
  width: number;
  length: number;
  cupDepth: number;
  tipCurl: number;
  pointedTip?: boolean;
  ruffleAmp?: number;
  basePinch?: number;
  segsU?: number;
  segsV?: number;
}

function createSculptedPetalGeometry({
  width,
  length,
  cupDepth,
  tipCurl,
  pointedTip = false,
  ruffleAmp = 0.012,
  basePinch = 0.22,
  segsU = 10,
  segsV = 14,
}: PetalOptions): THREE.BufferGeometry {
  const geo = new THREE.PlaneGeometry(width, length, segsU, segsV);
  const pos = geo.attributes.position;

  for (let i = 0; i < pos.count; i++) {
    const u = THREE.MathUtils.clamp(pos.getX(i) / (width * 0.5), -1, 1);
    const vNorm = THREE.MathUtils.clamp(
      (pos.getY(i) + length * 0.5) / length,
      0,
      1
    );

    let profileWidth: number;
    if (pointedTip) {
      profileWidth =
        Math.sin(Math.pow(vNorm, 0.56) * Math.PI) * (1 - 0.16 * vNorm);
    } else {
      // Broad rose / tulip upper lobe tapering cleanly to petal claw
      profileWidth = Math.max(
        0.16,
        Math.sin(Math.pow(vNorm, 0.5) * Math.PI * 0.93)
      );
    }

    const x = u * (width * 0.5) * (basePinch + (1 - basePinch) * profileWidth);
    const y = vNorm * length;

    const acrossCup = (1 - u * u) * cupDepth * Math.sin(vNorm * Math.PI * 0.86);
    const lengthwiseArc = Math.sin(vNorm * Math.PI * 0.72) * cupDepth * 0.82;
    const tipReflex = Math.pow(Math.max(0, vNorm - 0.56) / 0.44, 2) * tipCurl;
    const midrib = pointedTip
      ? (1 - Math.abs(u)) * 0.042 * Math.sin(vNorm * Math.PI)
      : 0;
    const edgeRuffle =
      ruffleAmp *
      Math.sin(vNorm * Math.PI * 4.2 + u * 2.4) *
      Math.pow(Math.abs(u), 1.35) *
      Math.sin(vNorm * Math.PI);

    const z = acrossCup + lengthwiseArc - tipReflex + midrib + edgeRuffle;
    pos.setXYZ(i, x, y, z);
  }

  pos.needsUpdate = true;
  geo.computeVertexNormals();
  geo.computeBoundingSphere();
  return geo;
}

function createStemMaterial(): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    color: new THREE.Color("#496840"),
    roughness: 0.68,
    metalness: 0.02,
  });
}

function createFoliageMaterial(hex = "#4f6b47"): THREE.MeshPhysicalMaterial {
  const tex = getFoliageTextureSet();
  return new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(hex),
    map: tex.map,
    bumpMap: tex.bumpMap,
    bumpScale: 0.012,
    roughness: 0.48,
    metalness: 0.02,
    clearcoat: 0.22,
    clearcoatRoughness: 0.45,
    side: THREE.DoubleSide,
  });
}

function createPetalMaterial(
  hex: string,
  options?: {
    sheenColor?: string;
    roughness?: number;
    texPair?: TexturePair;
    bumpScale?: number;
  }
): THREE.MeshPhysicalMaterial {
  const texPair = options?.texPair ?? getRoseTextureSet();
  return new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(hex),
    map: texPair.map,
    bumpMap: texPair.bumpMap,
    bumpScale: options?.bumpScale ?? 0.01,
    roughness: options?.roughness ?? 0.46,
    metalness: 0.0,
    sheen: 0.72,
    sheenRoughness: 0.52,
    sheenColor: new THREE.Color(options?.sheenColor ?? "#ffffff"),
    side: THREE.DoubleSide,
  });
}

function buildStemWithLeaves(
  length: number,
  radius: number,
  leafCount: number,
  leafHex = "#4c6c43",
  bendX = 0.025
): THREE.Group {
  const group = new THREE.Group();
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(bendX, -length * 0.45, 0.018),
    new THREE.Vector3(0, -length, 0),
  ]);
  const stemGeo = new THREE.TubeGeometry(curve, 12, radius, 8, false);
  const stemMesh = new THREE.Mesh(stemGeo, createStemMaterial());
  stemMesh.castShadow = true;
  group.add(stemMesh);

  if (leafCount > 0) {
    const leafGeo = createSculptedPetalGeometry({
      width: 0.2,
      length: 0.44,
      cupDepth: 0.045,
      tipCurl: 0.055,
      pointedTip: true,
      ruffleAmp: 0.008,
      segsU: 6,
      segsV: 8,
    });
    const leafMat = createFoliageMaterial(leafHex);
    for (let i = 0; i < leafCount; i++) {
      const leaf = new THREE.Mesh(leafGeo, leafMat);
      const t = 0.16 + i * 0.2;
      leaf.position.set(0, -length * t, 0);
      leaf.rotation.y = i * 2.25 + 0.45;
      leaf.rotation.x = 0.96;
      leaf.castShadow = true;
      leaf.receiveShadow = true;
      group.add(leaf);
    }
  }
  return group;
}

/**
 * 1. Oriental Lily (6 sculpted ruffled petals + spotted throat + back calyx + 6 stamens + pistil)
 */
export function buildLilyBloom(hex: string, innerHex: string): THREE.Group {
  const group = new THREE.Group();
  const lilyTex = getLilyTextureSet();
  const petalMat = createPetalMaterial(hex, {
    sheenColor: innerHex,
    roughness: 0.4,
    texPair: lilyTex,
    bumpScale: 0.014,
  });

  const outerPetalGeo = createSculptedPetalGeometry({
    width: 0.4,
    length: 0.94,
    cupDepth: 0.11,
    tipCurl: 0.27,
    pointedTip: true,
    ruffleAmp: 0.018,
    basePinch: 0.2,
    segsU: 10,
    segsV: 14,
  });
  const innerPetalGeo = createSculptedPetalGeometry({
    width: 0.48,
    length: 0.91,
    cupDepth: 0.125,
    tipCurl: 0.24,
    pointedTip: true,
    ruffleAmp: 0.022,
    basePinch: 0.22,
    segsU: 10,
    segsV: 14,
  });

  for (let i = 0; i < 6; i++) {
    const angle = (i / 6) * Math.PI * 2;
    const isOuter = i % 2 === 0;
    const holder = new THREE.Group();
    holder.rotation.y = angle;

    const petal = new THREE.Mesh(isOuter ? outerPetalGeo : innerPetalGeo, petalMat);
    petal.rotation.x = isOuter ? 0.98 : 0.85;
    petal.position.y = isOuter ? 0.01 : 0.025;
    petal.castShadow = true;
    petal.receiveShadow = true;
    holder.add(petal);
    group.add(holder);
  }

  // Green trumpet perianth base at back of lily (makes back/side views look organic)
  const throatGeo = new THREE.LatheGeometry(
    [
      new THREE.Vector2(0.024, -0.09),
      new THREE.Vector2(0.055, -0.03),
      new THREE.Vector2(0.085, 0.025),
    ],
    12
  );
  const throatMesh = new THREE.Mesh(
    throatGeo,
    new THREE.MeshStandardMaterial({ color: "#799b56", roughness: 0.56 })
  );
  group.add(throatMesh);

  // Central green-cream pistil & 3-lobed stigma
  const pistilCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.01, 0),
    new THREE.Vector3(0.018, 0.27, 0.01),
    new THREE.Vector3(0.028, 0.45, 0.02),
  ]);
  const pistilMesh = new THREE.Mesh(
    new THREE.TubeGeometry(pistilCurve, 8, 0.016, 6, false),
    new THREE.MeshStandardMaterial({ color: "#a4c078", roughness: 0.48 })
  );
  group.add(pistilMesh);

  const stigma = new THREE.Mesh(
    new THREE.DodecahedronGeometry(0.034, 0),
    new THREE.MeshStandardMaterial({ color: "#b6cf82", roughness: 0.45 })
  );
  stigma.position.set(0.028, 0.46, 0.02);
  group.add(stigma);

  // 6 arching stamens with velvety cinnamon-mahogany anthers
  const filamentMat = new THREE.MeshStandardMaterial({
    color: "#dbe5bc",
    roughness: 0.52,
  });
  const antherMat = new THREE.MeshStandardMaterial({
    color: "#8b361c",
    roughness: 0.78,
  });
  const antherGeo = new THREE.CapsuleGeometry(0.018, 0.056, 4, 8);

  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + 0.24;
    const fCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.015, 0),
      new THREE.Vector3(Math.cos(a) * 0.11, 0.22, Math.sin(a) * 0.11),
      new THREE.Vector3(Math.cos(a) * 0.2, 0.36, Math.sin(a) * 0.2),
    ]);
    const filament = new THREE.Mesh(
      new THREE.TubeGeometry(fCurve, 8, 0.008, 5, false),
      filamentMat
    );
    group.add(filament);

    const anther = new THREE.Mesh(antherGeo, antherMat);
    anther.position.set(Math.cos(a) * 0.2, 0.37, Math.sin(a) * 0.2);
    anther.rotation.set(Math.PI / 2, a, 0.4);
    group.add(anther);
  }

  group.add(buildStemWithLeaves(2.15, 0.032, 3, "#496942"));
  return group;
}

/**
 * Unopened Green Lily Buds (matches the signature tall ribbed buds rising behind lilies)
 */
export function buildLilyBud(tintHex: string): THREE.Group {
  const group = new THREE.Group();
  const points = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.055, 0.08),
    new THREE.Vector2(0.112, 0.25),
    new THREE.Vector2(0.095, 0.45),
    new THREE.Vector2(0.042, 0.63),
    new THREE.Vector2(0.0, 0.72),
  ];
  const budGeo = new THREE.LatheGeometry(points, 14);
  const pos = budGeo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const angle = Math.atan2(z, x);
    const ridge = 1 + 0.11 * Math.cos(angle * 3);
    pos.setX(i, x * ridge);
    pos.setZ(i, z * ridge);
  }
  pos.needsUpdate = true;
  budGeo.computeVertexNormals();
  budGeo.computeBoundingSphere();

  const budColor = new THREE.Color("#9ab96d").lerp(new THREE.Color(tintHex), 0.16);
  const budMat = new THREE.MeshPhysicalMaterial({
    color: budColor,
    bumpMap: getFoliageTextureSet().bumpMap,
    bumpScale: 0.008,
    roughness: 0.45,
    sheen: 0.4,
    sheenColor: new THREE.Color("#e1edc6"),
  });
  const budMesh = new THREE.Mesh(budGeo, budMat);
  budMesh.castShadow = true;
  budMesh.receiveShadow = true;
  group.add(budMesh);
  group.add(buildStemWithLeaves(2.4, 0.026, 2, "#466840"));
  return group;
}

/**
 * 2. Lush Multi-Whorl Garden Rose (25 sculpted petals across 4 spiral whorls + 5-sepal green calyx)
 */
export function buildRoseBloom(hex: string, innerHex: string): THREE.Group {
  const group = new THREE.Group();
  const roseTex = getRoseTextureSet();
  const outerMat = createPetalMaterial(hex, {
    sheenColor: "#ffffff",
    roughness: 0.45,
    texPair: roseTex,
    bumpScale: 0.01,
  });
  const innerMat = createPetalMaterial(innerHex, {
    sheenColor: hex,
    roughness: 0.4,
    texPair: roseTex,
    bumpScale: 0.01,
  });

  // Whorl 1: Tightly furled central bud cone (4 petals)
  const budPetalGeo = createSculptedPetalGeometry({
    width: 0.15,
    length: 0.22,
    cupDepth: 0.075,
    tipCurl: 0.01,
    ruffleAmp: 0.005,
    segsU: 6,
    segsV: 8,
  });
  for (let i = 0; i < 4; i++) {
    const holder = new THREE.Group();
    holder.rotation.y = i * 2.39996;
    const p = new THREE.Mesh(budPetalGeo, innerMat);
    p.position.set(0, 0.05, 0.018);
    p.rotation.x = 0.18;
    p.castShadow = true;
    holder.add(p);
    group.add(holder);
  }

  // Whorl 2: Cupped inner crown (6 petals)
  const innerCupGeo = createSculptedPetalGeometry({
    width: 0.21,
    length: 0.28,
    cupDepth: 0.095,
    tipCurl: 0.035,
    ruffleAmp: 0.01,
    segsU: 8,
    segsV: 10,
  });
  for (let i = 0; i < 6; i++) {
    const holder = new THREE.Group();
    holder.rotation.y = i * 2.39996 + 0.45;
    const p = new THREE.Mesh(innerCupGeo, innerMat);
    p.position.set(0, 0.03, 0.045 + (i % 2) * 0.008);
    p.rotation.x = 0.34 + (i / 6) * 0.08;
    p.castShadow = true;
    holder.add(p);
    group.add(holder);
  }

  // Whorl 3: Ruffled middle petals (7 petals)
  const midPetalGeo = createSculptedPetalGeometry({
    width: 0.26,
    length: 0.33,
    cupDepth: 0.105,
    tipCurl: 0.075,
    ruffleAmp: 0.015,
    segsU: 8,
    segsV: 10,
  });
  for (let i = 0; i < 7; i++) {
    const holder = new THREE.Group();
    holder.rotation.y = i * 2.39996 + 0.95;
    const p = new THREE.Mesh(midPetalGeo, outerMat);
    p.position.set(0, 0.015, 0.078 + (i % 2) * 0.012);
    p.rotation.x = 0.54 + (i % 3) * 0.07;
    p.castShadow = true;
    p.receiveShadow = true;
    holder.add(p);
    group.add(holder);
  }

  // Whorl 4: Broad outer reflexed petals (8 petals)
  const outerPetalGeo = createSculptedPetalGeometry({
    width: 0.31,
    length: 0.37,
    cupDepth: 0.115,
    tipCurl: 0.13,
    ruffleAmp: 0.02,
    segsU: 8,
    segsV: 10,
  });
  for (let i = 0; i < 8; i++) {
    const holder = new THREE.Group();
    holder.rotation.y = i * 2.39996 + 1.5;
    const p = new THREE.Mesh(outerPetalGeo, outerMat);
    p.position.set(0, -0.005, 0.115 + (i % 3) * 0.01);
    p.rotation.x = 0.78 + (i % 2) * 0.12;
    p.castShadow = true;
    p.receiveShadow = true;
    holder.add(p);
    group.add(holder);
  }

  // Sculpted green receptacle + 5-pointed star calyx sepals (realistic rose underside!)
  const stemMat = createStemMaterial();
  const calyxCup = new THREE.Mesh(
    new THREE.LatheGeometry(
      [
        new THREE.Vector2(0.022, -0.11),
        new THREE.Vector2(0.075, -0.045),
        new THREE.Vector2(0.088, 0.005),
      ],
      10
    ),
    stemMat
  );
  group.add(calyxCup);

  const sepalGeo = createSculptedPetalGeometry({
    width: 0.07,
    length: 0.18,
    cupDepth: 0.02,
    tipCurl: 0.04,
    pointedTip: true,
    ruffleAmp: 0.004,
    segsU: 4,
    segsV: 6,
  });
  const sepalMat = createFoliageMaterial("#496840");
  for (let i = 0; i < 5; i++) {
    const holder = new THREE.Group();
    holder.rotation.y = (i / 5) * Math.PI * 2;
    const sepal = new THREE.Mesh(sepalGeo, sepalMat);
    sepal.position.set(0, -0.01, 0.07);
    sepal.rotation.x = 1.28;
    holder.add(sepal);
    group.add(holder);
  }

  group.add(buildStemWithLeaves(2.15, 0.024, 2, "#4a6641"));
  return group;
}

/**
 * 3. Sunflower (28 ray petals + Fibonacci seed dome + rear green bract involucre)
 */
export function buildSunflowerBloom(hex: string, innerHex: string): THREE.Group {
  const group = new THREE.Group();
  const discTex = getSunflowerDiscTexture();

  const discGeo = new THREE.SphereGeometry(
    0.22,
    24,
    14,
    0,
    Math.PI * 2,
    0,
    Math.PI * 0.55
  );
  const discMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color("#ffffff"),
    map: discTex.map,
    bumpMap: discTex.bumpMap,
    bumpScale: 0.025,
    roughness: 0.9,
  });
  const disc = new THREE.Mesh(discGeo, discMat);
  disc.scale.set(1, 0.4, 1);
  disc.position.y = 0.02;
  disc.castShadow = true;
  disc.receiveShadow = true;
  group.add(disc);

  // Subtle amber pollen collar around disc
  const collarRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.185, 0.028, 8, 28),
    new THREE.MeshStandardMaterial({
      color: new THREE.Color(innerHex || "#6e4616"),
      roughness: 0.85,
    })
  );
  collarRing.rotation.x = Math.PI / 2;
  collarRing.position.y = 0.03;
  group.add(collarRing);

  // 28 grooved golden ray petals in 2 staggered rings
  const rayGeo = createSculptedPetalGeometry({
    width: 0.125,
    length: 0.42,
    cupDepth: 0.028,
    tipCurl: 0.065,
    pointedTip: true,
    ruffleAmp: 0.008,
    segsU: 6,
    segsV: 10,
  });
  const rayMat = createPetalMaterial(hex, {
    sheenColor: "#ffeb99",
    roughness: 0.52,
    texPair: getTulipTextureSet(),
    bumpScale: 0.01,
  });

  for (let i = 0; i < 28; i++) {
    const holder = new THREE.Group();
    holder.rotation.y = (i / 28) * Math.PI * 2;
    const p = new THREE.Mesh(rayGeo, rayMat);
    p.position.set(0, 0.01 + (i % 2) * 0.014, 0.175);
    p.rotation.x = i % 2 === 0 ? 1.36 : 1.22;
    p.castShadow = true;
    p.receiveShadow = true;
    holder.add(p);
    group.add(holder);
  }

  // Green involucre bract ring underneath sunflower head (for 360° back realism)
  const bractGeo = createSculptedPetalGeometry({
    width: 0.09,
    length: 0.16,
    cupDepth: 0.02,
    tipCurl: 0.03,
    pointedTip: true,
    segsU: 4,
    segsV: 6,
  });
  const bractMat = createFoliageMaterial("#486939");
  for (let i = 0; i < 14; i++) {
    const holder = new THREE.Group();
    holder.rotation.y = (i / 14) * Math.PI * 2 + 0.15;
    const bract = new THREE.Mesh(bractGeo, bractMat);
    bract.position.set(0, -0.02, 0.15);
    bract.rotation.x = 1.68;
    holder.add(bract);
    group.add(holder);
  }

  group.add(buildStemWithLeaves(2.15, 0.036, 2, "#4d6d3d"));
  return group;
}

/**
 * 4. Dutch Tulip (6 deeply cupped striated chalice petals + clasping leaf)
 */
export function buildTulipBloom(hex: string, innerHex: string): THREE.Group {
  const group = new THREE.Group();
  const tulipTex = getTulipTextureSet();
  const petalMat = createPetalMaterial(hex, {
    sheenColor: innerHex,
    roughness: 0.34,
    texPair: tulipTex,
    bumpScale: 0.008,
  });

  const petalGeo = createSculptedPetalGeometry({
    width: 0.29,
    length: 0.54,
    cupDepth: 0.145,
    tipCurl: -0.055,
    ruffleAmp: 0.006,
    segsU: 8,
    segsV: 12,
  });

  for (let i = 0; i < 6; i++) {
    const isInner = i % 2 === 1;
    const holder = new THREE.Group();
    holder.rotation.y = (i / 6) * Math.PI * 2;
    const p = new THREE.Mesh(petalGeo, petalMat);
    p.position.set(0, 0.01, isInner ? 0.048 : 0.075);
    p.rotation.x = isInner ? 0.12 : 0.22;
    p.castShadow = true;
    p.receiveShadow = true;
    holder.add(p);
    group.add(holder);
  }

  group.add(buildStemWithLeaves(2.15, 0.028, 2, "#577b4f"));
  return group;
}

/**
 * 5. Phalaenopsis Orchid Spray (4 arching moth orchids + 2 terminal buds)
 */
export function buildOrchidSpray(hex: string, innerHex: string): THREE.Group {
  const group = new THREE.Group();
  const tulipTex = getTulipTextureSet();
  const petalMat = createPetalMaterial(hex, {
    sheenColor: "#ffffff",
    roughness: 0.4,
    texPair: tulipTex,
    bumpScale: 0.008,
  });
  const lipMat = createPetalMaterial(innerHex || "#d4af37", {
    sheenColor: "#ffffff",
    roughness: 0.44,
    texPair: tulipTex,
  });

  const wingGeo = createSculptedPetalGeometry({
    width: 0.25,
    length: 0.28,
    cupDepth: 0.04,
    tipCurl: 0.02,
    ruffleAmp: 0.01,
    segsU: 6,
    segsV: 8,
  });
  const sepalGeo = createSculptedPetalGeometry({
    width: 0.14,
    length: 0.24,
    cupDepth: 0.03,
    tipCurl: 0.02,
    pointedTip: true,
    segsU: 6,
    segsV: 8,
  });
  const lipGeo = createSculptedPetalGeometry({
    width: 0.11,
    length: 0.15,
    cupDepth: 0.05,
    tipCurl: 0.045,
    pointedTip: true,
    segsU: 5,
    segsV: 7,
  });

  const offsets = [
    new THREE.Vector3(0.02, 0.34, 0.05),
    new THREE.Vector3(-0.14, 0.14, 0.11),
    new THREE.Vector3(0.15, -0.04, 0.15),
    new THREE.Vector3(-0.08, -0.22, 0.18),
  ];

  offsets.forEach((pos, idx) => {
    const bloom = new THREE.Group();
    bloom.position.copy(pos);
    bloom.rotation.set(0.32, idx % 2 === 0 ? -0.25 : 0.25, 0);

    const dorsal = new THREE.Mesh(sepalGeo, petalMat);
    dorsal.position.y = 0.04;
    dorsal.rotation.x = 0.25;
    bloom.add(dorsal);

    [-1, 1].forEach((side) => {
      const wing = new THREE.Mesh(wingGeo, petalMat);
      wing.rotation.z = side * -1.35;
      wing.rotation.x = 0.35;
      wing.position.set(side * 0.04, 0, 0);
      wing.castShadow = true;
      bloom.add(wing);

      const lower = new THREE.Mesh(sepalGeo, petalMat);
      lower.rotation.z = side * -2.45;
      lower.rotation.x = 0.3;
      bloom.add(lower);
    });

    const lip = new THREE.Mesh(lipGeo, lipMat);
    lip.rotation.x = 1.1;
    lip.position.set(0, -0.02, 0.04);
    bloom.add(lip);

    group.add(bloom);
  });

  // 2 small terminal orchid buds at spike tip
  const budMat = createPetalMaterial(hex, { roughness: 0.5 });
  const tipBudGeo = new THREE.SphereGeometry(0.045, 10, 8);
  tipBudGeo.scale(0.85, 1.25, 0.85);
  [
    new THREE.Vector3(-0.04, 0.5, 0.02),
    new THREE.Vector3(0.05, 0.58, 0.0),
  ].forEach((bp) => {
    const b = new THREE.Mesh(tipBudGeo, budMat);
    b.position.copy(bp);
    group.add(b);
  });

  group.add(buildStemWithLeaves(2.15, 0.022, 1, "#4e6d44"));
  return group;
}

/**
 * 6. Baby's Breath (Airy Gypsophila cloud of 36 delicate 5-lobed white rosettes)
 */
export function buildBabysBreath(hex: string): THREE.Group {
  const group = new THREE.Group();

  // Build 5-lobed star floret shape extruded minimally into an authentic tiny blossom
  const starShape = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    const r = i % 2 === 0 ? 0.036 : 0.017;
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    if (i === 0) starShape.moveTo(x, y);
    else starShape.lineTo(x, y);
  }
  starShape.closePath();

  const blossomGeo = new THREE.ExtrudeGeometry(starShape, {
    depth: 0.014,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.007,
    bevelSegments: 2,
    curveSegments: 4,
  });
  blossomGeo.center();

  const blossomMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(hex),
    roughness: 0.6,
    sheen: 0.45,
    sheenColor: new THREE.Color("#ffffff"),
  });
  const twigMat = createStemMaterial();

  const twigCount = 34;
  const instancedBlossoms = new THREE.InstancedMesh(blossomGeo, blossomMat, twigCount);
  const dummy = new THREE.Object3D();
  const baseCol = new THREE.Color(hex);
  const tintCol = new THREE.Color();

  for (let i = 0; i < twigCount; i++) {
    const phi = i * 2.39996;
    const rad = 0.07 + Math.sqrt(i / twigCount) * 0.38;
    const tx = Math.cos(phi) * rad;
    const tz = Math.sin(phi) * rad;
    const ty = 0.05 + (1 - rad) * 0.3 + ((i % 3) - 1) * 0.055;

    const twigCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, -0.36, 0),
      new THREE.Vector3(tx * 0.5, -0.08, tz * 0.5),
      new THREE.Vector3(tx, ty, tz),
    ]);
    const twig = new THREE.Mesh(
      new THREE.TubeGeometry(twigCurve, 5, 0.0045, 4, false),
      twigMat
    );
    group.add(twig);

    dummy.position.set(tx, ty, tz);
    const s = 0.78 + (i % 5) * 0.14;
    dummy.scale.setScalar(s);
    dummy.rotation.set(i * 0.7, phi, 0.3);
    dummy.updateMatrix();
    instancedBlossoms.setMatrixAt(i, dummy.matrix);

    tintCol.copy(baseCol).offsetHSL(0, 0, ((i % 3) - 1) * 0.025);
    instancedBlossoms.setColorAt(i, tintCol);
  }
  instancedBlossoms.instanceMatrix.needsUpdate = true;
  if (instancedBlossoms.instanceColor) {
    instancedBlossoms.instanceColor.needsUpdate = true;
  }
  instancedBlossoms.computeBoundingSphere();
  group.add(instancedBlossoms);

  group.add(buildStemWithLeaves(1.95, 0.018, 0));
  return group;
}

/**
 * 7. Silver-Dollar Eucalyptus Sprig (rounded sculpted cupped sage leaves along arching stem)
 */
export function buildEucalyptusSprig(hex: string): THREE.Group {
  const group = new THREE.Group();
  const leafMat = createFoliageMaterial(hex);
  const leafGeo = createSculptedPetalGeometry({
    width: 0.22,
    length: 0.23,
    cupDepth: 0.032,
    tipCurl: 0.022,
    pointedTip: false,
    ruffleAmp: 0.008,
    basePinch: 0.3,
    segsU: 6,
    segsV: 8,
  });

  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, -1.75, 0),
    new THREE.Vector3(0.06, -0.5, 0.03),
    new THREE.Vector3(0.14, 0.42, -0.02),
  ]);
  const stem = new THREE.Mesh(
    new THREE.TubeGeometry(curve, 12, 0.014, 6, false),
    createStemMaterial()
  );
  stem.castShadow = true;
  group.add(stem);

  for (let i = 0; i < 14; i++) {
    const t = 0.38 + (i / 14) * 0.6;
    const pt = curve.getPoint(t);
    const side = i % 2 === 0 ? 1 : -1;
    const leaf = new THREE.Mesh(leafGeo, leafMat);
    const scale = 1.05 - (i / 14) * 0.42;
    leaf.scale.setScalar(scale);
    leaf.position.set(
      pt.x + side * 0.045 * scale,
      pt.y,
      pt.z + ((i % 3) - 1) * 0.025
    );
    leaf.rotation.set(0.32, side * 0.68, side * 0.48);
    leaf.castShadow = true;
    leaf.receiveShadow = true;
    group.add(leaf);
  }

  return group;
}

export function buildPeonyBloom(hex: string, innerHex: string): THREE.Group {
  const group = new THREE.Group();
  const outerTex = getRoseTextureSet();
  const innerTex = getRoseTextureSet();

  const outerMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(hex),
    map: outerTex.map,
    bumpMap: outerTex.bumpMap,
    bumpScale: 0.018,
    roughness: 0.56,
    metalness: 0,
    sheen: 0.65,
    sheenColor: new THREE.Color("#fff5f7"),
    side: THREE.DoubleSide,
  });

  const innerMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(innerHex),
    map: innerTex.map,
    bumpMap: innerTex.bumpMap,
    bumpScale: 0.016,
    roughness: 0.58,
    metalness: 0,
    sheen: 0.58,
    sheenColor: new THREE.Color("#ffeaf0"),
    side: THREE.DoubleSide,
  });

  const stemCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, -1.6, 0),
    new THREE.Vector3(0.03, -0.7, 0.02),
    new THREE.Vector3(0, 0, 0),
  ]);
  const stem = new THREE.Mesh(
    new THREE.TubeGeometry(stemCurve, 12, 0.024, 7, false),
    createStemMaterial()
  );
  stem.castShadow = true;
  group.add(stem);

  const outerGeo = createSculptedPetalGeometry({
    width: 0.34,
    length: 0.34,
    cupDepth: 0.085,
    tipCurl: 0.06,
    ruffleAmp: 0.026,
    basePinch: 0.24,
    segsU: 10,
    segsV: 12,
  });
  const midGeo = createSculptedPetalGeometry({
    width: 0.26,
    length: 0.28,
    cupDepth: 0.095,
    tipCurl: 0.035,
    ruffleAmp: 0.028,
    basePinch: 0.22,
    segsU: 8,
    segsV: 10,
  });

  // 4 lush concentric peony whorls
  const rings = [
    { count: 10, radius: 0.055, tilt: 0.42, geo: midGeo, mat: innerMat, y: 0.08 },
    { count: 12, radius: 0.1, tilt: 0.68, geo: midGeo, mat: innerMat, y: 0.05 },
    { count: 11, radius: 0.14, tilt: 0.96, geo: outerGeo, mat: outerMat, y: 0.02 },
    { count: 9, radius: 0.17, tilt: 1.24, geo: outerGeo, mat: outerMat, y: -0.02 },
  ];

  rings.forEach((ring, rIdx) => {
    for (let i = 0; i < ring.count; i++) {
      const ang = (i / ring.count) * Math.PI * 2 + rIdx * 0.45;
      const pivot = new THREE.Group();
      pivot.position.set(Math.cos(ang) * ring.radius, ring.y, Math.sin(ang) * ring.radius);
      pivot.rotation.order = "YXZ";
      pivot.rotation.y = -ang + Math.PI * 0.5;
      pivot.rotation.x = ring.tilt + ((i % 3) - 1) * 0.06;
      const petal = new THREE.Mesh(ring.geo, ring.mat);
      petal.castShadow = true;
      petal.receiveShadow = true;
      pivot.add(petal);
      group.add(pivot);
    }
  });

  return group;
}

export function buildCarnationBloom(hex: string, innerHex: string): THREE.Group {
  const group = new THREE.Group();
  const tex = getRoseTextureSet();
  const mat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(hex),
    map: tex.map,
    bumpMap: tex.bumpMap,
    bumpScale: 0.022,
    roughness: 0.64,
    metalness: 0,
    sheen: 0.5,
    sheenColor: new THREE.Color("#ffffff"),
    side: THREE.DoubleSide,
  });

  const stemCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, -1.55, 0),
    new THREE.Vector3(-0.02, -0.7, 0.01),
    new THREE.Vector3(0, 0, 0),
  ]);
  const stem = new THREE.Mesh(
    new THREE.TubeGeometry(stemCurve, 10, 0.019, 6, false),
    createStemMaterial()
  );
  stem.castShadow = true;
  group.add(stem);

  const calyx = new THREE.Mesh(
    new THREE.ConeGeometry(0.085, 0.16, 10),
    createStemMaterial()
  );
  calyx.position.y = -0.04;
  calyx.rotation.x = Math.PI;
  group.add(calyx);

  const petalGeo = createSculptedPetalGeometry({
    width: 0.22,
    length: 0.23,
    cupDepth: 0.055,
    tipCurl: 0.02,
    ruffleAmp: 0.036,
    basePinch: 0.18,
    segsU: 10,
    segsV: 10,
  });

  for (let w = 0; w < 3; w++) {
    const count = 8 + w * 2;
    const tilt = 0.45 + w * 0.34;
    const radius = 0.03 + w * 0.035;
    for (let i = 0; i < count; i++) {
      const ang = (i / count) * Math.PI * 2 + w * 0.38;
      const p = new THREE.Group();
      p.position.set(Math.cos(ang) * radius, 0.06 - w * 0.015, Math.sin(ang) * radius);
      p.rotation.order = "YXZ";
      p.rotation.y = -ang + Math.PI * 0.5;
      p.rotation.x = tilt + ((i % 2) * 0.08);
      const mesh = new THREE.Mesh(petalGeo, mat);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      p.add(mesh);
      group.add(p);
    }
  }

  return group;
}

export function buildDaisyBloom(hex: string, innerHex: string): THREE.Group {
  const group = new THREE.Group();
  const petalMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(hex),
    roughness: 0.52,
    metalness: 0,
    sheen: 0.35,
    sheenColor: new THREE.Color("#ffffff"),
    side: THREE.DoubleSide,
  });

  const stem = new THREE.Mesh(
    new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, -1.55, 0),
        new THREE.Vector3(0.02, -0.65, -0.01),
        new THREE.Vector3(0, 0, 0),
      ]),
      10,
      0.016,
      6,
      false
    ),
    createStemMaterial()
  );
  stem.castShadow = true;
  group.add(stem);

  const centerMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(innerHex || "#EAB839"),
    roughness: 0.88,
    metalness: 0,
  });
  const center = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 10), centerMat);
  center.scale.set(1, 0.45, 1);
  center.position.y = 0.03;
  group.add(center);

  const rayGeo = createSculptedPetalGeometry({
    width: 0.085,
    length: 0.28,
    cupDepth: 0.022,
    tipCurl: 0.028,
    pointedTip: true,
    ruffleAmp: 0.006,
    basePinch: 0.35,
    segsU: 5,
    segsV: 8,
  });

  const rayCount = 16;
  for (let i = 0; i < rayCount; i++) {
    const ang = (i / rayCount) * Math.PI * 2;
    const pivot = new THREE.Group();
    pivot.position.set(Math.cos(ang) * 0.085, 0.02, Math.sin(ang) * 0.085);
    pivot.rotation.order = "YXZ";
    pivot.rotation.y = -ang + Math.PI * 0.5;
    pivot.rotation.x = 1.44 + (i % 2) * 0.07;
    const petal = new THREE.Mesh(rayGeo, petalMat);
    petal.castShadow = true;
    pivot.add(petal);
    group.add(pivot);
  }

  return group;
}

function buildFlowerById(
  flowerId: FlowerId,
  hex: string,
  innerHex: string
): THREE.Group {
  switch (flowerId) {
    case "pink-lily":
    case "white-lily":
      return buildLilyBloom(hex, innerHex);
    case "pink-rose":
    case "red-rose":
    case "white-rose":
      return buildRoseBloom(hex, innerHex);
    case "sunflower":
      return buildSunflowerBloom(hex, innerHex);
    case "tulip":
      return buildTulipBloom(hex, innerHex);
    case "orchid":
      return buildOrchidSpray(hex, innerHex);
    case "peony":
      return buildPeonyBloom(hex, innerHex);
    case "hydrangea":
      return buildPeonyBloom(hex, innerHex);
    case "carnation":
      return buildCarnationBloom(hex, innerHex);
    case "daisy":
      return buildDaisyBloom(hex, innerHex);
    case "babys-breath":
      return buildBabysBreath(hex);
    case "eucalyptus":
      return buildEucalyptusSprig(hex);
  }
}

/**
 * 360-Degree Sculpted Multi-Layered Wrapping Paper Assembly + Natural Exposed Stems
 */
function buildWrappingAssembly(wrapping: WrappingOption): THREE.Group {
  const group = new THREE.Group();
  const isKraft = wrapping.id === "kraft-paper";
  const paperTex = getPaperTextureSet(isKraft);
  const isTransparent = Boolean(wrapping.opacity);

  const outerMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(wrapping.outerHex),
    map: isTransparent ? null : paperTex.map,
    bumpMap: paperTex.bumpMap,
    bumpScale: isTransparent ? 0.005 : 0.015,
    roughness: wrapping.roughness,
    metalness: 0.0,
    transparent: isTransparent,
    opacity: wrapping.opacity ?? 1,
    clearcoat: isTransparent ? 0.9 : 0.05,
    clearcoatRoughness: isTransparent ? 0.15 : 0.7,
    sheen: isTransparent ? 0.25 : 0.48,
    sheenColor: new THREE.Color("#ffffff"),
    side: THREE.DoubleSide,
  });

  const innerMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(wrapping.innerHex),
    map: isTransparent ? null : paperTex.map,
    bumpMap: paperTex.bumpMap,
    bumpScale: 0.012,
    roughness: Math.min(0.95, wrapping.roughness + 0.05),
    transparent: isTransparent,
    opacity: isTransparent ? Math.min(0.55, (wrapping.opacity ?? 0.36) + 0.14) : 1,
    sheen: 0.4,
    sheenColor: new THREE.Color("#ffffff"),
    side: THREE.DoubleSide,
  });

  // Sculpted radial paper fan sheet (curved PlaneGeometry for natural pleated folds)
  const makePleatedFanSheet = (w: number, h: number, cup: number) => {
    const geo = new THREE.PlaneGeometry(w, h, 14, 16);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const u = THREE.MathUtils.clamp(pos.getX(i) / (w * 0.5), -1, 1);
      const vNorm = THREE.MathUtils.clamp((pos.getY(i) + h * 0.5) / h, 0, 1);
      // Fan wider toward top edge, cinched toward bottom waist
      const x = u * (w * 0.5) * (0.28 + 0.72 * Math.pow(vNorm, 0.85));
      const y = vNorm * h;
      const pleat = Math.sin(u * Math.PI * 2.2) * 0.05 * vNorm;
      const curveBack = (u * u) * cup * (0.4 + 0.6 * vNorm) - vNorm * 0.14;
      pos.setXYZ(i, x, y, pleat + curveBack);
    }
    pos.needsUpdate = true;
    geo.computeVertexNormals();
    geo.computeBoundingSphere();
    return geo;
  };

  const outerSheetGeo = makePleatedFanSheet(1.78, 2.25, 0.34);
  const innerSheetGeo = makePleatedFanSheet(1.58, 2.02, 0.28);

  // 5 outer architectural fan sheets wrapping around sides and back (360° seamless silhouette!)
  const sheetAngles = [-2.25, -1.4, Math.PI, 1.4, 2.25];
  sheetAngles.forEach((az, idx) => {
    const holder = new THREE.Group();
    holder.rotation.y = az;
    const sheet = new THREE.Mesh(outerSheetGeo, outerMat);
    sheet.position.set(0, -0.35 + (idx % 2) * 0.06, -0.58);
    sheet.rotation.x = -0.22;
    sheet.castShadow = true;
    sheet.receiveShadow = true;
    holder.add(sheet);
    group.add(holder);
  });

  // 3 contrasting inner paper sheets peeking above the outer folds (signature blush + white layers!)
  [-1.15, Math.PI, 1.15].forEach((az, idx) => {
    const holder = new THREE.Group();
    holder.rotation.y = az + 0.2;
    const sheet = new THREE.Mesh(innerSheetGeo, innerMat);
    sheet.position.set(0, -0.22 + (idx === 1 ? 0.08 : 0), -0.46);
    sheet.rotation.x = -0.18;
    sheet.receiveShadow = true;
    holder.add(sheet);
    group.add(holder);
  });

  // 360-degree flared pleated waist collar
  const collarPoints = [
    new THREE.Vector2(0.28, -0.36),
    new THREE.Vector2(0.42, 0.04),
    new THREE.Vector2(0.98, 0.56),
    new THREE.Vector2(1.42, 0.98),
  ];
  const collarGeo = new THREE.LatheGeometry(collarPoints, 40, 0, Math.PI * 2);
  const cPos = collarGeo.attributes.position;
  for (let i = 0; i < cPos.count; i++) {
    const x = cPos.getX(i);
    const y = cPos.getY(i);
    const z = cPos.getZ(i);
    const angle = Math.atan2(z, x);
    // Gentle front V-dip so front focal lilies & roses shine cleanly while back collar cradles stems
    const frontDip = z > 0 ? Math.max(0, z) * 0.34 : 0;
    const pleat = 1 + 0.085 * Math.sin(angle * 8) * Math.max(0, y);
    cPos.setXYZ(i, x * pleat, y - frontDip, z * pleat);
  }
  cPos.needsUpdate = true;
  collarGeo.computeVertexNormals();
  collarGeo.computeBoundingSphere();

  const collarOuter = new THREE.Mesh(collarGeo, outerMat);
  collarOuter.position.y = -0.16;
  collarOuter.castShadow = true;
  collarOuter.receiveShadow = true;
  group.add(collarOuter);

  const cuffGeo = collarGeo.clone();
  cuffGeo.scale(0.92, 0.94, 0.92);
  const cuffMesh = new THREE.Mesh(cuffGeo, innerMat);
  cuffMesh.position.y = -0.05;
  cuffMesh.receiveShadow = true;
  group.add(cuffMesh);

  // Tailored overlapping lower paper cone sleeve
  const lowerConeGeo = new THREE.CylinderGeometry(0.3, 0.38, 0.96, 30, 1, true);
  const lowerCone = new THREE.Mesh(lowerConeGeo, outerMat);
  lowerCone.position.y = -0.78;
  lowerCone.castShadow = true;
  lowerCone.receiveShadow = true;
  group.add(lowerCone);

  // Exposed hand-tied green botanical stems emerging neatly from base
  const stemMat = createStemMaterial();
  for (let i = 0; i < 11; i++) {
    const a = (i / 11) * Math.PI * 2;
    const r = i === 0 ? 0 : 0.065 + (i % 3) * 0.032;
    const stem = new THREE.Mesh(
      new THREE.CylinderGeometry(0.023, 0.02, 0.66, 8),
      stemMat
    );
    stem.position.set(Math.cos(a) * r, -1.35, Math.sin(a) * r);
    stem.rotation.z = Math.cos(a) * 0.085;
    stem.rotation.x = Math.sin(a) * 0.085;
    stem.castShadow = true;
    group.add(stem);
  }

  return group;
}

/**
 * Luxurious Double-Loop Satin Ribbon Bow + Flowing Hanging Tails
 */
function buildSatinRibbonBow(ribbon: RibbonOption): THREE.Group {
  const group = new THREE.Group();
  const mat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(ribbon.hex),
    bumpMap: getSatinRibbonBumpTexture(),
    bumpScale: 0.008,
    roughness: 0.24,
    metalness: 0.06,
    sheen: 1.0,
    sheenRoughness: 0.22,
    sheenColor: new THREE.Color(ribbon.sheenHex),
    clearcoat: 0.28,
    clearcoatRoughness: 0.32,
    side: THREE.DoubleSide,
  });

  // 360° Waist wrap band
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.308, 0.045, 12, 36), mat);
  band.rotation.x = Math.PI / 2;
  band.scale.set(1, 1, 1.48);
  group.add(band);

  // Pinched center satin knot
  const knot = new THREE.Mesh(new THREE.SphereGeometry(0.086, 16, 12), mat);
  knot.scale.set(1.15, 0.92, 0.86);
  knot.position.set(0, 0, 0.33);
  knot.castShadow = true;
  group.add(knot);

  // Outer generous bow loops + inner secondary loops
  [-1, 1].forEach((side) => {
    const outerLoopCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0.32),
      new THREE.Vector3(side * 0.28, 0.16, 0.39),
      new THREE.Vector3(side * 0.43, 0.02, 0.31),
      new THREE.Vector3(side * 0.26, -0.11, 0.3),
      new THREE.Vector3(0, -0.01, 0.32),
    ]);
    const outerLoopGeo = new THREE.TubeGeometry(outerLoopCurve, 26, 0.056, 10, false);
    outerLoopGeo.scale(1, 1.38, 0.42);
    const outerLoopMesh = new THREE.Mesh(outerLoopGeo, mat);
    outerLoopMesh.castShadow = true;
    group.add(outerLoopMesh);

    const innerLoopCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.01, 0.34),
      new THREE.Vector3(side * 0.17, 0.11, 0.4),
      new THREE.Vector3(side * 0.27, 0.02, 0.36),
      new THREE.Vector3(side * 0.15, -0.06, 0.34),
      new THREE.Vector3(0, -0.01, 0.34),
    ]);
    const innerLoopGeo = new THREE.TubeGeometry(innerLoopCurve, 20, 0.04, 8, false);
    innerLoopGeo.scale(1, 1.25, 0.4);
    const innerLoopMesh = new THREE.Mesh(innerLoopGeo, mat);
    innerLoopMesh.castShadow = true;
    group.add(innerLoopMesh);
  });

  // Two flowing draped ribbon tails
  [-1, 1].forEach((side) => {
    const tailCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.03, -0.02, 0.33),
      new THREE.Vector3(side * 0.14, -0.34, 0.39),
      new THREE.Vector3(side * 0.24, -0.74, 0.35),
      new THREE.Vector3(side * 0.3, -1.06, 0.4),
    ]);
    const tailGeo = new THREE.TubeGeometry(tailCurve, 22, 0.05, 8, false);
    tailGeo.scale(1.52, 1, 0.18);
    const tailMesh = new THREE.Mesh(tailGeo, mat);
    tailMesh.castShadow = true;
    group.add(tailMesh);
  });

  group.position.set(0, -0.34, 0);
  return group;
}

/**
 * Assemble complete full-round 360-degree luxury bouquet:
 * - Hero focal lilies prominently crowned in front-center while filling 360° volume
 * - Green lily buds rising naturally toward upper rear crown
 * - Multi-whorl roses distributed radially around front, sides, and back so every viewing angle has depth
 * - Airy baby's breath corymbs and cupped eucalyptus framing 360° perimeter
 * - Sculpted multi-sheet wrapping & satin bow
 */
export function buildBouquetGroup(config: BouquetConfiguration): THREE.Group {
  const root = new THREE.Group();

  const wrapping =
    WRAPPING_OPTIONS.find((w) => w.id === config.wrappingId) ?? WRAPPING_OPTIONS[0];
  const ribbon =
    RIBBON_OPTIONS.find((r) => r.id === config.ribbonId) ?? RIBBON_OPTIONS[0];

  const focalBlooms: Array<{ flowerId: FlowerId; hex: string; innerHex: string }> = [];
  const roseBlooms: Array<{ flowerId: FlowerId; hex: string; innerHex: string }> = [];
  const accentBlooms: Array<{ flowerId: FlowerId; hex: string; innerHex: string }> = [];
  const fillerBlooms: Array<{ flowerId: FlowerId; hex: string; innerHex: string }> = [];
  const foliageBlooms: Array<{ flowerId: FlowerId; hex: string; innerHex: string }> = [];

  for (const item of config.flowers) {
    if (item.quantity <= 0) continue;
    const def = FLOWERS_CATALOG.find((f) => f.id === item.flowerId);
    if (!def) continue;
    const colorObj = def.colors.find((c) => c.id === item.colorId) ?? def.colors[0];
    const count = Math.min(item.quantity, 18);

    for (let i = 0; i < count; i++) {
      const entry = {
        flowerId: item.flowerId,
        hex: colorObj.hex,
        innerHex: colorObj.innerHex ?? colorObj.hex,
      };
      if (def.category === "focal") focalBlooms.push(entry);
      else if (def.category === "rose") roseBlooms.push(entry);
      else if (def.category === "accent") accentBlooms.push(entry);
      else if (def.category === "filler") fillerBlooms.push(entry);
      else foliageBlooms.push(entry);
    }
  }

  if (config.decorations.decorativeFillers) {
    for (let i = 0; i < 2; i++) {
      fillerBlooms.push({
        flowerId: "babys-breath",
        hex: "#FFFFFF",
        innerHex: "#F4EFE6",
      });
    }
  }
  if (config.decorations.extraFoliage) {
    for (let i = 0; i < 2; i++) {
      foliageBlooms.push({
        flowerId: "eucalyptus",
        hex: "#697B68",
        innerHex: "#4F624E",
      });
    }
  }

  const shape = config.shape ?? "classic-dome";
  const seed = Math.max(1, config.arrangementSeed ?? 1);
  let rngState = (seed * 9301 + 49297) % 233280;
  const nextRand = () => {
    rngState = (rngState * 9301 + 49297) % 233280;
    return rngState / 233280;
  };
  const seedOffsetAngle = (seed - 1) * 0.85;

  const spreadMul =
    shape === "airy-meadow" ? 1.24 : shape === "cascading-atelier" ? 1.12 : 1.0;
  const heightVariance =
    shape === "airy-meadow" ? 0.28 : shape === "cascading-atelier" ? 0.34 : 0.1;

  const floralHeadGroup = new THREE.Group();
  floralHeadGroup.name = "floral_head";
  floralHeadGroup.position.set(0, 0.74, 0.02);

  // Helper: orient a stem naturally outward from bouquet heart so front, sides, back & top all look authentic
  const orientOutwardOnDome = (
    obj: THREE.Object3D,
    x: number,
    y: number,
    z: number,
    tiltAmount = 0.72
  ) => {
    obj.position.set(x, y, z);
    const radialAngle = Math.atan2(x, z);
    const radialDist = Math.hypot(x, z);
    obj.rotation.order = "YXZ";
    obj.rotation.y = radialAngle;
    obj.rotation.x = THREE.MathUtils.clamp(radialDist * tiltAmount + 0.16, 0.12, 0.98);
  };

  let hasLilies = false;
  let lilyTint = "#F2B8C6";
  focalBlooms.forEach((entry, idx) => {
    if (entry.flowerId === "pink-lily" || entry.flowerId === "white-lily") {
      hasLilies = true;
      lilyTint = entry.hex;
    }
    const bloom = buildFlowerById(entry.flowerId, entry.hex, entry.innerHex);
    const total = focalBlooms.length;
    const phi = idx * 2.39996 + 0.25 + seedOffsetAngle * 0.45 + (nextRand() - 0.5) * 0.28;
    const r =
      (total === 1 ? 0.06 : 0.22 + Math.sqrt((idx + 0.4) / total) * 0.44) * spreadMul;
    const x = Math.cos(phi) * r;
    const z = Math.sin(phi) * r * 0.85 + 0.08;
    const cascadeLift = shape === "cascading-atelier" ? 0.16 : 0;
    const y =
      0.28 + cascadeLift - r * 0.18 + (idx % 2) * 0.07 + (nextRand() - 0.5) * heightVariance;
    orientOutwardOnDome(bloom, x, y, z, 0.68);
    floralHeadGroup.add(bloom);
  });

  // Tall unopened green lily buds framing upper crown & back
  if (hasLilies) {
    const budPositions = [
      { x: -0.36 * spreadMul, y: 0.74, z: -0.22, rx: -0.16, rz: 0.2 },
      { x: -0.06 * spreadMul, y: 0.9, z: -0.3, rx: -0.22, rz: 0.05 },
      { x: 0.28 * spreadMul, y: 0.84, z: -0.24, rx: -0.18, rz: -0.16 },
      { x: 0.48 * spreadMul, y: 0.64, z: -0.12, rx: -0.12, rz: -0.26 },
    ];
    budPositions.forEach((bp) => {
      const bud = buildLilyBud(lilyTint);
      bud.position.set(bp.x, bp.y + (nextRand() - 0.5) * 0.1, bp.z);
      bud.rotation.set(bp.rx, (nextRand() - 0.5) * 0.35, bp.rz);
      floralHeadGroup.add(bud);
    });
  }

  // Roses distributed across full 360° dome (front focal pockets + side + rear depth)
  roseBlooms.forEach((entry, idx) => {
    const bloom = buildFlowerById(entry.flowerId, entry.hex, entry.innerHex);
    const total = roseBlooms.length;
    const angle =
      (idx / Math.max(1, total)) * Math.PI * 2 + 0.55 + seedOffsetAngle + (nextRand() - 0.5) * 0.3;
    const ringRadius = (0.44 + (idx % 2) * 0.22) * spreadMul;
    const x = Math.cos(angle) * ringRadius;
    const z = Math.sin(angle) * ringRadius * 0.92;
    const y =
      0.2 + (idx % 3) * 0.07 - ringRadius * 0.15 + (nextRand() - 0.5) * heightVariance;
    orientOutwardOnDome(bloom, x, y, z, 0.8);
    floralHeadGroup.add(bloom);
  });

  // Accent blooms (Tulips / Orchids)
  accentBlooms.forEach((entry, idx) => {
    const bloom = buildFlowerById(entry.flowerId, entry.hex, entry.innerHex);
    const angle =
      (idx / Math.max(1, accentBlooms.length)) * Math.PI * 2 -
      0.35 +
      seedOffsetAngle * 0.7 +
      (nextRand() - 0.5) * 0.3;
    const r = (0.46 + (idx % 2) * 0.16) * spreadMul;
    const x = Math.cos(angle) * r;
    const z = Math.sin(angle) * r * 0.88;
    const cascadeDrop = shape === "cascading-atelier" ? -0.14 : 0;
    const y =
      0.38 + cascadeDrop + (idx % 2) * 0.09 + (nextRand() - 0.5) * heightVariance;
    orientOutwardOnDome(bloom, x, y, z, 0.62);
    floralHeadGroup.add(bloom);
  });

  // Baby's Breath clouds distributed around 360° perimeter & gaps
  fillerBlooms.forEach((entry, idx) => {
    const cloud = buildFlowerById(entry.flowerId, entry.hex, entry.innerHex);
    const angle =
      (idx / Math.max(1, fillerBlooms.length)) * Math.PI * 2 +
      0.2 +
      seedOffsetAngle * 0.6 +
      (nextRand() - 0.5) * 0.25;
    const r = (0.56 + (idx % 2) * 0.14) * spreadMul;
    const x = Math.cos(angle) * r;
    const z = Math.sin(angle) * r * 0.88;
    const y = 0.16 + (idx % 2) * 0.14 + (nextRand() - 0.5) * heightVariance * 0.75;
    orientOutwardOnDome(cloud, x, y, z, 0.65);
    floralHeadGroup.add(cloud);
  });

  // Eucalyptus sprigs distributed around sides & back collar
  foliageBlooms.forEach((entry, idx) => {
    const sprig = buildFlowerById(entry.flowerId, entry.hex, entry.innerHex);
    const angle =
      (idx / Math.max(1, foliageBlooms.length)) * Math.PI * 2 +
      0.9 +
      seedOffsetAngle * 0.5;
    const r = 0.64 * spreadMul;
    const x = Math.cos(angle) * r;
    const z = Math.sin(angle) * r * 0.82 - 0.06;
    const y =
      0.34 +
      (shape === "cascading-atelier" ? -0.1 : 0) +
      (idx % 2) * 0.14 +
      (nextRand() - 0.5) * 0.12;
    orientOutwardOnDome(sprig, x, y, z, 0.58);
    floralHeadGroup.add(sprig);
  });

  root.add(floralHeadGroup);
  const wrapAssembly = buildWrappingAssembly(wrapping);
  wrapAssembly.name = "wrap_assembly";
  root.add(wrapAssembly);
  const ribbonBow = buildSatinRibbonBow(ribbon);
  ribbonBow.name = "ribbon_bow";
  root.add(ribbonBow);

  root.position.y = 1.68;
  return root;
}

export function disposeObject3D(obj: THREE.Object3D) {
  obj.traverse((child) => {
    if (child instanceof THREE.InstancedMesh) {
      child.dispose();
    }
    if (child instanceof THREE.Mesh) {
      child.geometry.dispose();
      const mats = Array.isArray(child.material) ? child.material : [child.material];
      mats.forEach((m) => m.dispose());
    }
  });
}
