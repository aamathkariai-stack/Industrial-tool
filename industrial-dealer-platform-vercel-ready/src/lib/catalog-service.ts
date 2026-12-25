import { z } from "zod";
import {
  DEMO_COMPATIBILITY_RECORDS,
  DEMO_MACHINE_MODEL,
  DEMO_PRODUCTS,
  PARTNER_BRANDS,
  PRODUCT_CATEGORIES,
} from "@/data/demo-catalog";
import { COMPATIBILITY_STATUS_META } from "@/lib/compatibility";
import type {
  AvailabilityStatus,
  CatalogProduct,
  CompatibilityRecord,
  PartnerBrand,
  PricingPolicy,
  ProductCategory,
} from "@/types/catalog";

export const ProductSearchQuerySchema = z.object({
  q: z.string().trim().max(120).optional().default(""),
  category: z.string().trim().max(80).optional().default("all"),
  brand: z.string().trim().max(80).optional().default("all"),
  pricingPolicy: z
    .enum(["all", "public_checkout", "rfq_only", "contract_quote"])
    .optional()
    .default("all"),
  availability: z
    .enum(["all", "in_stock", "low_stock", "made_to_order", "lead_time_14d"])
    .optional()
    .default("all"),
  has3dOnly: z
    .enum(["true", "false"])
    .optional()
    .transform((v) => v === "true"),
  sort: z
    .enum(["featured", "price_asc", "price_desc", "name_asc", "sku_asc"])
    .optional()
    .default("featured"),
  page: z.coerce.number().int().min(1).max(100).optional().default(1),
  pageSize: z.coerce.number().int().min(1).max(48).optional().default(12),
});

export type ProductSearchParams = {
  q?: string;
  category?: string;
  brand?: string;
  pricingPolicy?: "all" | PricingPolicy;
  availability?: "all" | AvailabilityStatus;
  has3dOnly?: boolean;
  sort?: "featured" | "price_asc" | "price_desc" | "name_asc" | "sku_asc";
  page?: number;
  pageSize?: number;
};

