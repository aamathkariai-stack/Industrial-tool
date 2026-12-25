import { z } from "zod";

export const ProceduralPresetSchema = z.enum([
  "cnc_5x_machine",
  "bt40_hydraulic_chuck",
  "bt40_shrink_fit",
  "zero_point_vise",
]);

export type ProceduralPreset = z.infer<typeof ProceduralPresetSchema>;

export const HotspotBindingSchema = z.object({
  componentId: z.string().regex(/^CMP-[A-Z0-9-]+$/, "Must match CMP-* stable ID format"),
  nodeName: z.string().min(1),
  label: z.string().min(1),
  position: z.tuple([z.number(), z.number(), z.number()]),
});

export const AssetManifestSchema = z.object({
  assetId: z.string().min(3),
  targetType: z.enum(["machine", "product"]),
  targetRef: z.string().min(1),
  mode: z.enum(["procedural_illustrative", "glb_asset"]),
  proceduralPreset: ProceduralPresetSchema.nullable(),
  glbUrl: z.string().url().nullable(),
  version: z.string().min(1),
  isIllustrativeModel: z.boolean(),
  dracoCompressed: z.boolean(),
  triangleCount: z.number().int().positive().nullable(),
  fileSizeBytes: z.number().int().positive().nullable(),
  hotspots: z.array(HotspotBindingSchema),
  notes: z.string().optional(),
});

export type AssetManifest = z.infer<typeof AssetManifestSchema>;

const ASSET_BUDGETS = {
  machine: { maxBytes: 6 * 1024 * 1024, maxTriangles: 120_000 },
  product: { maxBytes: 2 * 1024 * 1024, maxTriangles: 35_000 },
} as const;

export function validateAssetBudget(manifest: AssetManifest): {
  withinBudget: boolean;
  warnings: string[];
} {
  const warnings: string[] = [];
  const budget = ASSET_BUDGETS[manifest.targetType];

  if (manifest.mode === "glb_asset") {
    if (!manifest.glbUrl) {
      warnings.push("glb_asset mode requires a non-null glbUrl.");
    }
    if (!manifest.dracoCompressed) {
      warnings.push("GLB asset should be Draco-compressed before production CDN upload.");
    }
  }

  if (
    manifest.fileSizeBytes !== null &&
    manifest.fileSizeBytes > budget.maxBytes
  ) {
    warnings.push(
      `File size ${manifest.fileSizeBytes} bytes exceeds ${manifest.targetType} budget (${budget.maxBytes} bytes).`
    );
  }

  if (
    manifest.triangleCount !== null &&
    manifest.triangleCount > budget.maxTriangles
  ) {
    warnings.push(
      `Triangle count ${manifest.triangleCount} exceeds ${manifest.targetType} budget (${budget.maxTriangles}).`
    );
  }

  return { withinBudget: warnings.length === 0, warnings };
}

export const PHASE3_ASSET_MANIFESTS: Record<string, AssetManifest> = {
  "prod-vmc-5x": {
    assetId: "asset-tk-vmc-5x400",
    targetType: "machine",
    targetRef: "prod-vmc-5x",
    mode: "procedural_illustrative",
    proceduralPreset: "cnc_5x_machine",
    glbUrl: null,
    version: "0.1.0-illustrative",
    isIllustrativeModel: true,
    dracoCompressed: false,
    triangleCount: null,
    fileSizeBytes: null,
    hotspots: [
      {
        componentId: "CMP-SPINDLE-BT40",
        nodeName: "CMP-SPINDLE-BT40",
        label: "Main High-Speed Spindle",
        position: [0, 1.48, 0.25],
      },
      {
        componentId: "CMP-ATC-MAGAZINE",
        nodeName: "CMP-ATC-MAGAZINE",
        label: "30-Station ATC Magazine",
        position: [-1.18, 1.42, -0.05],
      },
      {
        componentId: "CMP-ROTARY-TRUNNION",
        nodeName: "CMP-ROTARY-TRUNNION",
        label: "5-Axis Rotary Trunnion Table",
        position: [0, 0.38, 0.15],
      },
      {
        componentId: "CMP-COOLANT-RING",
        nodeName: "CMP-COOLANT-RING",
        label: "High-Pressure Coolant Manifold",
        position: [0.22, 1.06, 0.36],
      },
    ],
  },
  "prod-hc-bt40": {
    assetId: "asset-sw-bt40-hyd12",
    targetType: "product",
    targetRef: "prod-hc-bt40",
    mode: "procedural_illustrative",
    proceduralPreset: "bt40_hydraulic_chuck",
    glbUrl: null,
    version: "0.1.0-illustrative",
    isIllustrativeModel: true,
    dracoCompressed: false,
    triangleCount: null,
    fileSizeBytes: null,
    hotspots: [],
  },
  "prod-sf-bt40": {
    assetId: "asset-sw-bt40-sf16",
    targetType: "product",
    targetRef: "prod-sf-bt40",
    mode: "procedural_illustrative",
    proceduralPreset: "bt40_shrink_fit",
    glbUrl: null,
    version: "0.1.0-illustrative",
    isIllustrativeModel: true,
    dracoCompressed: false,
    triangleCount: null,
    fileSizeBytes: null,
    hotspots: [],
  },
  "prod-vise-5x": {
    assetId: "asset-vc-5x-125",
    targetType: "product",
    targetRef: "prod-vise-5x",
    mode: "procedural_illustrative",
    proceduralPreset: "zero_point_vise",
    glbUrl: null,
    version: "0.1.0-illustrative",
    isIllustrativeModel: true,
    dracoCompressed: false,
    triangleCount: null,
    fileSizeBytes: null,
    hotspots: [],
  },
};

export function getAssetManifestForProduct(
  productId: string
): AssetManifest | null {
  return PHASE3_ASSET_MANIFESTS[productId] ?? null;
}
