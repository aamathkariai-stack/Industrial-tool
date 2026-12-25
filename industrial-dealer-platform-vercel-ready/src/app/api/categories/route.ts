import { NextResponse } from "next/server";
import { getAllCategories } from "@/lib/catalog-service";

export async function GET() {
  return NextResponse.json({
    items: getAllCategories(),
    dataSource: "demo_in_memory",
  });
}
