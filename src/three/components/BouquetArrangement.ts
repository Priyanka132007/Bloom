import * as THREE from "three";
import { BouquetConfiguration, FlowerId } from "../../types/bloomtn";
import {
  FLOWERS_CATALOG,
  RIBBON_OPTIONS,
  WRAPPING_OPTIONS,
} from "../../data/catalog";
import { buildFlowerModel, buildLilyBudModel } from "./FlowerModel";
import { buildHandTiedStem } from "./FlowerStem";
import { buildFoliageAccentSpray } from "./FlowerLeaves";
import { buildBouquetWrapping } from "./BouquetWrapping";
import { buildBouquetRibbon } from "./BouquetRibbon";

interface BloomEntry {
  flowerId: FlowerId;
  hex: string;
  innerHex: string;
}

const WAIST_Y = 0.88;

/**
 * Reusable BouquetArrangement composer assembling a true upright, hand-tied
 * florist bouquet seated flush on the display plinth (y = 0.0):
 * - Exposed trimmed spiral stems (y = 0.0 -> 0.34)
 * - Lower flared wrapping skirt (y = 0.34 -> 0.88)
 * - Large folded satin bow collar & dovetail tails (y = 0.88)
 * - Tall multi-layered editorial wrapping collar (y = 0.88 -> 2.75)
 * - Asymmetrical upright florist bloom hierarchy (y = 1.48 -> 3.05)
 * - Every stem continuously travels from bloom receptacle -> waist tie -> plinth cut end
 */
