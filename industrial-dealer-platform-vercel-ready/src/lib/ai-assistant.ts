import { z } from "zod";
import { DEMO_PRODUCTS, formatInrCurrency } from "@/data/demo-catalog";
import { listCompatibilityRecords } from "@/lib/compatibility-governance";

export const AssistantQuerySchema = z.object({
  question: z.string().trim().min(2, "Please enter a technical or product question.").max(400),
});

export interface AssistantCitation {
  sku: string;
  title: string;
  slug: string;
  datasheetCode: string;
  sourceType: "catalog_spec" | "approved_compatibility";
  evidenceRef?: string;
}

export interface AssistantResponse {
  answer: string;
  citations: AssistantCitation[];
  suggestRfq: boolean;
  missingInformationNotices: string[];
  guardrailNote: string;
}

const STOP_WORDS = new Set([
  "the", "and", "for", "with", "what", "which", "need", "have", "that", "this",
  "from", "can", "you", "show", "find", "give", "are", "any", "how", "does",
  "about", "tell", "me", "my", "our", "want", "is", "in", "on", "to", "of", "a",
  "an", "do", "please", "your",
]);

/**
 * Deterministic, strictly grounded industrial product assistant.
 * Never fabricates specifications, compatibility approvals, negotiated prices,
 * or live inventory. Always cites approved catalogue & compatibility records,
 * and explicitly recommends an RFQ when information is absent or unverified.
 */
export function answerIndustrialQuery(rawQuestion: string): AssistantResponse {
  const question = rawQuestion.trim();
  const qLower = question.toLowerCase();

  const missingInformationNotices: string[] = [];
  const citations: AssistantCitation[] = [];

  // Detect sensitive / unverifiable requests (negotiated prices, unverified specs, exact custom compatibility)
  const asksNegotiatedPrice =
    qLower.includes("contract price") ||
    qLower.includes("discount") ||
    qLower.includes("negotiated") ||
    qLower.includes("best price");
  const asksExactStock =
    qLower.includes("exact stock") ||
    qLower.includes("live stock") ||
    qLower.includes("warehouse count");
  const asksApproval =
    qLower.includes("approve") && qLower.includes("compat");

  if (asksNegotiatedPrice) {
    missingInformationNotices.push(
      "Private customer contract prices cannot be disclosed in public assistant responses. Sign in to the Customer Portal or submit an RFQ for a formal quotation."
    );
  }
  if (asksExactStock) {
    missingInformationNotices.push(
      "Live ERP inventory counts are not connected in this demo environment; only catalogue availability labels are shown."
    );
  }
  if (asksApproval) {
    missingInformationNotices.push(
      "Governance rule: AI assistants cannot approve machine-to-tool compatibility. Only a named human engineering reviewer may approve records in /compatibility."
    );
  }

  // Extract meaningful search tokens
  const tokens = qLower
    .replace(/[^a-z0-9\s-]/g, " ")
    .split(/\s+/)
    .filter((t) => t.length >= 2 && !STOP_WORDS.has(t));

  // Score products strictly against verified catalogue fields
  const scoredProducts = DEMO_PRODUCTS.map((p) => {
    const haystack = [
      p.sku,
      p.mpn,
      p.name,
      p.brandName,
      p.categoryName,
      p.shortDescription,
      ...p.applicationTags,
      ...p.specifications.map((s) => `${s.label} ${s.value}`),
    ]
      .join(" ")
      .toLowerCase();

    let score = 0;
    for (const token of tokens) {
      if (p.sku.toLowerCase() === token || p.mpn.toLowerCase() === token) {
        score += 10;
      } else {
        const escaped = token.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        if (new RegExp(`\\b${escaped}\\b`, "i").test(haystack)) {
          score += 2;
        }
      }
    }
    return { product: p, score };
  })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);

  // Pull ONLY customer-safe approved compatibility records for matched products
  const approvedCompat = listCompatibilityRecords({ customerSafeOnly: true });

  if (scoredProducts.length === 0) {
    missingInformationNotices.push(
      "No matching verified catalogue SKUs or datasheets were found for your query."
    );
    return {
      answer:
        "I could not verify a matching product, specification, or approved compatibility record in the current catalogue for your request. To avoid inventing technical data, please submit an RFQ with your machine model, spindle taper, workpiece material, and target dimensions so an applications engineer can review it.",
      citations: [],
      suggestRfq: true,
      missingInformationNotices,
      guardrailNote:
        "Strictly grounded mode: no unverified specs, prices, stock, or compatibility claims are generated.",
    };
  }

  const lines: string[] = [];
  let suggestRfq = asksNegotiatedPrice || asksApproval;

  for (const { product } of scoredProducts) {
    citations.push({
      sku: product.sku,
      title: product.name,
      slug: product.slug,
      datasheetCode: product.datasheetCode,
      sourceType: "catalog_spec",
    });

    const priceText =
      product.publicPriceInr !== null
        ? `${formatInrCurrency(product.publicPriceInr)} excl. GST (public demo price)`
        : "Assisted RFQ required (no automatic online price)";

    if (product.pricingPolicy !== "public_checkout") {
      suggestRfq = true;
    }

    const specSummary = product.specifications
      .slice(0, 3)
      .map((s) => `${s.label}: ${s.value}`)
      .join(" | ");

    lines.push(
      `• **${product.name}** (\`${product.sku}\`, ${product.brandName}) — ${specSummary}. Price policy: ${priceText}. Availability: ${product.availabilityLabel}.`
    );

    const compatMatches = approvedCompat.filter(
      (c) => c.record.productId === product.id
    );
    for (const cm of compatMatches) {
      citations.push({
        sku: product.sku,
        title: `${cm.componentLabel} (${cm.record.status})`,
        slug: product.slug,
        datasheetCode: cm.record.evidenceReference,
        sourceType: "approved_compatibility",
        evidenceRef: cm.record.evidenceReference,
      });
      lines.push(
        `  ↳ Approved Compatibility: ${cm.record.componentId} (${cm.record.status.toUpperCase()}) — ${cm.record.technicalConditions} [Ref: ${cm.record.evidenceReference}]`
      );
    }
  }

  return {
    answer: `Based strictly on verified catalogue records (demo dataset), here are the closest matches:\n\n${lines.join("\n")}`,
    citations,
    suggestRfq,
    missingInformationNotices,
    guardrailNote:
      "Grounded retrieval only: specifications, pricing policies, and compatibility statuses come verbatim from approved records. AI cannot approve compatibility.",
  };
}
