import { describe, expect, it } from "vitest";
import {
  AssetManifestSchema,
  PHASE3_ASSET_MANIFESTS,
  getAssetManifestForProduct,
  validateAssetBudget,
} from "@/lib/asset-manifest";

describe("Phase 3 Asset Manifest & Pipeline Governance", () => {
  it("validates every registered Phase 3 asset manifest against Zod schema", () => {
    const entries = Object.values(PHASE3_ASSET_MANIFESTS);
    expect(entries.length).toBeGreaterThanOrEqual(4);

    for (const manifest of entries) {
      const parsed = AssetManifestSchema.safeParse(manifest);
      expect(parsed.success).toBe(true);
      expect(manifest.isIllustrativeModel).toBe(true);
    }
  });

  it("enforces stable CMP-* semantic IDs for machine hotspots", () => {
    const invalid = AssetManifestSchema.safeParse({
      assetId: "asset-bad",
      targetType: "machine",
      targetRef: "mach-1",
      mode: "procedural_illustrative",
      proceduralPreset: "cnc_5x_machine",
      glbUrl: null,
      version: "0.1.0",
      isIllustrativeModel: true,
      dracoCompressed: false,
      triangleCount: null,
      fileSizeBytes: null,
      hotspots: [
        {
          componentId: "invalid_lowercase_id",
          nodeName: "Node1",
          label: "Bad Hotspot",
          position: [0, 0, 0],
        },
      ],
    });
    expect(invalid.success).toBe(false);
  });

  it("flags oversized or uncompressed GLB assets during budget validation", () => {
    const check = validateAssetBudget({
      assetId: "asset-heavy",
      targetType: "product",
      targetRef: "prod-hc-bt40",
      mode: "glb_asset",
      proceduralPreset: null,
      glbUrl: "https://cdn.example.com/models/heavy.glb",
      version: "1.0.0",
      isIllustrativeModel: false,
      dracoCompressed: false,
      triangleCount: 50_000,
      fileSizeBytes: 3 * 1024 * 1024,
      hotspots: [],
    });

    expect(check.withinBudget).toBe(false);
    expect(check.warnings.length).toBeGreaterThanOrEqual(3);
  });

  it("resolves product manifests cleanly for 3D-enabled SKUs", () => {
    expect(getAssetManifestForProduct("prod-hc-bt40")?.proceduralPreset).toBe(
      "bt40_hydraulic_chuck"
    );
    expect(getAssetManifestForProduct("prod-sf-bt40")?.proceduralPreset).toBe(
      "bt40_shrink_fit"
    );
    expect(getAssetManifestForProduct("prod-vise-5x")?.proceduralPreset).toBe(
      "zero_point_vise"
    );
    expect(getAssetManifestForProduct("non-existent-id")).toBeNull();
  });
});
