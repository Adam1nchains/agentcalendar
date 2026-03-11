import { Prisma } from "@prisma/client";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createAuditLog } from "@/lib/audit";
import { authenticateAgentRequest } from "@/lib/agent-auth";
import { agentEventCreateSchema } from "@/lib/events";

export async function GET(request: Request) {
  const agentContext = await authenticateAgentRequest(request);

  if (!agentContext) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const from = searchParams.get("from");
  const to = searchParams.get("to");
  const externalRef = searchParams.get("externalRef");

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

  return NextResponse.json({ events });
}

export async function POST(request: Request) {
  const agentContext = await authenticateAgentRequest(request);

  if (!agentContext) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const parsed = agentEventCreateSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      {
        error: parsed.error.issues[0]?.message ?? "Invalid event payload."
      },
      { status: 400 }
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
      status: parsed.data.status ?? "scheduled",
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
      status: event.status,
      startAt: event.startAt.toISOString(),
      endAt: event.endAt.toISOString()
    }
  });

  return NextResponse.json({ event }, { status: 201 });
}
