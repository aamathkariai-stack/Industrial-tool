# AI-Assisted 3D Asset Pipeline

**Project:** Futuristic 3D Industrial Dealer E-Commerce Platform  
**Status:** Phase 3 Pipeline Ready (Illustrative procedural Three.js assets active until Blender/CAD GLBs are supplied)

---

## 1. End-to-End Pipeline Workflow

Because OEM CAD files are not yet available, production 3D assets follow this 7-stage pipeline:

1. **Reference Concept Generation:** Capture multi-angle reference views (front, side, isometric, close-up spindle/interface) using approved manufacturer brochures or AI concept images. *(2D images are never rendered as fake 3D models.)*
2. **AI-to-3D Mesh Evaluation:** Convert reference views into watertight base meshes (evaluate options below), prioritizing clean silhouettes for machine enclosures, tool holders, and vises.
3. **CAD / Mesh Cleanup in Blender:** Run `blender_optimize_and_export.py` to:
   - Normalize scale (`1 unit = 1 meter`, Z-up converted to glTF Y-up).
   - Remove internal non-visible faces and apply decimation within mobile triangle budgets.
   - Assign PBR metallic/roughness material channels (graphite cast iron, brushed steel, carbide, anodized accents).
   - Rename interactive sub-meshes with **stable semantic Component IDs** (`CMP-SPINDLE-BT40`, `CMP-ATC-MAGAZINE`, `CMP-ROTARY-TRUNNION`, `CMP-COOLANT-RING`).
4. **GLB/glTF Export (Draco Compression):** Export `.glb` with embedded textures and Draco geometry compression.
5. **Manifest Validation:** Register asset URL, byte size, triangle count, checksum, and 3D hotspot coordinates in a JSON manifest validated against `AssetManifestSchema` (`src/lib/asset-manifest.ts`).
6. **CDN Storage Upload:** Upload versioned `.glb` files to S3-compatible object storage behind CDN signed/public cache headers.
7. **Frontend Integration:** Swap `mode: "procedural_illustrative"` to `mode: "glb_asset"` in `src/lib/asset-manifest.ts` to activate `GlbModelViewer` with zero component refactoring.

---

## 2. AI-to-3D Tool Evaluation Matrix (Phase 3 Baseline)

| Tool / Approach | Best Fit | Known Limitations | Recommended Usage |
| --- | --- | --- | --- |
| **OEM STEP / IGES → Blender** | Exact capital machines, BT40/HSK-A63 holders, vises | Requires OEM NDA/CAD access | Gold standard whenever CAD is available |
| **Blender Procedural / Hard-Surface Modeling** | Axisymmetric tool holders, drills, end mills, vises | Moderate modeling effort | Best for crisp cylindrical tooling without AI mesh artifacts |
| **Meshy / Tripo / Rodin (AI-to-3D)** | Initial enclosure silhouettes & concept previews | Non-exact dimensions, messy quad topology | Requires Blender cleanup & explicit **"Illustrative"** badge |
| **Procedural Three.js (Current Phase 3)** | Zero-dependency interactive demo & rapid hotspot prototyping | Simplified industrial geometry | Active Phase 1–3 placeholder with guaranteed fast load |

---

## 3. Performance Budgets

| Asset Type | Max GLB Size | Max Triangles | Texture Cap |
| --- | --- | --- | --- |
| CNC Machine Center (Hero / Explorer) | `<= 6.0 MB` (Draco) | `<= 120,000` | `2048px` PBR |
| Tool Holder / Workholding Vise (PDP) | `<= 2.0 MB` (Draco) | `<= 35,000` | `1024px` PBR |
| Cutting Tool / Insert | `<= 1.0 MB` (Draco) | `<= 15,000` | `1024px` PBR |

---

## 4. Running the Blender Optimization Script (When Blender Is Installed)

```powershell
blender --background --python assets-pipeline/blender_optimize_and_export.py -- `
  --input assets-pipeline/raw/tk-vmc-5x400.obj `
  --output assets-pipeline/out/tk-vmc-5x400.glb `
  --decimate-ratio 0.65 `
  --require-node CMP-SPINDLE-BT40 `
  --require-node CMP-ATC-MAGAZINE `
  --require-node CMP-ROTARY-TRUNNION `
  --require-node CMP-COOLANT-RING
```
