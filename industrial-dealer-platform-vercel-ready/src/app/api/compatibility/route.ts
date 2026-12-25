import { NextResponse } from "next/server";
import {
  CompatibilityStatusSchema,
  listAuditEntries,
  listCompatibilityRecords,
} from "@/lib/compatibility-governance";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const componentId = searchParams.get("componentId") ?? undefined;
  const rawStatus = searchParams.get("status") ?? "all";
  const customerSafeOnly = searchParams.get("customerSafeOnly") === "true";

  let status: "all" | "confirmed_compatible" | "conditional" | "incompatible" | "unknown" =
    "all";
  if (rawStatus !== "all") {
    const parsed = CompatibilityStatusSchema.safeParse(rawStatus);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid compatibility status filter." },
        { status: 400 }
      );
    }
    status = parsed.data;
  }

  return NextResponse.json({
    items: listCompatibilityRecords({
      componentId,
      status,
      customerSafeOnly,
    }),
    auditLog: customerSafeOnly ? [] : listAuditEntries(),
    dataSource: "demo_in_memory",
  });
}
