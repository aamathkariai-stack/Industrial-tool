import { NextResponse } from "next/server";
import {
  getCompatibilityForProduct,
  getProductBySlug,
  getRelatedProducts,
} from "@/lib/catalog-service";

export async function GET(
  _request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const product = getProductBySlug(slug);

  if (!product) {
    return NextResponse.json(
      { error: "Product not found", slug },
      { status: 404 }
    );
  }

  return NextResponse.json({
    product,
    compatibility: getCompatibilityForProduct(product.id),
    relatedProducts: getRelatedProducts(product),
    dataSource: "demo_in_memory",
  });
}
