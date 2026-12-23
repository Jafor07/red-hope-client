import { NextResponse } from "next/server";
import { db, hasMongoConfig } from "@/lib/mongodb";

export const dynamic = "force-dynamic";

/**
 * Phase 1 health probe. Reports whether the Next.js server is up and whether
 * the MongoDB connection works. Never returns credentials or error details.
 */
export async function GET() {
  const checkedAt = new Date().toISOString();

  if (!hasMongoConfig) {
    return NextResponse.json({
      status: "degraded",
      service: "red-hope-client",
      database: "not_configured",
      checkedAt,
    });
  }

  try {
    await db.command({ ping: 1 });
    return NextResponse.json({
      status: "ok",
      service: "red-hope-client",
      database: "connected",
      checkedAt,
    });
  } catch {
    return NextResponse.json(
      {
        status: "error",
        service: "red-hope-client",
        database: "unreachable",
        checkedAt,
      },
      { status: 503 },
    );
  }
}
