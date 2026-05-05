import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";

export const REMINDER_OPTIONS = [null, 0, 5, 15, 60, 1440] as const;

export type ReminderMinutesBefore = (typeof REMINDER_OPTIONS)[number];

export function isSupportedReminderMinutes(
  value: number | null
): value is ReminderMinutesBefore {
  return REMINDER_OPTIONS.includes(value as ReminderMinutesBefore);
}

export function notificationDueAt(startAt: Date, reminderMinutesBefore: number) {
  return new Date(startAt.getTime() - reminderMinutesBefore * 60 * 1000);
}

type NotificationEvent = {
  id: string;
  title: string;
  description: string | null;
  startAt: Date;
  endAt: Date;
  timezone: string;
  externalRef: string | null;
  metadataJson: Prisma.JsonValue | null;
  reminderMinutesBefore: number | null;
  agent: {
    id: string;
    name: string;
    slug: string;
  } | null;
};

function getEventDisplayState(event: Pick<NotificationEvent, "startAt" | "endAt">, now: Date) {
  if (now < event.startAt) {
    return "upcoming" as const;
  }

  if (now >= event.endAt) {
    return "past" as const;
  }

  return "ongoing" as const;
}

export function serializeNotificationEvent(event: NotificationEvent, now = new Date()) {
  return {
    id: event.id,
    title: event.title,
    description: event.description,
    displayState: getEventDisplayState(event, now),
    startAt: event.startAt.toISOString(),
    endAt: event.endAt.toISOString(),
    timezone: event.timezone,
    externalRef: event.externalRef,
    metadataJson:
      event.metadataJson &&
      typeof event.metadataJson === "object" &&
      !Array.isArray(event.metadataJson)
        ? (event.metadataJson as Record<string, unknown>)
        : null,
    reminderMinutesBefore: event.reminderMinutesBefore,
    agent: event.agent
      ? {
          id: event.agent.id,
          name: event.agent.name,
          slug: event.agent.slug
        }
      : null
  };
}

export async function materializeDueNotifications(userId: string, now = new Date()) {
  const events = await prisma.event.findMany({
    where: {
      userId,
      deletedAt: null,
      reminderMinutesBefore: {
        not: null
      },
      endAt: {
        gte: now
      }
    },
    select: {
      id: true,
      title: true,
      startAt: true,
      endAt: true,
      reminderMinutesBefore: true
    }
  });

  const dueEvents = events
    .map((event) => {
      const minutes = event.reminderMinutesBefore ?? 0;
      return {
        ...event,
        dueAt: notificationDueAt(event.startAt, minutes)
      };
    })
    .filter((event) => event.dueAt <= now);

  await Promise.all(
    dueEvents.map((event) =>
      prisma.notification.upsert({
        where: {
          eventId_dueAt: {
            eventId: event.id,
            dueAt: event.dueAt
          }
        },
        update: {
          deletedAt: null,
          title: event.title,
          body: `Reminder for ${event.title}`
        },
        create: {
          userId,
          eventId: event.id,
          title: event.title,
          body: `Reminder for ${event.title}`,
          dueAt: event.dueAt
        }
      })
    )
  );
}

export async function softDeleteEventNotifications(eventId: string, userId: string, deletedAt = new Date()) {
  await prisma.notification.updateMany({
    where: {
      eventId,
      userId,
      deletedAt: null
    },
    data: {
      deletedAt
    }
  });
}
