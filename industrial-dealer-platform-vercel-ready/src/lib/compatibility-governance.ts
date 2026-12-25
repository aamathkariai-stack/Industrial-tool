import { z } from "zod";
import {
  DEMO_COMPATIBILITY_RECORDS,
  DEMO_MACHINE_MODEL,
  DEMO_PRODUCTS,
} from "@/data/demo-catalog";
import type { CompatibilityRecord, CompatibilityStatus } from "@/types/catalog";

export const CompatibilityStatusSchema = z.enum([
  "confirmed_compatible",
  "conditional",
  "incompatible",
  "unknown",
]);

export const CompatibilityReviewInputSchema = z.object({
  recordId: z.string().min(1),
  nextStatus: CompatibilityStatusSchema,
  reviewer: z.string().trim().min(3, "Named engineering reviewer is required."),
  reviewerType: z.enum(["human_engineer", "ai_assistant"]),
  evidenceReference: z
    .string()
    .trim()
    .min(4, "Evidence or datasheet reference ID is required."),
  technicalConditions: z
    .string()
    .trim()
    .min(8, "Document technical conditions or rejection rationale."),
});

export type CompatibilityReviewInput = z.infer<
  typeof CompatibilityReviewInputSchema
>;

export interface CompatibilityAuditEntry {
  id: string;
  recordId: string;
  previousStatus: CompatibilityStatus;
  nextStatus: CompatibilityStatus;
  reviewer: string;
  evidenceReference: string;
  timestamp: string;
  note: string;
}

/**
 * Additional demo records representing `incompatible` and `unknown` states
 * so the Phase 4 Engineering Review Console exercises all 4 allowed statuses.
 * These are NEVER surfaced as customer-approved recommendations.
 */
const DEMO_UNAPPROVED_RECORDS: CompatibilityRecord[] = [
  {
    id: "comp-demo-incomp-001",
    machineId: DEMO_MACHINE_MODEL.id,
    machineConfiguration: "TK-VMC-5X400 · BT40 Direct-Drive",
    componentId: "CMP-SPINDLE-BT40",
    productId: "prod-turn-holder",
    status: "incompatible",
    technicalConditions:
      "Square 25x25mm external lathe shank cannot mount into BT40 rotating milling spindle taper.",
    evidenceReference: "ENG-REJ-2026-BT40-LATHE (Demo)",
    reviewer: "R. Deshmukh, Lead Applications Eng.",
    approvalDate: "2026-11-28",
    version: "v1.0",
    effectiveDate: "2026-11-28",
    isDemoData: true,
  },
  {
    id: "comp-demo-unk-002",
    machineId: DEMO_MACHINE_MODEL.id,
    machineConfiguration: "TK-VMC-5X400 · BT40 Direct-Drive",
    componentId: "CMP-ATC-MAGAZINE",
    productId: "prod-sf-bt40",
    status: "unknown",
    technicalConditions:
      "Pending physical gauge-line clearance verification inside 30-station ATC swing arc (AI-suggested candidate).",
    evidenceReference: "PENDING-ENG-REVIEW-014 (Demo)",
    reviewer: "Unassigned (Awaiting Engineer)",
    approvalDate: "2026-12-01",
    version: "v0.1-draft",
    effectiveDate: "2026-12-01",
    isDemoData: true,
  },
];

// In-memory governance store for Phase 4 demo (migrates to PostgreSQL CompatibilityRecord + AuditEvent)
let governanceRecords: CompatibilityRecord[] = [
  ...DEMO_COMPATIBILITY_RECORDS,
  ...DEMO_UNAPPROVED_RECORDS,
];

let governanceAuditLog: CompatibilityAuditEntry[] = [
  {
    id: "audit-seed-001",
    recordId: "comp-001",
    previousStatus: "unknown",
    nextStatus: "confirmed_compatible",
    reviewer: "R. Deshmukh, Lead Applications Eng.",
    evidenceReference: "ENG-DOC-2026-BT40-01 (Demo)",
    timestamp: "2026-10-14T10:15:00Z",
    note: "Verified BT40 retention knob & G2.5 balance envelope.",
  },
];

