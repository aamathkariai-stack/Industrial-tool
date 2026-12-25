import { z } from "zod";
import { DEMO_PRODUCTS } from "@/data/demo-catalog";

export const BulkProductCsvRowSchema = z.object({
  sku: z.string().trim().min(3, "SKU must be at least 3 characters."),
  mpn: z.string().trim().min(2, "MPN is required."),
  name: z.string().trim().min(4, "Product name is required."),
  brandSlug: z.string().trim().min(2, "brandSlug is required."),
  categorySlug: z.string().trim().min(2, "categorySlug is required."),
  pricingPolicy: z.enum(["public_checkout", "rfq_only", "contract_quote"]),
  publicPriceInr: z
    .string()
    .trim()
    .optional()
    .transform((v) => (v === "" || v === undefined ? null : Number(v)))
    .refine(
      (n) => n === null || (Number.isFinite(n) && n > 0),
      "publicPriceInr must be a positive number or blank for RFQ-only."
    ),
});

export type BulkProductCsvRow = z.infer<typeof BulkProductCsvRowSchema>;

export interface CsvImportValidationReport {
  totalRows: number;
  validRows: BulkProductCsvRow[];
  errors: Array<{
    rowNumber: number;
    sku: string;
    message: string;
  }>;
}

export const SAMPLE_PRODUCT_CSV = `sku,mpn,name,brandSlug,categorySlug,pricingPolicy,publicPriceInr
KRN-MIL-SC164F,KG-ALTiN-1604,4-Flute Solid Carbide End Mill 16mm,kurogane-carbide,milling-cutters,public_checkout,6250
KRN-CNC-LATHE2,TK-TC200-L,Precision CNC Turning Center Class,takumi-systems,cnc-machines,rfq_only,
KRN-HLD-BT40H12,SW-HYD-DUP,Duplicate Existing SKU Check,stahlwerk-tooling,tool-holders,public_checkout,18450`;

/**
 * Validates CSV lines for bulk catalogue import before any database write.
 * Detects malformed rows, invalid pricing policies, negative/non-numeric prices,
 * and duplicate SKUs (both within the file and against the existing catalogue).
 */
export function validateBulkProductCsv(
  csvText: string,
  existingSkus: Set<string> = new Set(DEMO_PRODUCTS.map((p) => p.sku.toUpperCase()))
): CsvImportValidationReport {
  const lines = csvText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  if (lines.length < 2) {
    return {
      totalRows: 0,
      validRows: [],
      errors: [
        {
          rowNumber: 1,
          sku: "",
          message: "CSV must include a header row and at least one data row.",
        },
      ],
    };
  }

  const headers = lines[0].split(",").map((h) => h.trim());
  const requiredHeaders = [
    "sku",
    "mpn",
    "name",
    "brandSlug",
    "categorySlug",
    "pricingPolicy",
  ];
  const missing = requiredHeaders.filter((h) => !headers.includes(h));
  if (missing.length > 0) {
    return {
      totalRows: 0,
      validRows: [],
      errors: [
        {
          rowNumber: 1,
          sku: "",
          message: `Missing required CSV header(s): ${missing.join(", ")}`,
        },
      ],
    };
  }

  const seenSkus = new Set<string>();
  const validRows: BulkProductCsvRow[] = [];
  const errors: CsvImportValidationReport["errors"] = [];

  for (let i = 1; i < lines.length; i++) {
    const cols = lines[i].split(",").map((c) => c.trim());
    const raw: Record<string, string> = {};
    headers.forEach((h, idx) => {
      raw[h] = cols[idx] ?? "";
    });

    const parsed = BulkProductCsvRowSchema.safeParse(raw);
    if (!parsed.success) {
      errors.push({
        rowNumber: i + 1,
        sku: raw.sku ?? "",
        message: parsed.error.issues[0]?.message ?? "Invalid row format.",
      });
      continue;
    }

    const upperSku = parsed.data.sku.toUpperCase();
    if (existingSkus.has(upperSku) || seenSkus.has(upperSku)) {
      errors.push({
        rowNumber: i + 1,
        sku: parsed.data.sku,
        message: `Duplicate SKU '${parsed.data.sku}' already exists in catalogue or upload batch.`,
      });
      continue;
    }

    if (
      parsed.data.pricingPolicy === "public_checkout" &&
      parsed.data.publicPriceInr === null
    ) {
      errors.push({
        rowNumber: i + 1,
        sku: parsed.data.sku,
        message: "public_checkout products must specify a positive publicPriceInr.",
      });
      continue;
    }

    seenSkus.add(upperSku);
    validRows.push(parsed.data);
  }

  return {
    totalRows: lines.length - 1,
    validRows,
    errors,
  };
}
