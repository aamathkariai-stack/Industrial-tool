import { NextResponse } from "next/server";
import {
  TransitionRfqInputSchema,
  transitionRfqStatus,
} from "@/lib/rfq-workflow";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = TransitionRfqInputSchema.safeParse({ ...body, rfqId: id });
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Validation failed",
        details: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  const result = transitionRfqStatus(parsed.data);
  if (!result.ok) {
    const status =
      result.code === "TENANT_ACCESS_DENIED" || result.code === "ROLE_FORBIDDEN"
        ? 403
        : result.code === "NOT_FOUND"
        ? 404
        : result.code === "INVALID_TRANSITION"
        ? 409
        : 400;
    return NextResponse.json(
      { code: result.code, error: result.error },
      { status }
    );
  }

  return NextResponse.json(result, { status: 200 });
}
