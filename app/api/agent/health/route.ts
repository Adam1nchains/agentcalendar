import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { buildHealthPayload } from "@/lib/health";

export const dynamic = "force-dynamic";

const noStoreHeaders = {
  "Cache-Control": "no-store"
};

export async function GET() {
  try {
    await prisma.$queryRaw`SELECT 1`;

    return NextResponse.json(buildHealthPayload({ databaseOk: true }), {
      headers: noStoreHeaders
    });
  } catch {
    return NextResponse.json(buildHealthPayload({ databaseOk: false }), {
      status: 503,
      headers: noStoreHeaders
    });
  }
}
