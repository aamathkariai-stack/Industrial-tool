import { z } from "zod";
import { DEMO_PRODUCTS } from "@/data/demo-catalog";

export const RfqStatusSchema = z.enum([
  "draft",
  "submitted",
  "assigned",
  "technical_review",
  "quotation_sent",
  "revision",
  "accepted",
  "declined",
  "order_converted",
]);

export type RfqStatus = z.infer<typeof RfqStatusSchema>;

export const CustomerRoleSchema = z.enum([
  "BUYER_ADMIN",
  "BUYER_ENGINEER",
  "BUYER_PROCUREMENT",
  "BUYER_VIEWER",
]);

export type CustomerRole = z.infer<typeof CustomerRoleSchema>;

export const GSTIN_REGEX =
  /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;

export const ALLOWED_RFQ_TRANSITIONS: Record<RfqStatus, RfqStatus[]> = {
  draft: ["submitted"],
  submitted: ["assigned", "declined"],
  assigned: ["technical_review", "declined"],
  technical_review: ["quotation_sent", "declined"],
  quotation_sent: ["revision", "accepted", "declined"],
  revision: ["quotation_sent", "declined"],
  accepted: ["order_converted"],
  declined: [],
  order_converted: [],
};

export const RFQ_STATUS_LABELS: Record<RfqStatus, string> = {
  draft: "Draft",
  submitted: "Submitted",
  assigned: "Assigned",
  technical_review: "Technical Review",
  quotation_sent: "Quotation Sent",
  revision: "Revision Requested",
  accepted: "Accepted",
  declined: "Declined",
  order_converted: "Order Converted",
};

export interface CompanyUser {
  id: string;
  name: string;
  email: string;
  role: CustomerRole;
  designation: string;
  active: boolean;
}

export interface DemoCompany {
  id: string;
  name: string;
  gstin: string;
  segment: string;
  cityState: string;
  billingAddress: string;
  shippingAddress: string;
  customerGroup: string;
  users: CompanyUser[];
  isDemoData: true;
}

export interface RfqLineItem {
  productId: string;
  sku: string;
  name: string;
  quantity: number;
  unitPriceInr: number;
}

export interface QuotationSnapshot {
  quoteNumber: string;
  revision: number;
  validUntil: string;
  subtotalInr: number;
  gstInr: number;
  totalInr: number;
  currency: "INR";
  notes: string;
}

export interface RfqRecord {
  id: string;
  rfqNumber: string;
  companyId: string;
  requesterName: string;
  assigneeName: string | null;
  status: RfqStatus;
  requirements: string;
  internalRemarks: string;
  attachmentNames: string[];
  items: RfqLineItem[];
  quotation: QuotationSnapshot | null;
  convertedOrderNumber: string | null;
  createdAt: string;
  updatedAt: string;
  isDemoData: true;
}

export interface OrderSnapshot {
  orderNumber: string;
  companyId: string;
  sourceQuoteNumber: string;
  status: "confirmed" | "processing" | "shipped";
  subtotalInr: number;
  gstInr: number;
  totalInr: number;
  invoiceNumber: string;
  createdAt: string;
  isDemoData: true;
}

export const CreateRfqInputSchema = z.object({
  companyId: z.string().min(1),
  requesterName: z.string().trim().min(2),
  requirements: z.string().trim().min(8),
  productId: z.string().min(1),
  quantity: z.coerce.number().int().min(1).max(500),
  attachmentName: z.string().trim().optional(),
});

export const TransitionRfqInputSchema = z.object({
  rfqId: z.string().min(1),
  companyId: z.string().min(1),
  actorRole: CustomerRoleSchema.or(z.literal("DEALER_SALES")),
  nextStatus: RfqStatusSchema,
  assigneeName: z.string().trim().optional(),
  note: z.string().trim().optional(),
});

