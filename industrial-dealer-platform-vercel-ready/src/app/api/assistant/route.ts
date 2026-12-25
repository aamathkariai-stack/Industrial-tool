import { NextResponse } from "next/server";
import {
  AssistantQuerySchema,
  answerIndustrialQuery,
} from "@/lib/ai-assistant";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = AssistantQuerySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Validation failed",
        details: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  const result = answerIndustrialQuery(parsed.data.question);
  return NextResponse.json(result, { status: 200 });
}
