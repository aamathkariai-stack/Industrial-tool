import { NextResponse } from "next/server";
import { getAllBrands } from "@/lib/catalog-service";

export async function GET() {
  return NextResponse.json({
    items: getAllBrands(),
    dataSource: "demo_in_memory",
  });
}
