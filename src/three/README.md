# BloomTN 3D Flower Models — Blender GLB/GLTF Integration Guide

BloomTN ships with a high-detail **procedural PBR botanical studio** in `src/three/flowerBuilders.ts` and `src/three/flowerTextures.ts` so every bouquet renders smoothly with **zero 404 requests** and zero external `.glb` / `.hdr` hosting dependencies out of the box.

## Replacing Temporary Procedural Assets with Blender GLB Models

1. Export each flower species from Blender as a Draco-compressed `.glb` file (`Y-up`, pivot at the base of the stem, centered horizontally, approximate bounding height `1.0m`).
2. Host your `.glb` files in `public/models/` (for example `public/models/pink-rose.glb`) or on a CORS-enabled CDN.
3. Register the URLs inside `FLOWER_GLB_MANIFEST` in `src/three/flowerAssetLoader.ts`:

```ts
export const FLOWER_GLB_MANIFEST: Partial<Record<FlowerId | "lily-bud", string>> = {
  "pink-rose": "./models/pink-rose.glb",
  "red-rose": "./models/red-rose.glb",
  "white-rose": "./models/white-rose.glb",
  "pink-lily": "./models/pink-lily.glb",
  "white-lily": "./models/white-lily.glb",
  tulip: "./models/tulip.glb",
  orchid: "./models/orchid.glb",
  sunflower: "./models/sunflower.glb",
  peony: "./models/peony.glb",
  carnation: "./models/carnation.glb",
  daisy: "./models/daisy.glb",
  "babys-breath": "./models/babys-breath.glb",
  eucalyptus: "./models/eucalyptus.glb",
};
```

4. `ensureSpeciesReady()` automatically loads registered GLBs with `GLTFLoader` + `DRACOLoader`, normalizes scale/shadows, caches templates, and gracefully falls back to the procedural geometry if a file fails to load.
