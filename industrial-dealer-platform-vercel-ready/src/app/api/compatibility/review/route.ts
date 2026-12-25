import { NextResponse } from "next/server";
import {
  CompatibilityReviewInputSchema,
  submitCompatibilityReview,
} from "@/lib/compatibility-governance";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request body." },
      { status: 400 }
    );
  }

  const parsed = CompatibilityReviewInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Validation failed",
        details: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  const result = submitCompatibilityReview(parsed.data);
  if (!result.ok) {
    const statusCode =
      result.code === "AI_APPROVAL_FORBIDDEN"
        ? 403
        : result.code === "RECORD_NOT_FOUND"
        ? 404
        : 400;
    return NextResponse.json(
      { code: result.code, error: result.error },
      { status: statusCode }
    );
  }

  return NextResponse.json(result, { status: 200 });
}
