import { Prisma } from "@prisma/client";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { authenticateAgentRequest } from "@/lib/agent-auth";
import { createAuditLog } from "@/lib/audit";
import { agentEventCreateSchema } from "@/lib/events";
import { getAgentApiRateLimitConfig } from "@/lib/config";
import { applyRateLimit, rateLimitHeaders } from "@/lib/rate-limit";

export async function POST(request: Request) {
  const rateLimit = applyRateLimit({
    key: "agent-events-upsert",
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
      { error: parsed.error.issues[0]?.message ?? "Invalid event payload." },
      { status: 400, headers: rateLimitHeaders(rateLimit) }
    );
  }

  if (!parsed.data.externalRef) {
    return NextResponse.json(
      { error: "externalRef is required for upsert." },
      { status: 400, headers: rateLimitHeaders(rateLimit) }
    );
  }

  const existing = await prisma.event.findFirst({
    where: {
      userId: agentContext.userId,
      agentId: agentContext.agentId,
      deletedAt: null,
      externalRef: parsed.data.externalRef
    },
    orderBy: {
      createdAt: "desc"
    }
  });

  if (existing) {
    const event = await prisma.event.update({
      where: { id: existing.id },
      data: {
        title: parsed.data.title,
        description: parsed.data.description,
        startAt: new Date(parsed.data.startAt),
        endAt: new Date(parsed.data.endAt),
        timezone: parsed.data.timezone ?? agentContext.timezone,
        status: "scheduled",
        cancelledAt:
          parsed.data.status === "cancelled"
            ? existing.cancelledAt ?? new Date()
            : null,
        externalRef: parsed.data.externalRef,
        metadataJson:
          (parsed.data.metadata as Prisma.InputJsonValue | undefined) ?? undefined
      }
    });

    await createAuditLog({
      userId: agentContext.userId,
      agentId: agentContext.agentId,
      actorType: "agent",
      actorId: agentContext.agentId,
      action: "update_event",
      targetType: "event",
      targetId: event.id,
      payload: {
        mode: "upsert-update",
        title: event.title,
        cancelledAt: event.cancelledAt?.toISOString() ?? null,
        externalRef: event.externalRef,
        startAt: event.startAt.toISOString(),
        endAt: event.endAt.toISOString()
      }
    });

    return NextResponse.json(
      { event, mode: "updated" },
      { headers: rateLimitHeaders(rateLimit) }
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
      mode: "upsert-create",
      title: event.title,
      cancelledAt: event.cancelledAt?.toISOString() ?? null,
      externalRef: event.externalRef,
      startAt: event.startAt.toISOString(),
      endAt: event.endAt.toISOString()
    }
  });

  return NextResponse.json(
    { event, mode: "created" },
    { status: 201, headers: rateLimitHeaders(rateLimit) }
  );
}
