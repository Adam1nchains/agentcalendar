import { NextResponse } from "next/server";
import { AGENT_QUICKSTART_MARKDOWN } from "@/lib/agent-quickstart";

export async function GET() {
  return new NextResponse(AGENT_QUICKSTART_MARKDOWN, {
    status: 200,
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Cache-Control": "public, max-age=300"
    }
  });
}