export function buildBouquetArrangement(config: BouquetConfiguration): THREE.Group {
  const root = new THREE.Group();
  root.name = "bouquet_root";

  const wrapping =
    WRAPPING_OPTIONS.find((w) => w.id === config.wrappingId) ?? WRAPPING_OPTIONS[0];
  const ribbon =
    RIBBON_OPTIONS.find((r) => r.id === config.ribbonId) ?? RIBBON_OPTIONS[0];

  const focalBlooms: BloomEntry[] = [];
  const roseBlooms: BloomEntry[] = [];
  const accentBlooms: BloomEntry[] = [];
  const fillerBlooms: BloomEntry[] = [];
  const foliageBlooms: BloomEntry[] = [];

  for (const item of config.flowers) {
    if (item.quantity <= 0) continue;
    const def = FLOWERS_CATALOG.find((f) => f.id === item.flowerId);
    if (!def) continue;
    const colorObj = def.colors.find((c) => c.id === item.colorId) ?? def.colors[0];
    const count = Math.min(item.quantity, 18);

    for (let i = 0; i < count; i++) {
      const entry: BloomEntry = {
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
    for (let i = 0; i < 3; i++) {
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
  const seedPhase = (seed - 1) * 0.72;

  const spreadMul =
    shape === "airy-meadow" ? 1.2 : shape === "cascading-atelier" ? 1.12 : 1.0;
  const heightSpan =
    shape === "airy-meadow" ? 0.34 : shape === "cascading-atelier" ? 0.42 : 0.22;

  const floralHeadGroup = new THREE.Group();
  floralHeadGroup.name = "floral_head";

  const stemsGroup = new THREE.Group();
  stemsGroup.name = "bouquet_stems";

  const leavesGroup = new THREE.Group();
  leavesGroup.name = "leaf_cluster";

  // Helper: place flower head with natural florist upright-forward pitch & continuous hand-tied stem
  let stemIdx = 0;
  const placeBloomWithStem = (
    bloomObj: THREE.Object3D,
    x: number,
    y: number,
    z: number,
    options?: {
      tiltStrength?: number;
      forwardBias?: number;
      stemRadius?: number;
      scale?: number;
      flowerKey?: string;
    }
  ) => {
    const tiltStrength = options?.tiltStrength ?? 0.56;
    const forwardBias = options?.forwardBias ?? 0.14;
    const stemRadius = options?.stemRadius ?? 0.021;
    const scale = options?.scale ?? 1.0;

    // Slight organic wrapper for individual breeze sway & smooth entrance bloom animation
    const itemWrap = new THREE.Group();
    itemWrap.name = `flower_item_${stemIdx}`;
    itemWrap.userData.swayPhase = nextRand() * Math.PI * 2;
    itemWrap.userData.flowerKey = options?.flowerKey ?? `f-${stemIdx}`;
    itemWrap.position.set(x, y, z);

    const radialAngle = Math.atan2(x, z + forwardBias);
    const radialDist = Math.hypot(x, z);
    itemWrap.rotation.order = "YXZ";
    itemWrap.rotation.y = radialAngle + (nextRand() - 0.5) * 0.26;
    itemWrap.rotation.x = THREE.MathUtils.clamp(
      radialDist * tiltStrength + 0.18 + (nextRand() - 0.5) * 0.12,
      0.1,
      0.92
    );
    itemWrap.rotation.z = (nextRand() - 0.5) * 0.16;

    bloomObj.scale.setScalar(scale);
    itemWrap.add(bloomObj);
    floralHeadGroup.add(itemWrap);

    // Continuous hand-tied florist spiral stem converging through WAIST_Y down to plinth y=0.008
    const spiralAng = stemIdx * 2.39996 + 0.4;
    const waistR = 0.02 + (stemIdx % 5) * 0.024;
    const waistPt = new THREE.Vector3(
      Math.cos(spiralAng) * waistR,
      WAIST_Y,
      Math.sin(spiralAng) * waistR
    );
    // Natural fanned exposed stems resting flush on plinth
    const bottomR = 0.03 + (stemIdx % 6) * 0.028;
    const bottomAngle = spiralAng + Math.PI * 0.18;
    const bottomEnd = new THREE.Vector3(
      Math.cos(bottomAngle) * bottomR,
      0.008,
      Math.sin(bottomAngle) * bottomR
    );

    const stemShade = stemIdx % 2 === 0 ? "#46663d" : "#517247";
    stemsGroup.add(
      buildHandTiedStem({
        bloomBase: new THREE.Vector3(x, y - 0.03, z),
        waistPoint: waistPt,
        bottomEnd,
        radius: stemRadius,
        bowOut: (nextRand() - 0.5) * 0.05,
        hex: stemShade,
      })
    );

    stemIdx++;
  };

  // 1. Focal hero flowers (Lilies, Peonies, Sunflowers, Hydrangeas) — upper prominent tier
  let hasLilies = false;
  let lilyTint = "#F2B8C6";
  focalBlooms.forEach((entry, idx) => {
    if (entry.flowerId === "pink-lily" || entry.flowerId === "white-lily") {
      hasLilies = true;
      lilyTint = entry.hex;
    }
    const bloom = buildFlowerModel(entry.flowerId, entry.hex, entry.innerHex);
    const total = Math.max(1, focalBlooms.length);
    const phi = idx * 2.39996 + 0.3 + seedPhase * 0.5 + (nextRand() - 0.5) * 0.28;
    // Slight frontward weight so hero flowers show majestically in the upright 3/4 view while filling 360°
    const r = (total === 1 ? 0.08 : 0.16 + Math.sqrt((idx + 0.35) / total) * 0.42) * spreadMul;
    const x = Math.cos(phi) * r;
    const z = Math.sin(phi) * r * 0.8 + (idx === 0 ? 0.12 : 0.04);
    const y =
      2.12 +
      (shape === "cascading-atelier" ? 0.14 : 0) -
      r * 0.34 +
      ((idx % 3) - 1) * 0.11 +
      (nextRand() - 0.5) * heightSpan * 0.6;

    const scale =
      entry.flowerId === "hydrangea"
        ? 0.96
        : entry.flowerId === "sunflower"
        ? 0.98
        : 0.95 + nextRand() * 0.14;

    placeBloomWithStem(bloom, x, y, z, {
      tiltStrength: 0.54,
      forwardBias: 0.2,
      stemRadius: 0.025,
      scale,
      flowerKey: `${entry.flowerId}-${idx}`,
    });
  });

  // Tall unopened green lily buds shooting upward naturally above rear floral crown
  if (hasLilies) {
    const budSpecs = [
      { x: -0.34 * spreadMul, y: 2.52, z: -0.18 },
      { x: -0.05 * spreadMul, y: 2.68, z: -0.24 },
      { x: 0.26 * spreadMul, y: 2.6, z: -0.2 },
      { x: 0.46 * spreadMul, y: 2.38, z: -0.12 },
    ];
    budSpecs.forEach((bp, i) => {
      const bud = buildLilyBudModel(lilyTint);
      placeBloomWithStem(
        bud,
        bp.x + (nextRand() - 0.5) * 0.08,
        bp.y + (nextRand() - 0.5) * 0.14,
        bp.z,
        { tiltStrength: 0.28, forwardBias: 0.04, stemRadius: 0.017, scale: 0.95 + (i % 2) * 0.1, flowerKey: `bud-${i}` }
      );
    });
  }

  // 2. Roses & Carnations — lush mid-body volume wrapping seamlessly around 360°
  roseBlooms.forEach((entry, idx) => {
    const bloom = buildFlowerModel(entry.flowerId, entry.hex, entry.innerHex);
    const total = Math.max(1, roseBlooms.length);
    const angle =
      (idx / total) * Math.PI * 2 + 0.45 + seedPhase + (nextRand() - 0.5) * 0.26;
    const tier = idx % 2;
    const ringRadius = (tier === 0 ? 0.36 : 0.54) * spreadMul;
    const x = Math.cos(angle) * ringRadius;
    const z = Math.sin(angle) * ringRadius * 0.88 + 0.02;
    const y =
      (tier === 0 ? 1.98 : 1.72) +
      (nextRand() - 0.5) * heightSpan * 0.7;

    placeBloomWithStem(bloom, x, y, z, {
      tiltStrength: 0.76,
      forwardBias: 0.08,
      stemRadius: 0.021,
      scale: 0.92 + nextRand() * 0.18,
      flowerKey: `${entry.flowerId}-${idx}`,
    });
  });

  // 3. Accent blooms (Tulips, Orchids, Daisies) — tall airy rhythm & side accents
  accentBlooms.forEach((entry, idx) => {
    const bloom = buildFlowerModel(entry.flowerId, entry.hex, entry.innerHex);
    const total = Math.max(1, accentBlooms.length);
    const angle =
      (idx / total) * Math.PI * 2 - 0.35 + seedPhase * 0.65 + (nextRand() - 0.5) * 0.3;
    const isOrchid = entry.flowerId === "orchid";
    const r = (isOrchid ? 0.42 : 0.44 + (idx % 2) * 0.16) * spreadMul;
    const x = Math.cos(angle) * r;
    const z = Math.sin(angle) * r * 0.86;
    const y =
      (isOrchid ? 2.18 : 1.88) +
      (shape === "cascading-atelier" && isOrchid ? -0.1 : 0) +
      (nextRand() - 0.5) * heightSpan;

    placeBloomWithStem(bloom, x, y, z, {
      tiltStrength: isOrchid ? 0.44 : 0.68,
      forwardBias: 0.1,
      stemRadius: 0.017,
      scale: isOrchid ? 1.0 : 0.9 + nextRand() * 0.16,
      flowerKey: `${entry.flowerId}-${idx}`,
    });
  });

  // 4. Baby's Breath clouds — delicate airy sparkle bridging flower spaces & paper rim
  fillerBlooms.forEach((entry, idx) => {
    const cloud = buildFlowerModel(entry.flowerId, entry.hex, entry.innerHex);
    const total = Math.max(1, fillerBlooms.length);
    const angle =
      (idx / total) * Math.PI * 2 + 0.18 + seedPhase * 0.55 + (nextRand() - 0.5) * 0.3;
    const r = (0.48 + (idx % 2) * 0.18) * spreadMul;
    const x = Math.cos(angle) * r;
    const z = Math.sin(angle) * r * 0.85;
    const y = 1.66 + (idx % 3) * 0.19 + (nextRand() - 0.5) * 0.16;

    placeBloomWithStem(cloud, x, y, z, {
      tiltStrength: 0.62,
      forwardBias: 0.05,
      stemRadius: 0.011,
      scale: 0.96 + nextRand() * 0.22,
      flowerKey: `filler-${idx}`,
    });
  });

  // 5. Tall Eucalyptus branches rising organically upward & framing outer collar
  foliageBlooms.forEach((entry, idx) => {
    const sprig = buildFlowerModel(entry.flowerId, entry.hex, entry.innerHex);
    const total = Math.max(1, foliageBlooms.length);
    const angle =
      (idx / total) * Math.PI * 2 + 0.85 + seedPhase * 0.4 + (nextRand() - 0.5) * 0.24;
    const r = (0.34 + (idx % 2) * 0.2) * spreadMul;
    const x = Math.cos(angle) * r;
    const z = Math.sin(angle) * r * 0.72 - 0.12;
    const y = 1.56 + (idx % 2) * 0.14;

    const leafItem = new THREE.Group();
    leafItem.userData.swayPhase = nextRand() * Math.PI * 2;
    leafItem.position.set(x, y, z);
    leafItem.rotation.order = "YXZ";
    leafItem.rotation.y = Math.atan2(x, z);
    leafItem.rotation.x = 0.26 + (idx % 2) * 0.18;
    leafItem.add(sprig);
    leavesGroup.add(leafItem);

    // Stem down to waist
    stemsGroup.add(
      buildHandTiedStem({
        bloomBase: new THREE.Vector3(x, y + 0.02, z),
        waistPoint: new THREE.Vector3(x * 0.12, WAIST_Y, z * 0.12),
        bottomEnd: new THREE.Vector3(x * 0.16, 0.008, z * 0.16),
        radius: 0.014,
        hex: "#586f56",
      })
    );
  });

  // Always add 4 subtle natural botanical greenery spears peeking organically around neckline
  [-2.4, -1.25, 1.25, 2.4].forEach((az, i) => {
    const spray = buildFoliageAccentSpray(i % 2 === 0 ? "#486942" : "#5a7a52", 1.12);
    const item = new THREE.Group();
    item.userData.swayPhase = i * 1.4;
    item.position.set(Math.sin(az) * 0.36 * spreadMul, 1.24, Math.cos(az) * 0.32 - 0.08);
    item.rotation.order = "YXZ";
    item.rotation.y = az;
    item.rotation.x = 0.42;
    item.add(spray);
    leavesGroup.add(item);
  });

  root.add(stemsGroup);
  root.add(leavesGroup);
  root.add(floralHeadGroup);
  root.add(buildBouquetWrapping(wrapping));
  root.add(buildBouquetRibbon(ribbon));

  // Bouquet already sits flush on y = 0.0 plinth via its trimmed stem cut ends!
  root.position.set(0, 0, 0);
  return root;
}