export const DEMO_COMPANIES: DemoCompany[] = [
  {
    id: "cmp-bharat-forge",
    name: "Bharat Precision Forge Pvt. Ltd. (Demo)",
    gstin: "27AABCB1234F1Z5",
    segment: "Automotive OEM / Tier-1",
    cityState: "Pune, Maharashtra",
    billingAddress: "Plot B-14, Chakan MIDC Phase II, Pune 410501",
    shippingAddress: "Plant 2 Receiving Gate, Talegaon Road, Pune 410507",
    customerGroup: "TIER1_AUTOMOTIVE",
    users: [
      {
        id: "usr-bpf-1",
        name: "Anand Deshpande",
        email: "anand.d@bharat-precision.example",
        role: "BUYER_ADMIN",
        designation: "Head of Procurement",
        active: true,
      },
      {
        id: "usr-bpf-2",
        name: "Meera Joshi",
        email: "meera.j@bharat-precision.example",
        role: "BUYER_ENGINEER",
        designation: "CNC Process Engineer",
        active: true,
      },
      {
        id: "usr-bpf-3",
        name: "Vikram Shinde",
        email: "vikram.s@bharat-precision.example",
        role: "BUYER_VIEWER",
        designation: "Accounts Payable Analyst",
        active: true,
      },
    ],
    isDemoData: true,
  },
  {
    id: "cmp-apex-aero",
    name: "Apex Aero Components Ltd. (Demo)",
    gstin: "29AACCA5678G1Z9",
    segment: "Aerospace & Defense",
    cityState: "Bengaluru, Karnataka",
    billingAddress: "No. 42, Peenya Industrial Estate, Bengaluru 560058",
    shippingAddress: "Hangar 3 Tool Crib, Devanahalli Aero SEZ 562110",
    customerGroup: "AEROSPACE_CONTRACT",
    users: [
      {
        id: "usr-apx-1",
        name: "Kavitha Nair",
        email: "kavitha.n@apex-aero.example",
        role: "BUYER_ADMIN",
        designation: "Strategic Sourcing Lead",
        active: true,
      },
      {
        id: "usr-apx-2",
        name: "Rohit Menon",
        email: "rohit.m@apex-aero.example",
        role: "BUYER_PROCUREMENT",
        designation: "Tooling Buyer",
        active: true,
      },
    ],
    isDemoData: true,
  },
];

let rfqStore: RfqRecord[] = [
  {
    id: "rfq-demo-101",
    rfqNumber: "RFQ-2026-1041",
    companyId: "cmp-bharat-forge",
    requesterName: "Meera Joshi",
    assigneeName: "R. Deshmukh (Sales Eng.)",
    status: "quotation_sent",
    requirements:
      "Need 5-axis self-centering zero-point vise package for BT40 trunnion platter with 96mm pull-stud pitch.",
    internalRemarks: "Verified A-axis swing clearance against demo platter spec.",
    attachmentNames: ["EV-Bracket-Fixture-Rev2.pdf"],
    items: [
      {
        productId: "prod-vise-5x",
        sku: "KRN-ACC-ZP5X125",
        name: "5-Axis Self-Centering Zero-Point Vise 125mm",
        quantity: 2,
        unitPriceInr: 145000,
      },
    ],
    quotation: {
      quoteNumber: "QT-2026-4410",
      revision: 1,
      validUntil: "2027-01-31",
      subtotalInr: 290000,
      gstInr: 52200,
      totalInr: 342200,
      currency: "INR",
      notes: "Includes commissioning kit & 14-day ex-works Pune dispatch (Demo).",
    },
    convertedOrderNumber: null,
    createdAt: "2026-12-10",
    updatedAt: "2026-12-19",
    isDemoData: true,
  },
  {
    id: "rfq-demo-102",
    rfqNumber: "RFQ-2026-1055",
    companyId: "cmp-apex-aero",
    requesterName: "Kavitha Nair",
    assigneeName: "S. Iyer (Spindle Eng.)",
    status: "technical_review",
    requirements:
      "Annual blanket enquiry for 5-axis simultaneous machining center with 70 bar through-spindle coolant.",
    internalRemarks: "Awaiting customer foundation drawing confirmation.",
    attachmentNames: ["Ti6Al4V-WingRib-RFQ.step"],
    items: [
      {
        productId: "prod-vmc-5x",
        sku: "KRN-CNC-5X400",
        name: "5-Axis Simultaneous Machining Center (Illustrative Class)",
        quantity: 1,
        unitPriceInr: 18500000,
      },
    ],
    quotation: null,
    convertedOrderNumber: null,
    createdAt: "2026-12-18",
    updatedAt: "2026-12-22",
    isDemoData: true,
  },
];

let orderStore: OrderSnapshot[] = [
  {
    orderNumber: "ORD-2026-9012",
    companyId: "cmp-bharat-forge",
    sourceQuoteNumber: "QT-2026-3980",
    status: "shipped",
    subtotalInr: 36900,
    gstInr: 6642,
    totalInr: 43542,
    invoiceNumber: "INV-KP-26-0812",
    createdAt: "2026-11-22",
    isDemoData: true,
  },
];

export function calculateGstTotals(items: RfqLineItem[]): {
  subtotalInr: number;
  gstInr: number;
  totalInr: number;
} {
  const subtotalInr = items.reduce(
    (sum, item) => sum + Math.round(item.unitPriceInr * item.quantity),
    0
  );
  const gstInr = Math.round(subtotalInr * 0.18);
  return { subtotalInr, gstInr, totalInr: subtotalInr + gstInr };
}

export function listRfqsForCompany(companyId: string): RfqRecord[] {
  return rfqStore.filter((r) => r.companyId === companyId);
}

export function listOrdersForCompany(companyId: string): OrderSnapshot[] {
  return orderStore.filter((o) => o.companyId === companyId);
}