export interface ProductSearchResult {
  items: CatalogProduct[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  facets: {
    categories: Array<{ slug: string; name: string; count: number }>;
    brands: Array<{ slug: string; name: string; count: number }>;
  };
  dataSource: "demo_in_memory";
}

export function searchCatalogProducts(
  params: ProductSearchParams = {}
): ProductSearchResult {
  const q = (params.q ?? "").trim().toLowerCase();
  const category = params.category ?? "all";
  const brand = params.brand ?? "all";
  const pricingPolicy = params.pricingPolicy ?? "all";
  const availability = params.availability ?? "all";
  const has3dOnly = Boolean(params.has3dOnly);
  const sort = params.sort ?? "featured";
  const pageSize = Math.max(1, Math.min(48, params.pageSize ?? 12));
  const requestedPage = Math.max(1, params.page ?? 1);

  const filtered = DEMO_PRODUCTS.filter((p) => {
    const matchesCategory = category === "all" || p.categorySlug === category;
    const matchesBrand = brand === "all" || p.brandSlug === brand;
    const matchesPricing =
      pricingPolicy === "all" || p.pricingPolicy === pricingPolicy;
    const matchesAvailability =
      availability === "all" || p.availabilityStatus === availability;
    const matches3d = !has3dOnly || p.has3dModel;
    const matchesQuery =
      !q ||
      p.name.toLowerCase().includes(q) ||
      p.sku.toLowerCase().includes(q) ||
      p.mpn.toLowerCase().includes(q) ||
      p.brandName.toLowerCase().includes(q) ||
      p.categoryName.toLowerCase().includes(q) ||
      p.applicationTags.some((t) => t.toLowerCase().includes(q)) ||
      p.specifications.some(
        (s) =>
          s.label.toLowerCase().includes(q) || s.value.toLowerCase().includes(q)
      );

    return (
      matchesCategory &&
      matchesBrand &&
      matchesPricing &&
      matchesAvailability &&
      matches3d &&
      matchesQuery
    );
  });

  const sorted = [...filtered].sort((a, b) => {
    switch (sort) {
      case "price_asc": {
        const pa = a.publicPriceInr ?? Number.POSITIVE_INFINITY;
        const pb = b.publicPriceInr ?? Number.POSITIVE_INFINITY;
        return pa - pb || a.name.localeCompare(b.name);
      }
      case "price_desc": {
        const pa = a.publicPriceInr ?? -1;
        const pb = b.publicPriceInr ?? -1;
        return pb - pa || a.name.localeCompare(b.name);
      }
      case "name_asc":
        return a.name.localeCompare(b.name);
      case "sku_asc":
        return a.sku.localeCompare(b.sku);
      case "featured":
      default:
        if (a.featured !== b.featured) return a.featured ? -1 : 1;
        return a.name.localeCompare(b.name);
    }
  });

  const total = sorted.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const page = Math.min(requestedPage, totalPages);
  const start = (page - 1) * pageSize;

  const categoryCounts = new Map<string, number>();
  const brandCounts = new Map<string, number>();
  for (const product of DEMO_PRODUCTS) {
    categoryCounts.set(
      product.categorySlug,
      (categoryCounts.get(product.categorySlug) ?? 0) + 1
    );
    brandCounts.set(
      product.brandSlug,
      (brandCounts.get(product.brandSlug) ?? 0) + 1
    );
  }

  return {
    items: sorted.slice(start, start + pageSize),
    total,
    page,
    pageSize,
    totalPages,
    facets: {
      categories: PRODUCT_CATEGORIES.map((c) => ({
        slug: c.slug,
        name: c.name,
        count: categoryCounts.get(c.slug) ?? 0,
      })),
      brands: PARTNER_BRANDS.map((b) => ({
        slug: b.slug,
        name: b.name,
        count: brandCounts.get(b.slug) ?? 0,
      })),
    },
    dataSource: "demo_in_memory",
  };
}

export function getProductBySlug(slug: string): CatalogProduct | null {
  const normalized = slug.trim().toLowerCase();
  return (
    DEMO_PRODUCTS.find(
      (p) =>
        p.slug.toLowerCase() === normalized ||
        p.sku.toLowerCase() === normalized
    ) ?? null
  );
}

export function getRelatedProducts(product: CatalogProduct): CatalogProduct[] {
  if (product.relatedProductIds && product.relatedProductIds.length > 0) {
    const matched = product.relatedProductIds
      .map((id) => DEMO_PRODUCTS.find((p) => p.id === id))
      .filter((p): p is CatalogProduct => Boolean(p));
    if (matched.length > 0) return matched;
  }
  return DEMO_PRODUCTS.filter(
    (p) => p.id !== product.id && p.categorySlug === product.categorySlug
  ).slice(0, 3);
}

export interface ProductCompatibilityEntry {
  record: CompatibilityRecord;
  machineName: string;
  machineCode: string;
  componentLabel: string;
  interfaceStandard: string;
  statusLabel: string;
  badgeClass: string;
}

export function getCompatibilityForProduct(
  productId: string
): ProductCompatibilityEntry[] {
  return DEMO_COMPATIBILITY_RECORDS.filter((r) => r.productId === productId).map(
    (record) => {
      const component = DEMO_MACHINE_MODEL.components.find(
        (c) => c.componentId === record.componentId
      );
      const meta = COMPATIBILITY_STATUS_META[record.status];
      return {
        record,
        machineName: DEMO_MACHINE_MODEL.name,
        machineCode: DEMO_MACHINE_MODEL.code,
        componentLabel: component?.label ?? record.componentId,
        interfaceStandard: component?.interfaceStandard ?? "Standard Interface",
        statusLabel: meta.label,
        badgeClass: meta.badgeClass,
      };
    }
  );
}

export function getAllBrands(): PartnerBrand[] {
  return PARTNER_BRANDS;
}

export function getBrandBySlug(slug: string): PartnerBrand | null {
  return PARTNER_BRANDS.find((b) => b.slug === slug) ?? null;
}

export function getAllCategories(): ProductCategory[] {
  return PRODUCT_CATEGORIES;
}

export function getCategoryBySlug(slug: string): ProductCategory | null {
  return PRODUCT_CATEGORIES.find((c) => c.slug === slug) ?? null;
}

export function getProductsByIds(ids: string[]): CatalogProduct[] {
  return ids
    .map((id) => DEMO_PRODUCTS.find((p) => p.id === id))
    .filter((p): p is CatalogProduct => Boolean(p));
}
