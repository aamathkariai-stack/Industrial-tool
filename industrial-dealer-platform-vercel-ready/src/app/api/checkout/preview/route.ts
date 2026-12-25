import { NextResponse } from "next/server";
import {
  CheckoutPreviewRequestSchema,
  buildServerCheckoutPreview,
} from "@/lib/pricing-engine";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = CheckoutPreviewRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Invalid checkout preview input",
        details: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  const result = buildServerCheckoutPreview(parsed.data);
  if (!result.ok) {
    const status =
      result.code === "PRODUCT_NOT_FOUND"
        ? 404
        : result.code === "RFQ_ONLY"
        ? 422
        : 400;
    return NextResponse.json(
      { code: result.code, error: result.error },
      { status }
    );
  }

  return NextResponse.json(result.snapshot, { status: 200 });
}
