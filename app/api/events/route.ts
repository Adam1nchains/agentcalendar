import { Prisma } from "@prisma/client";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getUserSession } from "@/lib/auth";
import { createAuditLog } from "@/lib/audit";
import { ownerEventCreateSchema } from "@/lib/events";

export async function GET(request: Request) {
  const session = await getUserSession();

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const agentId = searchParams.get("agentId");
  const from = searchParams.get("from");
  const to = searchParams.get("to");

  const events = await prisma.event.findMany({
    where: {
      userId: session.user.id,
      deletedAt: null,
      ...(agentId === "personal"
        ? { agentId: null }
        : agentId
          ? { agentId }
          : {}),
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
    },
    include: {
      agent: {
        select: {
          id: true,
          name: true,
          slug: true
        }
      }
    }
  });

  return NextResponse.json({ events });
}

export async function POST(request: Request) {
  const session = await getUserSession();

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const parsed = ownerEventCreateSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid event payload." },
      { status: 400 }
    );
  }

  const agent = parsed.data.agentId
    ? await prisma.agent.findFirst({
        where: {
          id: parsed.data.agentId,
          userId: session.user.id
        },
        select: {
          id: true,
          name: true
        }
      })
    : null;

  if (parsed.data.agentId && !agent) {
    return NextResponse.json({ error: "Agent not found." }, { status: 404 });
  }

  const event = await prisma.event.create({
    data: {
      userId: session.user.id,
      agentId: agent?.id,
      title: parsed.data.title,
      description: parsed.data.description,
      status: "scheduled",
      cancelledAt: parsed.data.status === "cancelled" ? new Date() : null,
      startAt: new Date(parsed.data.startAt),
      endAt: new Date(parsed.data.endAt),
      timezone: parsed.data.timezone ?? session.user.timezone,
      externalRef: parsed.data.externalRef,
      metadataJson:
        (parsed.data.metadata as Prisma.InputJsonValue | undefined) ?? undefined,
      source: "human"
    },
    include: {
      agent: {
        select: {
          id: true,
          name: true,
          slug: true
        }
      }
    }
  });

  await createAuditLog({
    userId: session.user.id,
    agentId: agent?.id ?? undefined,
    actorType: "human",
    actorId: session.user.id,
    action: "create_event",
    targetType: "event",
    targetId: event.id,
    payload: {
      title: event.title,
      cancelledAt: event.cancelledAt?.toISOString() ?? null,
      startAt: event.startAt.toISOString(),
      endAt: event.endAt.toISOString(),
      source: event.source
    }
  });

  return NextResponse.json({ event }, { status: 201 });
}
