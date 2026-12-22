import * as THREE from "three";
import { RibbonOption } from "../../types/bloomtn";
import { getSatinRibbonBumpTexture } from "../flowerTextures";

/**
 * Generates a true flat folded satin ribbon strip along a 3D CatmullRomCurve3
 * with optional width taper, subtle concave pinch crease, and optional dovetail notch end.
 */
function createRibbonStripGeometry(params: {
  curve: THREE.CatmullRomCurve3;
  width: number;
  segs?: number;
  widthScale?: (t: number) => number;
  sideDir?: THREE.Vector3;
  dovetailEnd?: boolean;
}): THREE.BufferGeometry {
  const {
    curve,
    width,
    segs = 28,
    widthScale = () => 1,
    sideDir,
    dovetailEnd = false,
  } = params;

  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  const cols = 4; // cross-section crease resolution for realistic satin light catch

  const upRef = new THREE.Vector3(0, 1, 0);

  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    const p = curve.getPoint(t);
    const tangent = curve.getTangent(t).normalize();

    let lateral: THREE.Vector3;
    if (sideDir) {
      lateral = sideDir.clone().projectOnPlane(tangent).normalize();
      if (lateral.lengthSq() < 0.001) lateral.set(1, 0, 0);
    } else {
      lateral = new THREE.Vector3().crossVectors(tangent, upRef).normalize();
      if (lateral.lengthSq() < 0.001) lateral.set(1, 0, 0);
    }
    const normal = new THREE.Vector3().crossVectors(lateral, tangent).normalize();
    const halfW = width * 0.5 * widthScale(t);

    for (let c = 0; c <= cols; c++) {
      const u = c / cols; // 0..1 across width
      const s = (u - 0.5) * 2; // -1..1
      // Subtle center crease so satin highlights shimmer like real woven ribbon
      const camber = (1 - s * s) * 0.009;
      let notchShift = 0;
      if (dovetailEnd && i === segs) {
        // Notched V-cut swallowtail tip
        notchShift = -(1 - Math.abs(s)) * (width * 0.72);
      }

      const vx = p.x + lateral.x * s * halfW + normal.x * camber + tangent.x * notchShift;
      const vy = p.y + lateral.y * s * halfW + normal.y * camber + tangent.y * notchShift;
      const vz = p.z + lateral.z * s * halfW + normal.z * camber + tangent.z * notchShift;

      positions.push(vx, vy, vz);
      uvs.push(u, t * 4);
    }
  }

  const stride = cols + 1;
  for (let i = 0; i < segs; i++) {
    for (let c = 0; c < cols; c++) {
      const a = i * stride + c;
      const b = a + 1;
      const d = (i + 1) * stride + c;
      const e = d + 1;
      indices.push(a, b, d);
      indices.push(b, e, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  geo.computeBoundingSphere();
  return geo;
}

/**
 * Reusable BouquetRibbon component creating a realistic tied silk satin bow:
 * - Wide cinched 360° waist collar band
 * - Creased center satin knot
 * - Two full primary arching loops + two soft secondary inner loops
 * - Two flowing hanging dovetail ribbon tails animated independently in breeze
 */
export function buildBouquetRibbon(ribbon: RibbonOption): THREE.Group {
  const group = new THREE.Group();
  group.name = "ribbon_bow";

  const mat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(ribbon.hex),
    bumpMap: getSatinRibbonBumpTexture(),
    bumpScale: 0.008,
    roughness: 0.24,
    metalness: 0.05,
    sheen: 1.0,
    sheenRoughness: 0.2,
    sheenColor: new THREE.Color(ribbon.sheenHex),
    clearcoat: 0.34,
    clearcoatRoughness: 0.28,
    side: THREE.DoubleSide,
  });

  // 1. Wide 360° cinched waist band (sits tightly around wrapping waist at y = 0.88)
  const bandPts: THREE.Vector3[] = [];
  const bandSegs = 28;
  for (let i = 0; i < bandSegs; i++) {
    const a = (i / bandSegs) * Math.PI * 2;
    const rx = 0.228;
    const rz = 0.222;
    bandPts.push(new THREE.Vector3(Math.sin(a) * rx, 0, Math.cos(a) * rz));
  }
  const bandCurve = new THREE.CatmullRomCurve3(bandPts, true);
  const bandGeo = createRibbonStripGeometry({
    curve: bandCurve,
    width: 0.145,
    segs: 40,
    sideDir: new THREE.Vector3(0, 1, 0),
  });
  const bandMesh = new THREE.Mesh(bandGeo, mat);
  bandMesh.castShadow = true;
  bandMesh.receiveShadow = true;
  group.add(bandMesh);

  // 2. Sculpted pinched central knot wrap
  const knotCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.072, 0.215),
    new THREE.Vector3(0, 0.036, 0.292),
    new THREE.Vector3(0, -0.025, 0.292),
    new THREE.Vector3(0, -0.072, 0.215),
  ]);
  const knotGeo = createRibbonStripGeometry({
    curve: knotCurve,
    width: 0.105,
    segs: 14,
    widthScale: (t) => 0.82 + Math.sin(t * Math.PI) * 0.25,
    sideDir: new THREE.Vector3(1, 0, 0),
  });
  const knotMesh = new THREE.Mesh(knotGeo, mat);
  knotMesh.castShadow = true;
  knotMesh.receiveShadow = true;
  group.add(knotMesh);

  // 3. Generous pleated double satin loops on left & right sides
  const loopsGroup = new THREE.Group();
  loopsGroup.name = "ribbon_loops";

  [-1, 1].forEach((side) => {
    // Primary full outer loop
    const outerCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.035, 0.015, 0.275),
      new THREE.Vector3(side * 0.21, 0.16, 0.34),
      new THREE.Vector3(side * 0.44, 0.1, 0.24),
      new THREE.Vector3(side * 0.42, -0.09, 0.22),
      new THREE.Vector3(side * 0.18, -0.08, 0.3),
      new THREE.Vector3(side * 0.035, -0.01, 0.27),
    ]);
    const outerGeo = createRibbonStripGeometry({
      curve: outerCurve,
      width: 0.145,
      segs: 32,
      widthScale: (t) => 0.56 + Math.sin(t * Math.PI) * 0.56,
      sideDir: new THREE.Vector3(0, 1, 0.32).normalize(),
    });
    const outerMesh = new THREE.Mesh(outerGeo, mat);
    outerMesh.castShadow = true;
    outerMesh.receiveShadow = true;
    loopsGroup.add(outerMesh);

    // Secondary smaller lifted inner loop
    const innerCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.035, 0.01, 0.29),
      new THREE.Vector3(side * 0.15, 0.13, 0.39),
      new THREE.Vector3(side * 0.3, 0.04, 0.34),
      new THREE.Vector3(side * 0.22, -0.06, 0.32),
      new THREE.Vector3(side * 0.035, -0.01, 0.29),
    ]);
    const innerGeo = createRibbonStripGeometry({
      curve: innerCurve,
      width: 0.105,
      segs: 24,
      widthScale: (t) => 0.54 + Math.sin(t * Math.PI) * 0.48,
      sideDir: new THREE.Vector3(0, 1, 0.45).normalize(),
    });
    const innerMesh = new THREE.Mesh(innerGeo, mat);
    innerMesh.castShadow = true;
    loopsGroup.add(innerMesh);
  });
  group.add(loopsGroup);

  // 4. Two flowing draped hanging satin ribbon tails with notched dovetail tips
  const tailsGroup = new THREE.Group();
  tailsGroup.name = "ribbon_tails";

  [-1, 1].forEach((side, idx) => {
    const tailLen = idx === 0 ? 0.78 : 0.72;
    const tailCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.04, -0.03, 0.275),
      new THREE.Vector3(side * 0.14, -0.24, 0.35),
      new THREE.Vector3(side * 0.22, -0.5, 0.36),
      new THREE.Vector3(side * (0.28 + idx * 0.04), -tailLen, 0.4),
    ]);
    const tailGeo = createRibbonStripGeometry({
      curve: tailCurve,
      width: 0.13,
      segs: 26,
      widthScale: (t) => 0.62 + t * 0.46,
      sideDir: new THREE.Vector3(1, 0, side * -0.18).normalize(),
      dovetailEnd: true,
    });
    const tailMesh = new THREE.Mesh(tailGeo, mat);
    tailMesh.castShadow = true;
    tailMesh.receiveShadow = true;
    tailsGroup.add(tailMesh);
  });
  group.add(tailsGroup);

  group.position.set(0, 0.88, 0);
  return group;
}
