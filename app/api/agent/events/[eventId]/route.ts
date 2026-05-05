import { Prisma } from "@prisma/client";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createAuditLog } from "@/lib/audit";
import { authenticateAgentRequest } from "@/lib/agent-auth";
import { agentEventUpdateSchema } from "@/lib/events";
import { getAgentApiRateLimitConfig } from "@/lib/config";
import { applyRateLimit, rateLimitHeaders } from "@/lib/rate-limit";

type RouteContext = {
  params: Promise<{
    eventId: string;
  }>;
};

async function loadOwnedEvent(userId: string, agentId: string, eventId: string) {
  return prisma.event.findFirst({
    where: {
      id: eventId,
      userId,
      agentId,
      deletedAt: null
    }
  });
}

export async function GET(request: Request, context: RouteContext) {
  const rateLimit = applyRateLimit({
    key: "agent-event-item",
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

  const { eventId } = await context.params;
  const event = await loadOwnedEvent(
    agentContext.userId,
    agentContext.agentId,
    eventId
  );

  if (!event) {
    return NextResponse.json(
      { error: "Event not found." },
      { status: 404, headers: rateLimitHeaders(rateLimit) }
    );
  }

  return NextResponse.json({ event }, { headers: rateLimitHeaders(rateLimit) });
}

export async function PATCH(request: Request, context: RouteContext) {
  const rateLimit = applyRateLimit({
    key: "agent-event-item",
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

  const { eventId } = await context.params;
  const existing = await loadOwnedEvent(
    agentContext.userId,
    agentContext.agentId,
    eventId
  );

  if (!existing) {
    return NextResponse.json(
      { error: "Event not found." },
      { status: 404, headers: rateLimitHeaders(rateLimit) }
    );
  }

  const body = await request.json().catch(() => null);
  const parsed = agentEventUpdateSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      {
        error: parsed.error.issues[0]?.message ?? "Invalid event payload."
      },
      { status: 400, headers: rateLimitHeaders(rateLimit) }
    );
  }

  const nextStartAt = parsed.data.startAt
    ? new Date(parsed.data.startAt)
    : existing.startAt;
  const nextEndAt = parsed.data.endAt ? new Date(parsed.data.endAt) : existing.endAt;

  if (nextStartAt >= nextEndAt) {
    return NextResponse.json(
      { error: "startAt must be before endAt." },
      { status: 400, headers: rateLimitHeaders(rateLimit) }
    );
  }

  const event = await prisma.event.update({
    where: {
      id: existing.id
    },
    data: {
      ...(parsed.data.title !== undefined ? { title: parsed.data.title } : {}),
      ...(parsed.data.description !== undefined
        ? { description: parsed.data.description }
        : {}),
      ...(parsed.data.status === "cancelled"
        ? { cancelledAt: existing.cancelledAt ?? new Date(), status: "scheduled" as const }
        : {}),
      ...(parsed.data.status === "scheduled"
        ? { cancelledAt: null, status: "scheduled" as const }
        : {}),
      ...(parsed.data.startAt !== undefined ? { startAt: nextStartAt } : {}),
      ...(parsed.data.endAt !== undefined ? { endAt: nextEndAt } : {}),
      ...(parsed.data.timezone !== undefined
        ? { timezone: parsed.data.timezone ?? agentContext.timezone }
        : {}),
      ...(parsed.data.externalRef !== undefined
        ? { externalRef: parsed.data.externalRef }
        : {}),
      ...(parsed.data.metadata !== undefined
        ? {
            metadataJson:
              (parsed.data.metadata as Prisma.InputJsonValue | undefined) ??
              undefined
          }
        : {})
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
      title: event.title,
      cancelledAt: event.cancelledAt?.toISOString() ?? null,
      startAt: event.startAt.toISOString(),
      endAt: event.endAt.toISOString()
    }
  });

  return NextResponse.json({ event }, { headers: rateLimitHeaders(rateLimit) });
}

export async function DELETE(request: Request, context: RouteContext) {
  const rateLimit = applyRateLimit({
    key: "agent-event-item",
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

  const { eventId } = await context.params;
  const existing = await loadOwnedEvent(
    agentContext.userId,
    agentContext.agentId,
    eventId
  );

  if (!existing) {
    return NextResponse.json(
      { error: "Event not found." },
      { status: 404, headers: rateLimitHeaders(rateLimit) }
    );
  }

  const event = await prisma.event.update({
    where: {
      id: existing.id
    },
    data: {
      deletedAt: new Date()
    }
  });

  await createAuditLog({
    userId: agentContext.userId,
    agentId: agentContext.agentId,
    actorType: "agent",
    actorId: agentContext.agentId,
    action: "delete_event",
    targetType: "event",
    targetId: event.id,
    payload: {
      title: event.title
    }
  });

  return NextResponse.json({ ok: true }, { headers: rateLimitHeaders(rateLimit) });
}
