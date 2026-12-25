import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json(
    {
      status: "ok",
      service: "industrial-dealer-platform",
      version: "0.1.0",
      timestamp: new Date().toISOString(),
      uptimeSeconds: Math.floor(process.uptime()),
      livePaymentsEnabled: process.env.ENABLE_LIVE_PAYMENTS === "true",
      dependencies: {
        database: process.env.DATABASE_URL ? "configured" : "demo_in_memory",
        search: process.env.MEILISEARCH_HOST ? "configured" : "demo_in_memory",
        redis: process.env.REDIS_URL ? "configured" : "not_configured",
        storage: process.env.S3_BUCKET ? "configured" : "not_configured",
      },
    },
    {
      status: 200,
      headers: {
        "Cache-Control": "no-store",
      },
    }
  );
}
