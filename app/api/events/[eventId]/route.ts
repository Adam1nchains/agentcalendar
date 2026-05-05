import { Prisma } from "@prisma/client";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createAuditLog } from "@/lib/audit";
import { getUserSession } from "@/lib/auth";
import { ownerEventUpdateSchema } from "@/lib/events";
import { softDeleteEventNotifications } from "@/lib/notifications";

type RouteContext = {
  params: Promise<{
    eventId: string;
  }>;
};

async function loadOwnedEvent(userId: string, eventId: string) {
  return prisma.event.findFirst({
    where: {
      id: eventId,
      userId,
      deletedAt: null
    }
  });
}

export async function PATCH(request: Request, context: RouteContext) {
  const session = await getUserSession();

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const { eventId } = await context.params;
  const existing = await loadOwnedEvent(session.user.id, eventId);

  if (!existing) {
    return NextResponse.json({ error: "Event not found." }, { status: 404 });
  }

  const body = await request.json().catch(() => null);
  const parsed = ownerEventUpdateSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid event payload." },
      { status: 400 }
    );
  }

  const nextStartAt = parsed.data.startAt
    ? new Date(parsed.data.startAt)
    : existing.startAt;
  const nextEndAt = parsed.data.endAt ? new Date(parsed.data.endAt) : existing.endAt;

  if (nextStartAt >= nextEndAt) {
    return NextResponse.json(
      { error: "startAt must be before endAt." },
      { status: 400 }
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
      ...(parsed.data.startAt !== undefined ? { startAt: nextStartAt } : {}),
      ...(parsed.data.endAt !== undefined ? { endAt: nextEndAt } : {}),
      ...(parsed.data.timezone !== undefined
        ? { timezone: parsed.data.timezone ?? existing.timezone }
        : {}),
      ...(parsed.data.externalRef !== undefined
        ? { externalRef: parsed.data.externalRef }
        : {}),
      ...(parsed.data.reminderMinutesBefore !== undefined
        ? { reminderMinutesBefore: parsed.data.reminderMinutesBefore }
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

  if (
    parsed.data.startAt !== undefined ||
    parsed.data.endAt !== undefined ||
    parsed.data.reminderMinutesBefore !== undefined
  ) {
    await softDeleteEventNotifications(event.id, session.user.id);
  }

  await createAuditLog({
    userId: session.user.id,
    agentId: event.agentId ?? undefined,
    actorType: "human",
    actorId: session.user.id,
    action: "update_event",
    targetType: "event",
    targetId: event.id,
    payload: {
      title: event.title,
      startAt: event.startAt.toISOString(),
      endAt: event.endAt.toISOString()
    }
  });

  return NextResponse.json({ event });
}

export async function DELETE(request: Request, context: RouteContext) {
  const session = await getUserSession();

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const { eventId } = await context.params;
  const existing = await loadOwnedEvent(session.user.id, eventId);

  if (!existing) {
    return NextResponse.json({ error: "Event not found." }, { status: 404 });
  }

  const deletedAt = new Date();

  await prisma.$transaction([
    prisma.event.update({
      where: {
        id: existing.id
      },
      data: {
        deletedAt
      }
    }),
    prisma.notification.updateMany({
      where: {
        eventId: existing.id,
        userId: session.user.id,
        deletedAt: null
      },
      data: {
        deletedAt
      }
    })
  ]);

  await createAuditLog({
    userId: session.user.id,
    agentId: existing.agentId ?? undefined,
    actorType: "human",
    actorId: session.user.id,
    action: "delete_event",
    targetType: "event",
    targetId: existing.id,
    payload: {
      title: existing.title
    }
  });

  return NextResponse.json({ ok: true });
}
