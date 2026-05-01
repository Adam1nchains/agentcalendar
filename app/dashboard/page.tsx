import Link from "next/link";
import type { Route } from "next";
import { prisma } from "@/lib/prisma";
import { requireUserSession } from "@/lib/auth";
import { DashboardHeader } from "@/components/dashboard/dashboard-header";
import { DashboardSidebar } from "@/components/dashboard/dashboard-sidebar";
import { AgentOnboardingGuide } from "@/components/dashboard/agent-onboarding-guide";
import { CalendarOps } from "@/components/dashboard/calendar-ops";
import {
  getDictionary,
  getIntlLocale,
  translateStatus
} from "@/lib/i18n";
import { getCurrentLocale } from "@/lib/i18n-server";

type DashboardPageProps = {
  searchParams?: Promise<{
    agent?: string;
    status?: string;
    month?: string;
    filterAgents?: string;
  }>;
};

type CalendarDay = {
  date: Date;
  key: string;
  inCurrentMonth: boolean;
};

function startOfDay(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function addDays(date: Date, amount: number) {
  const next = new Date(date);
  next.setDate(next.getDate() + amount);
  return next;
}

function addMonths(date: Date, amount: number) {
  return new Date(date.getFullYear(), date.getMonth() + amount, 1);
}

function formatDayKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function formatMonthKey(date: Date) {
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
  const days: CalendarDay[] = [];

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

export default async function DashboardPage({ searchParams }: DashboardPageProps) {
  const session = await requireUserSession();
  const params = await searchParams;
  const locale = await getCurrentLocale();
  const copy = getDictionary(locale);
  const intlLocale = getIntlLocale(locale);
  const now = new Date();
  const anchor = parseMonthKey(params?.month, now);
  const selectedAgentIds = (params?.filterAgents ?? "")
    .split(",")
    .map((value) => value.trim())
    .filter(Boolean);
  const { monthStart, gridStart, gridEnd, days } = buildCalendarDays(anchor);
  const monthLabel = new Intl.DateTimeFormat(intlLocale, {
    month: "long",
    year: "numeric"
  }).format(monthStart);
  const weekDays = days.slice(0, 7).map((day) =>
    new Intl.DateTimeFormat(intlLocale, { weekday: "short" }).format(day.date)
  );
  const monthParam = formatMonthKey(monthStart);
  const currentMonth = formatMonthKey(new Date(now.getFullYear(), now.getMonth(), 1));
  const makeDashboardHref = (
    overrides: Partial<Record<"month", string>>
  ): Route => {
    const nextParams = new URLSearchParams();
    const nextMonthParam = overrides.month ?? monthParam;

    if (params?.agent) {
      nextParams.set("agent", params.agent);
    }

    if (params?.status) {
      nextParams.set("status", params.status);
    }

    if (nextMonthParam && nextMonthParam !== currentMonth) {
      nextParams.set("month", nextMonthParam);
    }

    if (selectedAgentIds.length) {
      nextParams.set("filterAgents", selectedAgentIds.join(","));
    }

    const query = nextParams.toString();
    return (query ? `/dashboard?${query}` : "/dashboard") as Route;
  };
  const eventWhere = {
    userId: session.user.id,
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
  ] =
    await Promise.all([
      prisma.agent.findMany({
        where: {
          userId: session.user.id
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
          userId: session.user.id,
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

  return (
    <main className="dashboard-shell dashboard-stage">
      <DashboardHeader
        locale={locale}
        email={session.user.email}
        timezone={session.user.timezone}
        role={session.user.role}
      />

      <section className="dashboard-layout">
        <DashboardSidebar
          locale={locale}
          timezone={session.user.timezone}
          monthLabel={monthLabel}
          agents={agents}
          selectedAgentIds={selectedAgentIds}
          selectedAgents={selectedAgents}
          scheduledThisMonthCount={calendarEvents.filter((event) => event.status === "scheduled").length}
          closedEventCount={closedEvents.length}
          upcomingEvents={upcomingEvents}
          mostRecentAgentActivity={mostRecentAgentActivity}
          enabledAgentId={params?.status === "enabled" ? params.agent : undefined}
        />

        <div className="dashboard-main">
          <AgentOnboardingGuide
            locale={locale}
            hasAgents={agents.length > 0}
            hasActiveApiKey={hasActiveApiKey}
            hasAgentEvents={agentEventCount > 0}
            firstAgentName={firstAgentName}
            defaultTimezone={session.user.timezone}
          />
          <CalendarOps
            days={days.map((day) => ({
              date: day.date.toISOString(),
              key: day.key,
              inCurrentMonth: day.inCurrentMonth
            }))}
            weekDays={weekDays}
            events={calendarEvents.map((event) => ({
              id: event.id,
              title: event.title,
              description: event.description,
              status: event.status,
              startAt: event.startAt.toISOString(),
              endAt: event.endAt.toISOString(),
              timezone: event.timezone,
              externalRef: event.externalRef,
              metadataJson:
                event.metadataJson && typeof event.metadataJson === "object" && !Array.isArray(event.metadataJson)
                  ? (event.metadataJson as Record<string, unknown>)
                  : null,
              agent: event.agent
                ? {
                    id: event.agent.id,
                    name: event.agent.name,
                    slug: event.agent.slug
                  }
                : null
            }))}
            agents={agents.map((agent) => ({
              id: agent.id,
              name: agent.name,
              slug: agent.slug
            }))}
            defaultTimezone={session.user.timezone}
            selectedAgentId={selectedAgentIds[0] ?? ""}
            locale={locale}
            caption={
              selectedAgents.length === 1
                ? copy.dashboard.calendarCaptionOne(selectedAgents[0].name)
                : selectedAgents.length > 1
                  ? (locale === "zh"
                      ? "每个格子展示当前选中 agent 已提交的组合日程。"
                      : "Each tile shows the combined schedule committed by the selected agents.")
                : copy.dashboard.calendarCaptionAll
            }
            monthLabel={monthLabel}
            todayKey={formatDayKey(now)}
            previousMonthHref={makeDashboardHref({
              month: formatMonthKey(addMonths(monthStart, -1))
            })}
            nextMonthHref={makeDashboardHref({
              month: formatMonthKey(addMonths(monthStart, 1))
            })}
            currentMonthHref={makeDashboardHref({ month: currentMonth })}
          />

          <section className="dashboard-monitor-grid">
            <article className="panel monitor-panel">
              <div className="panel-heading">
                <div>
                  <p className="eyebrow subtle">{copy.dashboard.recentMovement}</p>
                  <h2>{copy.dashboard.recentlyChanged}</h2>
                </div>
                <span className="session-chip">{copy.dashboard.latest(recentChanges.length)}</span>
              </div>
              {recentChanges.length ? (
                <ul className="event-list activity-list event-list-compact">
                  {recentChanges.map((event) => (
                    <li key={event.id}>
                      <span className="activity-time">
                        {new Intl.DateTimeFormat(intlLocale, {
                          month: "short",
                          day: "numeric",
                          hour: "2-digit",
                          minute: "2-digit"
                        }).format(event.updatedAt)}
                      </span>
                      <div>
                        <strong>
                          <Link href={`/events/${event.id}`} className="event-link">
                            {event.title}
                          </Link>
                        </strong>
                        <p>
                          {event.agent?.name ?? copy.common.personal} · {translateStatus(locale, event.status)}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="empty-state">{copy.dashboard.noRecentChanges}</p>
              )}
            </article>

            <article className="panel monitor-panel">
              <div className="panel-heading">
                <div>
                  <p className="eyebrow subtle">{copy.dashboard.completedTrail}</p>
                  <h2>{copy.dashboard.completedOrCancelled}</h2>
                </div>
                <span className="session-chip">{copy.dashboard.tracked(closedEvents.length)}</span>
              </div>
              {closedEvents.length ? (
                <ul className="event-list activity-list event-list-compact">
                  {closedEvents.map((event) => (
                    <li key={event.id}>
                      <span className="activity-time">
                        {new Intl.DateTimeFormat(intlLocale, {
                          month: "short",
                          day: "numeric",
                          hour: "2-digit",
                          minute: "2-digit"
                        }).format(event.updatedAt)}
                      </span>
                      <div>
                        <strong>
                          <Link href={`/events/${event.id}`} className="event-link">
                            {event.title}
                          </Link>
                        </strong>
                        <p>
                          {event.agent?.name ?? copy.common.personal} · {translateStatus(locale, event.status)}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="empty-state">{copy.dashboard.noClosed}</p>
              )}
            </article>
          </section>
        </div>
      </section>
    </main>
  );
}
