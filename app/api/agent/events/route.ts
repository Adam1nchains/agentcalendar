import { Prisma } from "@prisma/client";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createAuditLog } from "@/lib/audit";
import { authenticateAgentRequest } from "@/lib/agent-auth";
import { agentEventCreateSchema, agentEventListQuerySchema } from "@/lib/events";
import { getAgentApiRateLimitConfig } from "@/lib/config";
import { applyRateLimit, rateLimitHeaders } from "@/lib/rate-limit";

export async function GET(request: Request) {
  const rateLimit = applyRateLimit({
    key: "agent-events",
    request,
    ...getAgentApiRateLimitConfig()
  });

  if (!rateLimit.ok) {
    return NextResponse.json(
      { error: "Rate limit exceeded." },
      { status: 429, headers: rateLimitHeaders(rateLimit) }
    );
  }

  const agentContext = await authenticateAgentRequest(request);

  if (!agentContext) {
    return NextResponse.json(
      { error: "Unauthorized." },
      { status: 401, headers: rateLimitHeaders(rateLimit) }
    );
  }

  const { searchParams } = new URL(request.url);
  const parsedQuery = agentEventListQuerySchema.safeParse({
    from: searchParams.get("from") ?? undefined,
    to: searchParams.get("to") ?? undefined,
    externalRef: searchParams.get("externalRef") ?? undefined
  });

  if (!parsedQuery.success) {
    return NextResponse.json(
      {
        error: parsedQuery.error.issues[0]?.message ?? "Invalid event query."
      },
      { status: 400, headers: rateLimitHeaders(rateLimit) }
    );
  }

  const { from, to, externalRef } = parsedQuery.data;

  const events = await prisma.event.findMany({
    where: {
      userId: agentContext.userId,
      agentId: agentContext.agentId,
      deletedAt: null,
      ...(externalRef ? { externalRef } : {}),
      ...(from || to
        ? {
            startAt: {
              ...(from ? { gte: new Date(from) } : {}),
              ...(to ? { lte: new Date(to) } : {})
            }
          }
        : {})
    },
    orderBy: {
      startAt: "asc"
    }
  });

  return NextResponse.json({ events }, { headers: rateLimitHeaders(rateLimit) });
}

export async function POST(request: Request) {
  const rateLimit = applyRateLimit({
    key: "agent-events",
    request,
    ...getAgentApiRateLimitConfig()
  });

  if (!rateLimit.ok) {
    return NextResponse.json(
      { error: "Rate limit exceeded." },
      { status: 429, headers: rateLimitHeaders(rateLimit) }
    );
  }

  const agentContext = await authenticateAgentRequest(request);

  if (!agentContext) {
    return NextResponse.json(
      { error: "Unauthorized." },
      { status: 401, headers: rateLimitHeaders(rateLimit) }
    );
  }

  const body = await request.json().catch(() => null);
  const parsed = agentEventCreateSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      {
        error: parsed.error.issues[0]?.message ?? "Invalid event payload."
      },
      { status: 400, headers: rateLimitHeaders(rateLimit) }
    );
  }

  const event = await prisma.event.create({
    data: {
      userId: agentContext.userId,
      agentId: agentContext.agentId,
      title: parsed.data.title,
      description: parsed.data.description,
      startAt: new Date(parsed.data.startAt),
      endAt: new Date(parsed.data.endAt),
      timezone: parsed.data.timezone ?? agentContext.timezone,
      status: "scheduled",
      cancelledAt: parsed.data.status === "cancelled" ? new Date() : null,
      externalRef: parsed.data.externalRef,
      metadataJson:
        (parsed.data.metadata as Prisma.InputJsonValue | undefined) ?? undefined,
      source: "agent"
    }
  });

  await createAuditLog({
    userId: agentContext.userId,
    agentId: agentContext.agentId,
    actorType: "agent",
    actorId: agentContext.agentId,
    action: "create_event",
    targetType: "event",
    targetId: event.id,
    payload: {
      title: event.title,
      cancelledAt: event.cancelledAt?.toISOString() ?? null,
      startAt: event.startAt.toISOString(),
      endAt: event.endAt.toISOString()
    }
  });

  return NextResponse.json(
    { event },
    { status: 201, headers: rateLimitHeaders(rateLimit) }
  );
}
