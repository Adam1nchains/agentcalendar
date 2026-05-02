import { prisma } from "@/lib/prisma";

export type DashboardSearchParams = {
  agent?: string;
  status?: string;
  month?: string;
  filterAgents?: string;
};

export type DashboardCalendarDay = {
  date: Date;
  key: string;
  inCurrentMonth: boolean;
};

function startOfDay(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

export function addDays(date: Date, amount: number) {
  const next = new Date(date);
  next.setDate(next.getDate() + amount);
  return next;
}

export function addMonths(date: Date, amount: number) {
  return new Date(date.getFullYear(), date.getMonth() + amount, 1);
}

export function formatDayKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function formatMonthKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  return `${year}-${month}`;
}

function parseMonthKey(value: string | undefined, fallback: Date) {
  if (!value) {
    return new Date(fallback.getFullYear(), fallback.getMonth(), 1);
  }

  const match = /^(\d{4})-(\d{2})$/.exec(value);
  if (!match) {
    return new Date(fallback.getFullYear(), fallback.getMonth(), 1);
  }

  const year = Number(match[1]);
  const month = Number(match[2]);

  if (month < 1 || month > 12) {
    return new Date(fallback.getFullYear(), fallback.getMonth(), 1);
  }

  return new Date(year, month - 1, 1);
}

function buildCalendarDays(anchor: Date) {
  const monthStart = new Date(anchor.getFullYear(), anchor.getMonth(), 1);
  const monthEnd = new Date(anchor.getFullYear(), anchor.getMonth() + 1, 0);
  const startOffset = (monthStart.getDay() + 6) % 7;
  const gridStart = addDays(monthStart, -startOffset);
  const endOffset = 6 - ((monthEnd.getDay() + 6) % 7);
  const gridEnd = addDays(monthEnd, endOffset);
  const days: DashboardCalendarDay[] = [];

  for (
    let cursor = startOfDay(gridStart);
    cursor <= gridEnd;
    cursor = addDays(cursor, 1)
  ) {
    days.push({
      date: cursor,
      key: formatDayKey(cursor),
      inCurrentMonth: cursor.getMonth() === anchor.getMonth()
    });
  }

  return {
    monthStart,
    monthEnd,
    gridStart,
    gridEnd,
    days
  };
}

function parseSelectedAgentIds(value: string | undefined) {
  return (value ?? "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

type LoadDashboardDataOptions = {
  userId: string;
  params?: DashboardSearchParams;
  now?: Date;
};

export async function loadDashboardData({
  userId,
  params,
  now = new Date()
}: LoadDashboardDataOptions) {
  const anchor = parseMonthKey(params?.month, now);
  const selectedAgentIds = parseSelectedAgentIds(params?.filterAgents);
  const { monthStart, gridStart, gridEnd, days } = buildCalendarDays(anchor);
  const monthParam = formatMonthKey(monthStart);
  const currentMonth = formatMonthKey(new Date(now.getFullYear(), now.getMonth(), 1));
  const eventWhere = {
    userId,
    deletedAt: null as null,
    ...(selectedAgentIds.length ? { agentId: { in: selectedAgentIds } } : {})
  };

  const [
    agents,
    calendarEvents,
    upcomingEvents,
    recentChanges,
    closedEvents,
    agentEventCount
  ] = await Promise.all([
    prisma.agent.findMany({
      where: {
        userId
      },
      orderBy: {
        createdAt: "desc"
      },
      include: {
        apiKeys: {
          where: {
            status: "active"
          },
          orderBy: {
            createdAt: "desc"
          },
          take: 3
        },
        _count: {
          select: {
            apiKeys: true,
            events: true
          }
        }
      }
    }),
    prisma.event.findMany({
      where: {
        ...eventWhere,
        startAt: {
          gte: gridStart,
          lte: addDays(gridEnd, 1)
        }
      },
      orderBy: [{ startAt: "asc" }, { createdAt: "asc" }],
      select: {
        id: true,
        title: true,
        description: true,
        startAt: true,
        endAt: true,
        status: true,
        timezone: true,
        externalRef: true,
        metadataJson: true,
        agent: {
          select: {
            id: true,
            name: true,
            slug: true
          }
        }
      }
    }),
    prisma.event.findMany({
      where: {
        ...eventWhere,
        status: "scheduled",
        startAt: {
          gte: now
        }
      },
      orderBy: {
        startAt: "asc"
      },
      take: 6,
      select: {
        id: true,
        title: true,
        startAt: true,
        timezone: true,
        agent: {
          select: {
            name: true
          }
        }
      }
    }),
    prisma.event.findMany({
      where: eventWhere,
      orderBy: {
        updatedAt: "desc"
      },
      take: 6,
      select: {
        id: true,
        title: true,
        status: true,
        updatedAt: true,
        agent: {
          select: {
            name: true
          }
        }
      }
    }),
    prisma.event.findMany({
      where: {
        ...eventWhere,
        status: {
          in: ["completed", "cancelled"]
        }
      },
      orderBy: {
        updatedAt: "desc"
      },
      take: 6,
      select: {
        id: true,
        title: true,
        status: true,
        updatedAt: true,
        agent: {
          select: {
            name: true
          }
        }
      }
    }),
    prisma.event.count({
      where: {
        userId,
        deletedAt: null,
        source: "agent"
      }
    })
  ]);

  const selectedAgents = agents.filter((agent) => selectedAgentIds.includes(agent.id));
  const hasActiveApiKey = agents.some((agent) => agent.apiKeys.length > 0);
  const firstAgentName = agents[0]?.name;
  const mostRecentAgentActivity = agents.reduce<Date | null>((latest, agent) => {
    if (!agent.lastSeenAt) {
      return latest;
    }

    if (!latest || agent.lastSeenAt > latest) {
      return agent.lastSeenAt;
    }

    return latest;
  }, null);
  const scheduledThisMonthCount = calendarEvents.filter(
    (event) => event.status === "scheduled"
  ).length;

  return {
    now,
    monthStart,
    gridStart,
    gridEnd,
    days,
    monthParam,
    currentMonth,
    selectedAgentIds,
    agents,
    calendarEvents,
    upcomingEvents,
    recentChanges,
    closedEvents,
    agentEventCount,
    selectedAgents,
    hasActiveApiKey,
    firstAgentName,
    mostRecentAgentActivity,
    scheduledThisMonthCount
  };
}
