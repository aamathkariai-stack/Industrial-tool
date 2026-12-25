import { NextResponse } from "next/server";
import {
  CreateRfqInputSchema,
  createRfqForCompany,
  listOrdersForCompany,
  listRfqsForCompany,
} from "@/lib/rfq-workflow";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const companyId = searchParams.get("companyId");

  if (!companyId) {
    return NextResponse.json(
      { error: "companyId query parameter is required for tenant isolation." },
      { status: 400 }
    );
  }

  return NextResponse.json({
    rfqs: listRfqsForCompany(companyId),
    orders: listOrdersForCompany(companyId),
    dataSource: "demo_in_memory",
  });
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = CreateRfqInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Validation failed",
        details: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  const res = createRfqForCompany(parsed.data);
  if (!res.ok) {
    return NextResponse.json({ error: res.error }, { status: 400 });
  }

  return NextResponse.json(res, { status: 201 });
}
