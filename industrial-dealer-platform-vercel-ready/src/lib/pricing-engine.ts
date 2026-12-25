import { z } from "zod";
import { DEMO_PRODUCTS } from "@/data/demo-catalog";
import { DEMO_COMPANIES, GSTIN_REGEX } from "@/lib/rfq-workflow";

export type PriceSourceType =
  | "contract"
  | "customer_group"
  | "promotion"
  | "public";

export interface ResolvedPrice {
  productId: string;
  sku: string;
  currency: "INR";
  unitPricePaise: number;
  unitPriceInr: number;
  source: PriceSourceType;
  priceListCode: string;
  isNegotiatedPrivate: boolean;
}

interface PriceListEntry {
  code: string;
  type: PriceSourceType;
  companyId?: string;
  customerGroup?: string;
  productId: string;
  unitPricePaise: number;
  active: boolean;
  approved: boolean;
}

// Decimal-safe price entries stored strictly in integer paise (INR * 100).
// Company contract prices are isolated per `companyId`.
const DEMO_PRICE_LIST_ENTRIES: PriceListEntry[] = [
  // Customer contract prices (highest precedence — strictly private per company)
  {
    code: "CTR-BPF-2026",
    type: "contract",
    companyId: "cmp-bharat-forge",
    productId: "prod-hc-bt40",
    unitPricePaise: 1580000, // ₹15,800.00
    active: true,
    approved: true,
  },
  {
    code: "CTR-APX-2026",
    type: "contract",
    companyId: "cmp-apex-aero",
    productId: "prod-em-6f",
    unitPricePaise: 395000, // ₹3,950.00
    active: true,
    approved: true,
  },
  // Customer-group prices
  {
    code: "GRP-TIER1-AUTO",
    type: "customer_group",
    customerGroup: "TIER1_AUTOMOTIVE",
    productId: "prod-drl-ic",
    unitPricePaise: 349000, // ₹3,490.00
    active: true,
    approved: true,
  },
  {
    code: "GRP-AERO-CONTRACT",
    type: "customer_group",
    customerGroup: "AEROSPACE_CONTRACT",
    productId: "prod-hc-bt40",
    unitPricePaise: 1640000, // ₹16,400.00
    active: true,
    approved: true,
  },
  // Approved promotional prices
  {
    code: "PROMO-Q4-INSERTS",
    type: "promotion",
    productId: "prod-ins-apkt",
    unitPricePaise: 599000, // ₹5,990.00
    active: true,
    approved: true,
  },
  // Unapproved promotion (must be ignored by precedence engine!)
  {
    code: "PROMO-DRAFT-UNAPPROVED",
    type: "promotion",
    productId: "prod-col-er32",
    unitPricePaise: 100000,
    active: true,
    approved: false,
  },
];

const PRECEDENCE_ORDER: PriceSourceType[] = [
  "contract",
  "customer_group",
  "promotion",
  "public",
];

/**
 * Resolves the authoritative unit price for a product & optional tenant company.
 * Precedence: Contract -> Customer Group -> Approved Promotion -> Public Price.
 * Never returns another company's contract price.
 */
export function resolveUnitPrice(params: {
  productId: string;
  companyId?: string;
}):
  | { ok: true; price: ResolvedPrice }
  | { ok: false; code: "PRODUCT_NOT_FOUND" | "RFQ_ONLY"; error: string } {
  const product = DEMO_PRODUCTS.find((p) => p.id === params.productId);
  if (!product) {
    return {
      ok: false,
      code: "PRODUCT_NOT_FOUND",
      error: `Product '${params.productId}' not found.`,
    };
  }

  if (product.pricingPolicy !== "public_checkout" || product.publicPriceInr === null) {
    return {
      ok: false,
      code: "RFQ_ONLY",
      error: `SKU ${product.sku} requires assisted RFQ quotation and cannot be checked out automatically.`,
    };
  }

  const company = params.companyId
    ? DEMO_COMPANIES.find((c) => c.id === params.companyId)
    : undefined;

  for (const tier of PRECEDENCE_ORDER) {
    if (tier === "contract" && company) {
      const hit = DEMO_PRICE_LIST_ENTRIES.find(
        (e) =>
          e.type === "contract" &&
          e.active &&
          e.approved &&
          e.companyId === company.id &&
          e.productId === product.id
      );
      if (hit) {
        return {
          ok: true,
          price: {
            productId: product.id,
            sku: product.sku,
            currency: "INR",
            unitPricePaise: hit.unitPricePaise,
            unitPriceInr: hit.unitPricePaise / 100,
            source: "contract",
            priceListCode: hit.code,
            isNegotiatedPrivate: true,
          },
        };
      }
    }

    if (tier === "customer_group" && company) {
      const hit = DEMO_PRICE_LIST_ENTRIES.find(
        (e) =>
          e.type === "customer_group" &&
          e.active &&
          e.approved &&
          e.customerGroup === company.customerGroup &&
          e.productId === product.id
      );
      if (hit) {
        return {
          ok: true,
          price: {
            productId: product.id,
            sku: product.sku,
            currency: "INR",
            unitPricePaise: hit.unitPricePaise,
            unitPriceInr: hit.unitPricePaise / 100,
            source: "customer_group",
            priceListCode: hit.code,
            isNegotiatedPrivate: true,
          },
        };
      }
    }

    if (tier === "promotion") {
      const hit = DEMO_PRICE_LIST_ENTRIES.find(
        (e) =>
          e.type === "promotion" &&
          e.active &&
          e.approved &&
          e.productId === product.id
      );
      if (hit) {
        return {
          ok: true,
          price: {
            productId: product.id,
            sku: product.sku,
            currency: "INR",
            unitPricePaise: hit.unitPricePaise,
            unitPriceInr: hit.unitPricePaise / 100,
            source: "promotion",
            priceListCode: hit.code,
            isNegotiatedPrivate: false,
          },
        };
      }
    }
  }

  const publicPaise = Math.round(product.publicPriceInr * 100);
  return {
    ok: true,
    price: {
      productId: product.id,
      sku: product.sku,
      currency: "INR",
      unitPricePaise: publicPaise,
      unitPriceInr: publicPaise / 100,
      source: "public",
      priceListCode: "PUBLIC-INR-LIST",
      isNegotiatedPrivate: false,
    },
  };
}

