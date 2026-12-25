import { describe, expect, it } from "vitest";
import {
  listAuditEntries,
  listCompatibilityRecords,
  submitCompatibilityReview,
} from "@/lib/compatibility-governance";

describe("Phase 4 Compatibility Governance Engine", () => {
  it("excludes incompatible and unknown records in customer-safe mode", () => {
    const safeList = listCompatibilityRecords({ customerSafeOnly: true });
    expect(safeList.length).toBeGreaterThan(0);
    expect(
      safeList.every(
        (item) =>
          item.record.status === "confirmed_compatible" ||
          item.record.status === "conditional"
      )
    ).toBe(true);

    const allList = listCompatibilityRecords({ customerSafeOnly: false });
    expect(allList.length).toBeGreaterThan(safeList.length);
  });

  it("blocks AI assistants from approving confirmed_compatible or conditional status", () => {
    const blocked = submitCompatibilityReview({
      recordId: "comp-demo-unk-002",
      nextStatus: "confirmed_compatible",
      reviewer: "AI Tooling Copilot",
      reviewerType: "ai_assistant",
      evidenceReference: "AI-SUGGEST-001",
      technicalConditions: "AI inferred BT40 taper match from catalogue text.",
    });

    expect(blocked.ok).toBe(false);
    if (!blocked.ok) {
      expect(blocked.code).toBe("AI_APPROVAL_FORBIDDEN");
    }
  });

  it("returns RECORD_NOT_FOUND for unknown compatibility record IDs", () => {
    const res = submitCompatibilityReview({
      recordId: "comp-does-not-exist",
      nextStatus: "incompatible",
      reviewer: "R. Deshmukh, Lead Applications Eng.",
      reviewerType: "human_engineer",
      evidenceReference: "ENG-REF-404",
      technicalConditions: "Missing machine configuration record.",
    });
    expect(res.ok).toBe(false);
    if (!res.ok) {
      expect(res.code).toBe("RECORD_NOT_FOUND");
    }
  });

  it("allows a named human engineer to approve a record and appends an audit event", () => {
    const auditBefore = listAuditEntries().length;
    const approved = submitCompatibilityReview({
      recordId: "comp-demo-unk-002",
      nextStatus: "conditional",
      reviewer: "S. Iyer, Spindle Systems Specialist",
      reviewerType: "human_engineer",
      evidenceReference: "ENG-DOC-2026-ATC-SF16",
      technicalConditions:
        "Cleared for ATC pocket only when adjacent pocket remains empty above 120mm gauge length.",
    });

    expect(approved.ok).toBe(true);
    if (approved.ok) {
      expect(approved.record.status).toBe("conditional");
      expect(approved.record.version).toBe("v0.2");
      expect(approved.auditEntry.previousStatus).toBe("unknown");
      expect(approved.auditEntry.nextStatus).toBe("conditional");
    }
    expect(listAuditEntries().length).toBe(auditBefore + 1);
  });
});
