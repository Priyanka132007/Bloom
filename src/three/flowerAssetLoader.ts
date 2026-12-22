import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { DRACOLoader } from "three/addons/loaders/DRACOLoader.js";
import { FlowerId } from "../types/bloomtn";

/**
 * Declarative registry for hosted Blender GLB/GLTF botanical models.
 * Leave entries unset when relying on the high-detail procedural botanical studio
 * fallback so zero 404 network requests are emitted.
 */
export const FLOWER_GLB_MANIFEST: Partial<Record<FlowerId | "lily-bud", string>> = {};

const glbTemplateCache = new Map<string, THREE.Group>();
const glbPromiseCache = new Map<string, Promise<THREE.Group | null>>();
const preparedSpeciesCache = new Set<string>();

let sharedLoader: GLTFLoader | null = null;

function getSharedGltfLoader(): GLTFLoader {
  if (sharedLoader) return sharedLoader;
  const dracoLoader = new DRACOLoader();
  dracoLoader.setDecoderPath(
    "https://www.gstatic.com/draco/versioned/decoders/1.5.7/"
  );
  const gltfLoader = new GLTFLoader();
  gltfLoader.setDRACOLoader(dracoLoader);
  sharedLoader = gltfLoader;
  return gltfLoader;
}

export function isSpeciesPrepared(flowerId: FlowerId): boolean {
  return preparedSpeciesCache.has(flowerId);
}

export function markSpeciesPrepared(flowerId: FlowerId): void {
  preparedSpeciesCache.add(flowerId);
}

/**
 * Lazy-loads a Blender GLB/GLTF flower model if registered in FLOWER_GLB_MANIFEST.
 * Normalizes scale/shadows and safely returns null if no external GLB is configured
 * or if loading fails, allowing seamless procedural botanical geometry fallback.
 */
export async function loadRegisteredGlbModel(
  key: FlowerId | "lily-bud"
): Promise<THREE.Group | null> {
  const url = FLOWER_GLB_MANIFEST[key];
  if (!url) {
    preparedSpeciesCache.add(key);
    return null;
  }

  const cached = glbTemplateCache.get(key);
  if (cached) return cached.clone(true);

  let pending = glbPromiseCache.get(key);
  if (!pending) {
    const loader = getSharedGltfLoader();
    pending = new Promise<THREE.Group | null>((resolve) => {
      loader.load(
        url,
        (gltf) => {
          const root = gltf.scene;
          const box = new THREE.Box3().setFromObject(root);
          const size = box.getSize(new THREE.Vector3());
          const maxDim = Math.max(size.x, size.y, size.z, 0.001);
          root.scale.setScalar(1.0 / maxDim);

          root.traverse((child) => {
            if (child instanceof THREE.Mesh) {
              child.castShadow = true;
              child.receiveShadow = true;
            }
          });

          glbTemplateCache.set(key, root);
          preparedSpeciesCache.add(key);
          resolve(root.clone(true));
        },
        undefined,
        () => {
          preparedSpeciesCache.add(key);
          resolve(null);
        }
      );
    });
    glbPromiseCache.set(key, pending);
  }

  return pending;
}

/**
 * Lazily prepares newly added flower species asynchronously so UI interactions
 * remain responsive on desktop and mobile while displaying a refined loading badge.
 */
export async function ensureSpeciesReady(
  flowerIds: FlowerId[]
): Promise<{ loadedFromGlb: FlowerId[] }> {
  const missing = flowerIds.filter((id) => !preparedSpeciesCache.has(id));
  if (missing.length === 0) {
    return { loadedFromGlb: [] };
  }

  const loadedFromGlb: FlowerId[] = [];
  await Promise.all(
    missing.map(async (id) => {
      const glb = await loadRegisteredGlbModel(id);
      if (glb) loadedFromGlb.push(id);
    })
  );

  // Brief micro-yield so React paints any pending species preparation indicator cleanly
  await new Promise((r) => window.setTimeout(r, 40));
  return { loadedFromGlb };
}
