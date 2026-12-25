import { describe, expect, it } from "vitest";
import {
  DEMO_COMPANIES,
  GSTIN_REGEX,
  calculateGstTotals,
  createRfqForCompany,
  transitionRfqStatus,
} from "@/lib/rfq-workflow";

describe("Phase 5 Customer Accounts & RFQ State Machine", () => {
  it("validates GSTIN format for demo companies", () => {
    for (const company of DEMO_COMPANIES) {
      expect(GSTIN_REGEX.test(company.gstin)).toBe(true);
    }
  });

  it("enforces company-level tenant isolation and read-only role restrictions", () => {
    const crossTenant = transitionRfqStatus({
      rfqId: "rfq-demo-101",
      companyId: "cmp-apex-aero",
      actorRole: "BUYER_ADMIN",
      nextStatus: "accepted",
    });
    expect(crossTenant.ok).toBe(false);
    if (!crossTenant.ok) {
      expect(crossTenant.code).toBe("TENANT_ACCESS_DENIED");
    }

    const viewerBlocked = transitionRfqStatus({
      rfqId: "rfq-demo-101",
      companyId: "cmp-bharat-forge",
      actorRole: "BUYER_VIEWER",
      nextStatus: "accepted",
    });
    expect(viewerBlocked.ok).toBe(false);
    if (!viewerBlocked.ok) {
      expect(viewerBlocked.code).toBe("ROLE_FORBIDDEN");
    }
  });

  it("rejects illegal state transitions", () => {
    const created = createRfqForCompany({
      companyId: "cmp-bharat-forge",
      requesterName: "Meera Joshi",
      productId: "prod-hc-bt40",
      quantity: 2,
      requirements: "Need balanced BT40 hydraulic chucks for EV housing line.",
    });
    expect(created.ok).toBe(true);
    if (!created.ok) return;

    const illegal = transitionRfqStatus({
      rfqId: created.rfq.id,
      companyId: "cmp-bharat-forge",
      actorRole: "BUYER_ADMIN",
      nextStatus: "order_converted",
    });
    expect(illegal.ok).toBe(false);
    if (!illegal.ok) {
      expect(illegal.code).toBe("INVALID_TRANSITION");
    }
  });

  it("steps through full RFQ lifecycle to quotation revision and order conversion", () => {
    const created = createRfqForCompany({
      companyId: "cmp-bharat-forge",
      requesterName: "Anand Deshpande",
      productId: "prod-hc-bt40",
      quantity: 2,
      requirements: "Urgent requirement for 2x BT40 hydraulic expansion chucks.",
      attachmentName: "Spindle-Spec.pdf",
    });
    expect(created.ok).toBe(true);
    if (!created.ok) return;

    const id = created.rfq.id;
    const companyId = "cmp-bharat-forge";

    const s1 = transitionRfqStatus({ rfqId: id, companyId, actorRole: "BUYER_ADMIN", nextStatus: "submitted" });
    expect(s1.ok).toBe(true);
    const s2 = transitionRfqStatus({ rfqId: id, companyId, actorRole: "DEALER_SALES", nextStatus: "assigned", assigneeName: "R. Deshmukh" });
    expect(s2.ok).toBe(true);
    const s3 = transitionRfqStatus({ rfqId: id, companyId, actorRole: "DEALER_SALES", nextStatus: "technical_review" });
    expect(s3.ok).toBe(true);
    const s4 = transitionRfqStatus({ rfqId: id, companyId, actorRole: "DEALER_SALES", nextStatus: "quotation_sent" });
    expect(s4.ok && s4.rfq.quotation?.revision).toBe(1);
    const s5 = transitionRfqStatus({ rfqId: id, companyId, actorRole: "BUYER_ADMIN", nextStatus: "revision" });
    expect(s5.ok).toBe(true);
    const s6 = transitionRfqStatus({ rfqId: id, companyId, actorRole: "DEALER_SALES", nextStatus: "quotation_sent" });
    expect(s6.ok && s6.rfq.quotation?.revision).toBe(2);
    const s7 = transitionRfqStatus({ rfqId: id, companyId, actorRole: "BUYER_ADMIN", nextStatus: "accepted" });
    expect(s7.ok).toBe(true);
    const s8 = transitionRfqStatus({ rfqId: id, companyId, actorRole: "BUYER_ADMIN", nextStatus: "order_converted" });
    expect(s8.ok).toBe(true);
    if (s8.ok) {
      expect(s8.order).toBeDefined();
      expect(s8.order?.invoiceNumber).toMatch(/^INV-KP-/);
      const expected = calculateGstTotals(created.rfq.items);
      expect(s8.order?.totalInr).toBe(expected.totalInr);
    }
  });
});