export const CheckoutPreviewRequestSchema = z.object({
  companyId: z.string().optional(),
  gstin: z
    .string()
    .trim()
    .toUpperCase()
    .optional()
    .refine((val) => !val || GSTIN_REGEX.test(val), "Invalid GSTIN format."),
  dealerStateCode: z.string().length(2).optional().default("27"), // Maharashtra (Pune HQ)
  shippingStateCode: z.string().length(2),
  items: z
    .array(
      z.object({
        productId: z.string().min(1),
        quantity: z.coerce.number().int().min(1).max(1000),
      })
    )
    .min(1, "Cart must contain at least one item."),
});

export interface CheckoutLineSnapshot {
  productId: string;
  sku: string;
  name: string;
  quantity: number;
  unitPriceInr: number;
  priceSource: PriceSourceType;
  priceListCode: string;
  lineSubtotalPaise: number;
  lineSubtotalInr: number;
  gstRatePercent: number;
  lineTaxPaise: number;
  lineTaxInr: number;
  lineTotalInr: number;
}

export interface CheckoutPreviewSnapshot {
  currency: "INR";
  taxMode: "CGST_SGST" | "IGST";
  cgstInr: number;
  sgstInr: number;
  igstInr: number;
  subtotalInr: number;
  taxTotalInr: number;
  grandTotalInr: number;
  livePaymentsEnabled: false;
  paymentMode: "HOSTED_TOKENIZED_PLACEHOLDER";
  lines: CheckoutLineSnapshot[];
}

export function buildServerCheckoutPreview(
  rawInput: z.infer<typeof CheckoutPreviewRequestSchema>
):
  | { ok: true; snapshot: CheckoutPreviewSnapshot }
  | { ok: false; code: "VALIDATION_ERROR" | "RFQ_ONLY" | "PRODUCT_NOT_FOUND"; error: string } {
  const parsed = CheckoutPreviewRequestSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      ok: false,
      code: "VALIDATION_ERROR",
      error: parsed.error.issues[0]?.message ?? "Invalid checkout payload.",
    };
  }

  const { companyId, dealerStateCode, shippingStateCode, items } = parsed.data;
  const lines: CheckoutLineSnapshot[] = [];

  let subtotalPaise = 0;
  let taxTotalPaise = 0;

  for (const item of items) {
    const product = DEMO_PRODUCTS.find((p) => p.id === item.productId);
    const priceRes = resolveUnitPrice({ productId: item.productId, companyId });
    if (!priceRes.ok || !product) {
      return {
        ok: false,
        code: priceRes.ok ? "PRODUCT_NOT_FOUND" : priceRes.code,
        error: priceRes.ok ? "Product not found." : priceRes.error,
      };
    }

    const gstRatePercent = product.gstRatePercent ?? 18;
    const lineSubtotalPaise = priceRes.price.unitPricePaise * item.quantity;
    const lineTaxPaise = Math.round((lineSubtotalPaise * gstRatePercent) / 100);
    const lineTotalPaise = lineSubtotalPaise + lineTaxPaise;

    subtotalPaise += lineSubtotalPaise;
    taxTotalPaise += lineTaxPaise;

    lines.push({
      productId: product.id,
      sku: product.sku,
      name: product.name,
      quantity: item.quantity,
      unitPriceInr: priceRes.price.unitPriceInr,
      priceSource: priceRes.price.source,
      priceListCode: priceRes.price.priceListCode,
      lineSubtotalPaise,
      lineSubtotalInr: lineSubtotalPaise / 100,
      gstRatePercent,
      lineTaxPaise,
      lineTaxInr: lineTaxPaise / 100,
      lineTotalInr: lineTotalPaise / 100,
    });
  }

  const intraState = dealerStateCode === shippingStateCode;
  const cgstPaise = intraState ? Math.floor(taxTotalPaise / 2) : 0;
  const sgstPaise = intraState ? taxTotalPaise - cgstPaise : 0;
  const igstPaise = intraState ? 0 : taxTotalPaise;

  return {
    ok: true,
    snapshot: {
      currency: "INR",
      taxMode: intraState ? "CGST_SGST" : "IGST",
      cgstInr: cgstPaise / 100,
      sgstInr: sgstPaise / 100,
      igstInr: igstPaise / 100,
      subtotalInr: subtotalPaise / 100,
      taxTotalInr: taxTotalPaise / 100,
      grandTotalInr: (subtotalPaise + taxTotalPaise) / 100,
      livePaymentsEnabled: false,
      paymentMode: "HOSTED_TOKENIZED_PLACEHOLDER",
      lines,
    },
  };
}
