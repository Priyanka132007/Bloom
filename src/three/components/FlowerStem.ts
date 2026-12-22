import * as THREE from "three";

const stemMatCache = new Map<string, THREE.MeshStandardMaterial>();

export function getStemMaterial(hex = "#46653d"): THREE.MeshStandardMaterial {
  const cached = stemMatCache.get(hex);
  if (cached) return cached;
  const mat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(hex),
    roughness: 0.68,
    metalness: 0.02,
  });
  stemMatCache.set(hex, mat);
  return mat;
}

export function getStemCutMaterial(): THREE.MeshStandardMaterial {
  const key = "__cut_end__";
  const cached = stemMatCache.get(key);
  if (cached) return cached;
  const mat = new THREE.MeshStandardMaterial({
    color: new THREE.Color("#b5c79e"),
    roughness: 0.85,
    metalness: 0.0,
  });
  stemMatCache.set(key, mat);
  return mat;
}

export interface HandTiedStemSpec {
  /** World/bouquet-space anchor directly under the bloom receptacle */
  bloomBase: THREE.Vector3;
  /** Narrow waist tie-point inside the satin ribbon collar */
  waistPoint: THREE.Vector3;
  /** Grounded cut end resting cleanly on the display plinth (y ~ 0.01) */
  bottomEnd: THREE.Vector3;
  /** Botanical stem thickness radius */
  radius?: number;
  /** Subtle organic midpoint deflection */
  bowOut?: number;
  /** Shade of natural stem green */
  hex?: string;
}

/**
 * Reusable FlowerStem builder using a true florist spiral curve:
 * every stem begins flush at the flower receptacle, passes cleanly
 * through the tied ribbon waist collar, and exits as a visible trimmed
 * stem resting on the studio plinth.
 */
export function buildHandTiedStem({
  bloomBase,
  waistPoint,
  bottomEnd,
  radius = 0.022,
  bowOut = 0.035,
  hex = "#46653d",
}: HandTiedStemSpec): THREE.Group {
  const group = new THREE.Group();
  const midUpper = new THREE.Vector3()
    .lerpVectors(bloomBase, waistPoint, 0.52)
    .add(
      new THREE.Vector3(
        waistPoint.x * 0.4 + bowOut * (bloomBase.x >= 0 ? 1 : -1),
        0,
        waistPoint.z * 0.4
      )
    );

  const midLower = new THREE.Vector3().lerpVectors(waistPoint, bottomEnd, 0.55);

  const curve = new THREE.CatmullRomCurve3([
    bloomBase.clone(),
    midUpper,
    waistPoint.clone(),
    midLower,
    bottomEnd.clone(),
  ]);

  const stemGeo = new THREE.TubeGeometry(curve, 16, radius, 7, false);
  const stemMesh = new THREE.Mesh(stemGeo, new THREE.MeshStandardMaterial({
    color: new THREE.Color(hex),
    roughness: 0.68,
    metalness: 0.02,
  }));
  stemMesh.castShadow = true;
  stemMesh.receiveShadow = true;
  group.add(stemMesh);

  // Subtle light green trimmed cross-section cap at plinth end
  const cutCap = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.96, radius * 0.96, 0.012, 7),
    new THREE.MeshStandardMaterial({
      color: new THREE.Color("#b5c79e"),
      roughness: 0.85,
      metalness: 0.0,
    })
  );
  cutCap.position.set(bottomEnd.x, Math.max(0.006, bottomEnd.y), bottomEnd.z);
  group.add(cutCap);

  return group;
}

/**
 * Builds a short organic local receptacle stem for standalone foliage or spray branches.
 */
export function buildBranchStem(
  points: THREE.Vector3[],
  radius = 0.016,
  hex = "#4e6d47"
): THREE.Mesh {
  const curve = new THREE.CatmullRomCurve3(points);
  const geo = new THREE.TubeGeometry(curve, 14, radius, 6, false);
  const mesh = new THREE.Mesh(
    geo,
    new THREE.MeshStandardMaterial({
      color: new THREE.Color(hex),
      roughness: 0.66,
      metalness: 0.02,
    })
  );
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}
