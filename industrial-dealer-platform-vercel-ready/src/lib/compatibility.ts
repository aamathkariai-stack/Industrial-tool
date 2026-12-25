import {
  DEMO_COMPATIBILITY_RECORDS,
  DEMO_PRODUCTS,
} from "@/data/demo-catalog";
import type {
  CatalogProduct,
  CompatibilityRecord,
  CompatibilityStatus,
} from "@/types/catalog";

export interface CompatibilityDisplayMeta {
  label: string;
  badgeClass: string;
  dotClass: string;
  isApprovedForRecommendation: boolean;
}

export const COMPATIBILITY_STATUS_META: Record<
  CompatibilityStatus,
  CompatibilityDisplayMeta
> = {
  confirmed_compatible: {
    label: "Confirmed Compatible",
    badgeClass:
      "border-emerald-500/40 bg-emerald-500/12 text-emerald-300",
    dotClass: "bg-emerald-400",
    isApprovedForRecommendation: true,
  },
  conditional: {
    label: "Conditional",
    badgeClass:
      "border-amber-500/40 bg-amber-500/12 text-amber-300",
    dotClass: "bg-amber-400",
    isApprovedForRecommendation: true,
  },
  incompatible: {
    label: "Incompatible",
    badgeClass:
      "border-rose-500/40 bg-rose-500/12 text-rose-300",
    dotClass: "bg-rose-400",
    isApprovedForRecommendation: false,
  },
  unknown: {
    label: "Unknown / Unverified",
    badgeClass:
      "border-slate-500/40 bg-slate-500/15 text-slate-300",
    dotClass: "bg-slate-400",
    isApprovedForRecommendation: false,
  },
};

export interface EnrichedCompatibilityItem {
  record: CompatibilityRecord;
  product: CatalogProduct;
  meta: CompatibilityDisplayMeta;
}

/**
 * Returns compatibility records for a given machine + component ID,
 * paired with catalog product details. Only confirmed_compatible and
 * conditional records are surfaced as approved recommendations unless
 * `includeUnapproved` is explicitly requested.
 */
export function getCompatibleToolsForComponent(
  machineId: string,
  componentId: string,
  options?: { includeUnapproved?: boolean }
): EnrichedCompatibilityItem[] {
  const includeUnapproved = options?.includeUnapproved ?? false;

  return DEMO_COMPATIBILITY_RECORDS.filter(
    (rec) => rec.machineId === machineId && rec.componentId === componentId
  )
    .map((record) => {
      const product = DEMO_PRODUCTS.find((p) => p.id === record.productId);
      if (!product) return null;
      const meta = COMPATIBILITY_STATUS_META[record.status];
      if (!includeUnapproved && !meta.isApprovedForRecommendation) {
        return null;
      }
      return { record, product, meta };
    })
    .filter((item): item is EnrichedCompatibilityItem => item !== null)
    .sort((a, b) => {
      // Confirmed compatible always precedes conditional
      if (
        a.record.status === "confirmed_compatible" &&
        b.record.status !== "confirmed_compatible"
      ) {
        return -1;
      }
      if (
        a.record.status !== "confirmed_compatible" &&
        b.record.status === "confirmed_compatible"
      ) {
        return 1;
      }
      return a.product.name.localeCompare(b.product.name);
    });
}
