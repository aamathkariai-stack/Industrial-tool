import { describe, expect, it } from "vitest";
import { BRAND_CONFIG } from "@/config/brand.config";
import {
  DEMO_COMPATIBILITY_RECORDS,
  DEMO_MACHINE_MODEL,
  DEMO_PRODUCTS,
  PRODUCT_CATEGORIES,
  formatInrCurrency,
} from "@/data/demo-catalog";
import {
  COMPATIBILITY_STATUS_META,
  getCompatibleToolsForComponent,
} from "@/lib/compatibility";

describe("Brand & Catalogue Foundation", () => {
  it("keeps temporary brand placeholder isolated and flagged", () => {
    expect(BRAND_CONFIG.isTemporaryPlaceholder).toBe(true);
    expect(BRAND_CONFIG.name.length).toBeGreaterThan(2);
    expect(BRAND_CONFIG.currency.code).toBe("INR");
  });

  it("covers all 11 required industrial product categories", () => {
    expect(PRODUCT_CATEGORIES).toHaveLength(11);
  });

  it("tags all demo products and compatibility records explicitly as demo data", () => {
    expect(DEMO_PRODUCTS.every((p) => p.isDemoData)).toBe(true);
    expect(DEMO_COMPATIBILITY_RECORDS.every((r) => r.isDemoData)).toBe(true);
    expect(DEMO_MACHINE_MODEL.isIllustrativeModel).toBe(true);
  });

  it("formats INR currency using Indian locale grouping", () => {
    expect(formatInrCurrency(18450)).toContain("18,450");
  });
});

describe("Machine-to-Tool Compatibility Logic", () => {
  it("returns confirmed_compatible before conditional tools for a component", () => {
    const results = getCompatibleToolsForComponent(
      DEMO_MACHINE_MODEL.id,
      "CMP-SPINDLE-BT40"
    );
    expect(results.length).toBeGreaterThanOrEqual(2);
    expect(results[0].record.status).toBe("confirmed_compatible");
    expect(results[1].record.status).toBe("conditional");
  });

  it("never marks incompatible or unknown records as approved recommendations", () => {
    expect(COMPATIBILITY_STATUS_META.incompatible.isApprovedForRecommendation).toBe(
      false
    );
    expect(COMPATIBILITY_STATUS_META.unknown.isApprovedForRecommendation).toBe(
      false
    );
  });
});
