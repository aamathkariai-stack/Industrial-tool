import { describe, expect, it } from "vitest";
import {
  ProductSearchQuerySchema,
  getCompatibilityForProduct,
  getProductBySlug,
  getRelatedProducts,
  searchCatalogProducts,
} from "@/lib/catalog-service";

describe("Phase 2 Catalog Service & Search", () => {
  it("supports SKU lookup and returns matching product", () => {
    const res = searchCatalogProducts({ q: "KRN-HLD-BT40H12" });
    expect(res.total).toBe(1);
    expect(res.items[0].slug).toBe("bt40-hydraulic-expansion-chuck-12mm");
  });

  it("filters by brand, purchase policy, and 3D model availability", () => {
    const res = searchCatalogProducts({
      brand: "stahlwerk-tooling",
      pricingPolicy: "public_checkout",
      has3dOnly: true,
    });
    expect(res.total).toBeGreaterThanOrEqual(2);
    expect(
      res.items.every(
        (p) =>
          p.brandSlug === "stahlwerk-tooling" &&
          p.pricingPolicy === "public_checkout" &&
          p.has3dModel
      )
    ).toBe(true);
  });

  it("sorts public priced items ascending and keeps RFQ items last", () => {
    const res = searchCatalogProducts({ sort: "price_asc", pageSize: 20 });
    expect(res.items[0].publicPriceInr).not.toBeNull();
    expect(res.items[res.items.length - 1].publicPriceInr).toBeNull();
  });

  it("paginates results cleanly and clamps out-of-range page numbers", () => {
    const res = searchCatalogProducts({ page: 99, pageSize: 5 });
    expect(res.page).toBe(res.totalPages);
    expect(res.items.length).toBeGreaterThan(0);
  });

  it("resolves product details, compatibility records, and related products", () => {
    const product = getProductBySlug("bt40-hydraulic-expansion-chuck-12mm");
    expect(product).not.toBeNull();
    if (!product) return;

    expect(getProductBySlug(product.sku)?.id).toBe(product.id);
    expect(getProductBySlug("non-existent-sku")).toBeNull();

    const compat = getCompatibilityForProduct(product.id);
    expect(compat.length).toBeGreaterThanOrEqual(1);
    expect(compat[0].record.status).toBe("confirmed_compatible");

    const related = getRelatedProducts(product);
    expect(related.length).toBeGreaterThanOrEqual(1);
  });

  it("validates API query parameters using Zod", () => {
    const valid = ProductSearchQuerySchema.safeParse({
      q: "BT40",
      sort: "price_asc",
      has3dOnly: "true",
      page: "2",
    });
    expect(valid.success).toBe(true);
    if (valid.success) {
      expect(valid.data.has3dOnly).toBe(true);
      expect(valid.data.page).toBe(2);
    }

    const invalid = ProductSearchQuerySchema.safeParse({
      sort: "invalid_sort_key",
      page: "0",
    });
    expect(invalid.success).toBe(false);
  });
});
