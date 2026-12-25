import { NextResponse } from "next/server";
import { resolveUnitPrice } from "@/lib/pricing-engine";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const productId = searchParams.get("productId");
  const companyId = searchParams.get("companyId") ?? undefined;

  if (!productId) {
    return NextResponse.json(
      { error: "productId query parameter is required." },
      { status: 400 }
    );
  }

  const result = resolveUnitPrice({ productId, companyId });
  if (!result.ok) {
    const status = result.code === "PRODUCT_NOT_FOUND" ? 404 : 422;
    return NextResponse.json(
      { code: result.code, error: result.error },
      { status }
    );
  }

  return NextResponse.json({
    ...result.price,
    dataSource: "demo_server_resolved",
  });
}