export function listCompatibilityRecords(options?: {
  machineId?: string;
  componentId?: string;
  status?: CompatibilityStatus | "all";
  customerSafeOnly?: boolean;
}) {
  const machineId = options?.machineId;
  const componentId = options?.componentId;
  const status = options?.status ?? "all";
  const customerSafeOnly = options?.customerSafeOnly ?? false;

  return governanceRecords
    .filter((rec) => {
      if (machineId && rec.machineId !== machineId) return false;
      if (componentId && rec.componentId !== componentId) return false;
      if (status !== "all" && rec.status !== status) return false;
      if (
        customerSafeOnly &&
        rec.status !== "confirmed_compatible" &&
        rec.status !== "conditional"
      ) {
        return false;
      }
      return true;
    })
    .map((record) => {
      const product = DEMO_PRODUCTS.find((p) => p.id === record.productId);
      const component = DEMO_MACHINE_MODEL.components.find(
        (c) => c.componentId === record.componentId
      );
      return {
        record,
        productName: product?.name ?? record.productId,
        productSku: product?.sku ?? "UNKNOWN",
        productSlug: product?.slug ?? "",
        brandName: product?.brandName ?? "UNKNOWN",
        componentLabel: component?.label ?? record.componentId,
        interfaceStandard: component?.interfaceStandard ?? "N/A",
      };
    });
}

export function listAuditEntries(): CompatibilityAuditEntry[] {
  return [...governanceAuditLog].sort((a, b) =>
    b.timestamp.localeCompare(a.timestamp)
  );
}

/**
 * Applies a governed engineering compatibility review decision.
 * Enforces the mandatory rule: AI assistants may suggest mappings,
 * but ONLY a named human engineer can approve `confirmed_compatible` or `conditional`.
 */
export function submitCompatibilityReview(rawInput: CompatibilityReviewInput): {
  ok: true;
  record: CompatibilityRecord;
  auditEntry: CompatibilityAuditEntry;
} | {
  ok: false;
  code: "AI_APPROVAL_FORBIDDEN" | "RECORD_NOT_FOUND" | "VALIDATION_ERROR";
  error: string;
} {
  const parsed = CompatibilityReviewInputSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      ok: false,
      code: "VALIDATION_ERROR",
      error: parsed.error.issues[0]?.message ?? "Invalid review input.",
    };
  }

  const input = parsed.data;

  // Hard governance block: AI cannot approve compatibility records.
  if (
    input.reviewerType === "ai_assistant" &&
    (input.nextStatus === "confirmed_compatible" ||
      input.nextStatus === "conditional")
  ) {
    return {
      ok: false,
      code: "AI_APPROVAL_FORBIDDEN",
      error:
        "Governance violation: AI assistants cannot approve compatibility records. Only a named human engineering reviewer may set confirmed_compatible or conditional.",
    };
  }

  const idx = governanceRecords.findIndex((r) => r.id === input.recordId);
  if (idx === -1) {
    return {
      ok: false,
      code: "RECORD_NOT_FOUND",
      error: `Compatibility record '${input.recordId}' not found.`,
    };
  }

  const current = governanceRecords[idx];
  const today = new Date().toISOString().slice(0, 10);
  const bumpVersion = incrementPatchVersion(current.version);

  const updated: CompatibilityRecord = {
    ...current,
    status: input.nextStatus,
    reviewer: input.reviewer,
    evidenceReference: input.evidenceReference,
    technicalConditions: input.technicalConditions,
    approvalDate: today,
    effectiveDate: today,
    version: bumpVersion,
  };

  governanceRecords[idx] = updated;

  const auditEntry: CompatibilityAuditEntry = {
    id: `audit-${Date.now()}`,
    recordId: updated.id,
    previousStatus: current.status,
    nextStatus: updated.status,
    reviewer: updated.reviewer,
    evidenceReference: updated.evidenceReference,
    timestamp: new Date().toISOString(),
    note: input.technicalConditions,
  };

  governanceAuditLog = [auditEntry, ...governanceAuditLog];

  return { ok: true, record: updated, auditEntry };
}

function incrementPatchVersion(version: string): string {
  const match = /^v(\d+)\.(\d+)/.exec(version);
  if (!match) return "v1.0";
  const major = Number(match[1]);
  const minor = Number(match[2]);
  return `v${major}.${minor + 1}`;
}
