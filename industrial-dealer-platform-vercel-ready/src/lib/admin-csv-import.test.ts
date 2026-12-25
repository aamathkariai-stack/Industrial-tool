import { describe, expect, it } from "vitest";
import {
  SAMPLE_PRODUCT_CSV,
  validateBulkProductCsv,
} from "@/lib/admin-csv-import";

describe("Phase 7 Admin Bulk CSV Import Validator", () => {
  it("accepts valid rows and flags duplicate existing SKUs in the sample CSV", () => {
    const report = validateBulkProductCsv(SAMPLE_PRODUCT_CSV);
    expect(report.totalRows).toBe(3);
    expect(report.validRows).toHaveLength(2);
    expect(report.errors).toHaveLength(1);
    expect(report.errors[0].sku).toBe("KRN-HLD-BT40H12");
  });

  it("rejects missing required headers", () => {
    const report = validateBulkProductCsv("sku,name\nABC-1,Test Item");
    expect(report.validRows).toHaveLength(0);
    expect(report.errors[0].message).toContain("Missing required CSV header");
  });

  it("requires positive publicPriceInr for public_checkout SKUs", () => {
    const csv = `sku,mpn,name,brandSlug,categorySlug,pricingPolicy,publicPriceInr
NEW-SKU-001,MPN-001,Missing Price Cutter,kurogane-carbide,milling-cutters,public_checkout,`;
    const report = validateBulkProductCsv(csv);
    expect(report.validRows).toHaveLength(0);
    expect(report.errors[0].message).toContain("publicPriceInr");
  });

  it("detects duplicate SKUs inside the same uploaded CSV batch", () => {
    const csv = `sku,mpn,name,brandSlug,categorySlug,pricingPolicy,publicPriceInr
NEW-DUP-1,MPN-1,First Cutter,kurogane-carbide,milling-cutters,public_checkout,5000
NEW-DUP-1,MPN-2,Second Cutter,kurogane-carbide,milling-cutters,public_checkout,5200`;
    const report = validateBulkProductCsv(csv);
    expect(report.validRows).toHaveLength(1);
    expect(report.errors).toHaveLength(1);
    expect(report.errors[0].message).toContain("Duplicate SKU");
  });
});
