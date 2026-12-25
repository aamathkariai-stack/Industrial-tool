import { NextResponse } from "next/server";
import {
  ProductSearchQuerySchema,
  searchCatalogProducts,
} from "@/lib/catalog-service";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const rawParams = Object.fromEntries(searchParams.entries());

  const parsed = ProductSearchQuerySchema.safeParse(rawParams);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Invalid catalogue query parameters",
        details: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  const result = searchCatalogProducts(parsed.data);
  return NextResponse.json(result, {
    headers: {
      "Cache-Control": "public, max-age=30, stale-while-revalidate=60",
    },
  });
}