export function createRfqForCompany(
  rawInput: z.infer<typeof CreateRfqInputSchema>
): { ok: true; rfq: RfqRecord } | { ok: false; error: string } {
  const parsed = CreateRfqInputSchema.safeParse(rawInput);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid RFQ input." };
  }

  const product = DEMO_PRODUCTS.find((p) => p.id === parsed.data.productId);
  if (!product) {
    return { ok: false, error: "Selected product not found in catalogue." };
  }

  const today = new Date().toISOString().slice(0, 10);
  const seq = 1060 + rfqStore.length + 1;
  const rfq: RfqRecord = {
    id: `rfq-demo-${seq}`,
    rfqNumber: `RFQ-2026-${seq}`,
    companyId: parsed.data.companyId,
    requesterName: parsed.data.requesterName,
    assigneeName: null,
    status: "draft",
    requirements: parsed.data.requirements,
    internalRemarks: "",
    attachmentNames: parsed.data.attachmentName ? [parsed.data.attachmentName] : [],
    items: [
      {
        productId: product.id,
        sku: product.sku,
        name: product.name,
        quantity: parsed.data.quantity,
        unitPriceInr: product.publicPriceInr ?? 125000,
      },
    ],
    quotation: null,
    convertedOrderNumber: null,
    createdAt: today,
    updatedAt: today,
    isDemoData: true,
  };

  rfqStore = [rfq, ...rfqStore];
  return { ok: true, rfq };
}

export function transitionRfqStatus(
  rawInput: z.infer<typeof TransitionRfqInputSchema>
):
  | { ok: true; rfq: RfqRecord; order?: OrderSnapshot }
  | {
      ok: false;
      code:
        | "VALIDATION_ERROR"
        | "NOT_FOUND"
        | "TENANT_ACCESS_DENIED"
        | "ROLE_FORBIDDEN"
        | "INVALID_TRANSITION";
      error: string;
    } {
  const parsed = TransitionRfqInputSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      ok: false,
      code: "VALIDATION_ERROR",
      error: parsed.error.issues[0]?.message ?? "Invalid transition request.",
    };
  }

  const { rfqId, companyId, actorRole, nextStatus, assigneeName, note } =
    parsed.data;

  const idx = rfqStore.findIndex((r) => r.id === rfqId);
  if (idx === -1) {
    return { ok: false, code: "NOT_FOUND", error: "RFQ record not found." };
  }

  const current = rfqStore[idx];

  // Strict company-level tenant isolation
  if (current.companyId !== companyId && actorRole !== "DEALER_SALES") {
    return {
      ok: false,
      code: "TENANT_ACCESS_DENIED",
      error: "Access denied: RFQ belongs to a different company account.",
    };
  }

  // Read-only viewer cannot mutate RFQ lifecycle
  if (actorRole === "BUYER_VIEWER") {
    return {
      ok: false,
      code: "ROLE_FORBIDDEN",
      error: "BUYER_VIEWER role has read-only access and cannot transition RFQs.",
    };
  }

  const allowed = ALLOWED_RFQ_TRANSITIONS[current.status];
  if (!allowed.includes(nextStatus)) {
    return {
      ok: false,
      code: "INVALID_TRANSITION",
      error: `Invalid RFQ transition: ${current.status} -> ${nextStatus}. Allowed: ${allowed.join(", ") || "none"}.`,
    };
  }

  const today = new Date().toISOString().slice(0, 10);
  let nextQuotation = current.quotation;
  let convertedOrderNumber = current.convertedOrderNumber;
  let createdOrder: OrderSnapshot | undefined;

  if (nextStatus === "quotation_sent") {
    const totals = calculateGstTotals(current.items);
    const revision = current.quotation ? current.quotation.revision + 1 : 1;
    nextQuotation = {
      quoteNumber:
        current.quotation?.quoteNumber ??
        `QT-2026-${4500 + rfqStore.length}`,
      revision,
      validUntil: "2027-02-28",
      ...totals,
      currency: "INR",
      notes: note || "Formal dealer quotation generated (Phase 5 demo snapshot).",
    };
  }

  if (nextStatus === "order_converted" && nextQuotation) {
    const ordNum = `ORD-2026-${9100 + orderStore.length + 1}`;
    convertedOrderNumber = ordNum;
    createdOrder = {
      orderNumber: ordNum,
      companyId: current.companyId,
      sourceQuoteNumber: nextQuotation.quoteNumber,
      status: "confirmed",
      subtotalInr: nextQuotation.subtotalInr,
      gstInr: nextQuotation.gstInr,
      totalInr: nextQuotation.totalInr,
      invoiceNumber: `INV-KP-26-${1000 + orderStore.length + 1}`,
      createdAt: today,
      isDemoData: true,
    };
    orderStore = [createdOrder, ...orderStore];
  }

  const updated: RfqRecord = {
    ...current,
    status: nextStatus,
    assigneeName: assigneeName ?? current.assigneeName,
    internalRemarks: note ? `${current.internalRemarks} ${note}`.trim() : current.internalRemarks,
    quotation: nextQuotation,
    convertedOrderNumber,
    updatedAt: today,
  };

  rfqStore[idx] = updated;
  return { ok: true, rfq: updated, order: createdOrder };
}
