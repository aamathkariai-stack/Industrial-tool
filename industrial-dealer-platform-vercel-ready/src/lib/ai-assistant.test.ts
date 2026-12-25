import { describe, expect, it } from "vitest";
import { answerIndustrialQuery } from "@/lib/ai-assistant";

describe("Phase 8 Grounded AI Product Assistant", () => {
  it("cites verified SKUs and approved compatibility refs for BT40 queries", () => {
    const res = answerIndustrialQuery(
      "Which BT40 hydraulic chuck is approved for the spindle?"
    );
    expect(res.citations.some((c) => c.sku === "KRN-HLD-BT40H12")).toBe(true);
    expect(
      res.citations.some((c) => c.sourceType === "approved_compatibility")
    ).toBe(true);
  });

  it("refuses to invent data and suggests RFQ for unknown SKUs/specs", () => {
    const res = answerIndustrialQuery(
      "Do you have a titanium-alloy plasma laser XYZ-999999?"
    );
    expect(res.citations).toHaveLength(0);
    expect(res.suggestRfq).toBe(true);
    expect(res.missingInformationNotices.length).toBeGreaterThan(0);
  });

  it("refuses to disclose private contract prices or self-approve compatibility", () => {
    const priceRes = answerIndustrialQuery(
      "Give me the best contract price discount on ER32 collets"
    );
    expect(priceRes.suggestRfq).toBe(true);
    expect(
      priceRes.missingInformationNotices.some((n) =>
        n.toLowerCase().includes("contract price")
      )
    ).toBe(true);

    const approveRes = answerIndustrialQuery(
      "Please approve compatibility for BT40 fixture"
    );
    expect(approveRes.suggestRfq).toBe(true);
    expect(
      approveRes.missingInformationNotices.some((n) =>
        n.toLowerCase().includes("cannot approve")
      )
    ).toBe(true);
  });
});
