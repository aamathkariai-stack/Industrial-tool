import { describe, expect, it } from "vitest";
import {
  buildServerCheckoutPreview,
  resolveUnitPrice,
} from "@/lib/pricing-engine";

describe("Phase 6 Pricing Precedence & GST Checkout Engine", () => {
  it("resolves Contract -> Group -> Approved Promo -> Public precedence strictly", () => {
    // 1. Contract price beats group/public for Bharat Precision Forge
    const contractHit = resolveUnitPrice({
      productId: "prod-hc-bt40",
      companyId: "cmp-bharat-forge",
    });
    expect(contractHit.ok && contractHit.price.source).toBe("contract");
    expect(contractHit.ok && contractHit.price.unitPriceInr).toBe(15800);

    // 2. Tenant isolation: Apex Aero does NOT receive Bharat Forge's contract price;
    //    instead it receives its own AEROSPACE_CONTRACT group price (₹16,400)
    const apexGroup = resolveUnitPrice({
      productId: "prod-hc-bt40",
      companyId: "cmp-apex-aero",
    });
    expect(apexGroup.ok && apexGroup.price.source).toBe("customer_group");
    expect(apexGroup.ok && apexGroup.price.unitPriceInr).toBe(16400);

    // 3. Approved promotion beats public price
    const promo = resolveUnitPrice({ productId: "prod-ins-apkt" });
    expect(promo.ok && promo.price.source).toBe("promotion");
    expect(promo.ok && promo.price.unitPriceInr).toBe(5990);

    // 4. Unapproved draft promotion MUST be ignored (falls back to public ₹24,900)
    const unapproved = resolveUnitPrice({ productId: "prod-col-er32" });
    expect(unapproved.ok && unapproved.price.source).toBe("public");
    expect(unapproved.ok && unapproved.price.unitPriceInr).toBe(24900);
  });

  it("blocks capital equipment (RFQ-only) from automatic checkout", () => {
    const res = buildServerCheckoutPreview({
      dealerStateCode: "27",
      shippingStateCode: "27",
      items: [{ productId: "prod-vmc-5x", quantity: 1 }],
    });
    expect(res.ok).toBe(false);
    if (!res.ok) {
      expect(res.code).toBe("RFQ_ONLY");
    }
  });

  it("splits GST into CGST+SGST for intra-state and IGST for inter-state", () => {
    const intra = buildServerCheckoutPreview({
      companyId: "cmp-bharat-forge",
      dealerStateCode: "27",
      shippingStateCode: "27",
      items: [{ productId: "prod-hc-bt40", quantity: 2 }],
    });
    expect(intra.ok).toBe(true);
    if (intra.ok) {
      expect(intra.snapshot.taxMode).toBe("CGST_SGST");
      expect(intra.snapshot.cgstInr + intra.snapshot.sgstInr).toBe(
        intra.snapshot.taxTotalInr
      );
      expect(intra.snapshot.igstInr).toBe(0);
      expect(intra.snapshot.livePaymentsEnabled).toBe(false);
    }

    const inter = buildServerCheckoutPreview({
      companyId: "cmp-apex-aero",
      dealerStateCode: "27",
      shippingStateCode: "29",
      items: [{ productId: "prod-hc-bt40", quantity: 1 }],
    });
    expect(inter.ok).toBe(true);
    if (inter.ok) {
      expect(inter.snapshot.taxMode).toBe("IGST");
      expect(inter.snapshot.cgstInr).toBe(0);
      expect(inter.snapshot.sgstInr).toBe(0);
      expect(inter.snapshot.igstInr).toBe(inter.snapshot.taxTotalInr);
    }
  });
});
