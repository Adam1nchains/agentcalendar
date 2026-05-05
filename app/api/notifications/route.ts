import { NextResponse } from "next/server";
import { getUserSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  materializeDueNotifications,
  serializeNotificationEvent
} from "@/lib/notifications";

export async function GET() {
  const session = await getUserSession();

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const now = new Date();
  await materializeDueNotifications(session.user.id, now);

  const notifications = await prisma.notification.findMany({
    where: {
      userId: session.user.id,
      deletedAt: null,
      dueAt: {
        lte: now
      }
    },
    orderBy: [{ readAt: "asc" }, { dueAt: "desc" }, { createdAt: "desc" }],
    take: 20,
    include: {
      event: {
        select: {
          id: true,
          title: true,
          description: true,
          startAt: true,
          endAt: true,
          timezone: true,
          externalRef: true,
          metadataJson: true,
          reminderMinutesBefore: true,
          deletedAt: true,
          agent: {
            select: {
              id: true,
              name: true,
              slug: true
            }
          }
        }
      }
    }
  });

  return NextResponse.json({
    notifications: notifications.map((notification) => ({
      id: notification.id,
      title: notification.title,
      body: notification.body,
      dueAt: notification.dueAt.toISOString(),
      readAt: notification.readAt?.toISOString() ?? null,
      event:
        notification.event && !notification.event.deletedAt
          ? serializeNotificationEvent(notification.event, now)
          : null
    }))
  });
}

export async function PATCH(request: Request) {
  const session = await getUserSession();

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const body = (await request.json().catch(() => null)) as {
    all?: boolean;
    notificationIds?: string[];
  } | null;

  if (!body?.all && !body?.notificationIds?.length) {
    return NextResponse.json({ error: "No notifications selected." }, { status: 400 });
  }

  await prisma.notification.updateMany({
    where: {
      userId: session.user.id,
      deletedAt: null,
      readAt: null,
      ...(body.all ? {} : { id: { in: body.notificationIds ?? [] } })
    },
    data: {
      readAt: new Date()
    }
  });

  return NextResponse.json({ ok: true });
}
