import Link from "next/link";
import type { Route } from "next";
import { prisma } from "@/lib/prisma";
import { requireUserSession } from "@/lib/auth";
import { SignOutButton } from "@/components/auth/sign-out-button";
import { CreateAgentForm } from "@/components/dashboard/create-agent-form";
import { CreateApiKeyForm } from "@/components/dashboard/create-api-key-form";
import { ToggleAgentButton } from "@/components/dashboard/toggle-agent-button";
import { RevokeKeyButton } from "@/components/dashboard/revoke-key-button";
import { CreateOwnerEventForm } from "@/components/events/create-owner-event-form";
import { CalendarOps } from "@/components/dashboard/calendar-ops";

type DashboardPageProps = {
  searchParams?: Promise<{
    agent?: string;
    status?: string;
    month?: string;
    filterAgent?: string;
  }>;
};

type CalendarDay = {
  date: Date;
  key: string;
  inCurrentMonth: boolean;
};

const weekdayFormatter = new Intl.DateTimeFormat("en-SG", {
  weekday: "short"
});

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
  const now = new Date();
  const anchor = parseMonthKey(params?.month, now);
  const selectedAgentId = params?.filterAgent ?? "";
  const { monthStart, gridStart, gridEnd, days } = buildCalendarDays(anchor);
  const monthLabel = new Intl.DateTimeFormat("en-SG", {
    month: "long",
    year: "numeric"
  }).format(monthStart);
  const weekDays = days.slice(0, 7).map((day) => weekdayFormatter.format(day.date));
  const monthParam = formatMonthKey(monthStart);
  const currentMonth = formatMonthKey(new Date(now.getFullYear(), now.getMonth(), 1));
  const makeDashboardHref = (
    overrides: Partial<Record<"month" | "filterAgent", string>>
  ): Route => {
    const nextParams = new URLSearchParams();
    const nextMonthParam = overrides.month ?? monthParam;
    const nextFilterAgent = overrides.filterAgent ?? selectedAgentId;

    if (params?.agent) {
      nextParams.set("agent", params.agent);
    }

    if (params?.status) {
      nextParams.set("status", params.status);
    }

    if (nextMonthParam && nextMonthParam !== currentMonth) {
      nextParams.set("month", nextMonthParam);
    }

    if (nextFilterAgent) {
      nextParams.set("filterAgent", nextFilterAgent);
    }

    const query = nextParams.toString();
    return (query ? `/dashboard?${query}` : "/dashboard") as Route;
  };
  const eventWhere = {
    userId: session.user.id,
    deletedAt: null as null,
    ...(selectedAgentId ? { agentId: selectedAgentId } : {})
  };

  const [agents, calendarEvents, upcomingEvents, recentChanges, closedEvents] =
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
      })
    ]);

  const selectedAgent =
    agents.find((agent) => agent.id === selectedAgentId) ?? null;

  return (
    <main className="dashboard-shell dashboard-stage">
      <section className="dashboard-topbar">
        <div>
          <p className="eyebrow">Protected owner area</p>
          <h1>Agent calendar ops</h1>
          <p className="lede">
            Signed in as {session.user.email}. Owners control access on the
            left, while the live calendar stays visible in the main field.
          </p>
        </div>
        <div className="dashboard-actions">
          <Link href="/audit" className="button secondary">
            Audit log
          </Link>
          <div className="session-chip">{session.user.timezone}</div>
          <SignOutButton />
        </div>
      </section>

      <section className="dashboard-layout">
        <aside className="dashboard-sidebar">
          <article className="panel panel-rail panel-hero">
            <p className="eyebrow">Owner controls</p>
            <h2>{monthLabel}</h2>
            <div className="status-stack section-gap-tight">
              <div className="status-row compact">
                <span>Total agents</span>
                <strong>{agents.length}</strong>
              </div>
              <div className="status-row compact">
                <span>Scheduled this month</span>
                <strong>
                  {
                    calendarEvents.filter((event) => event.status === "scheduled")
                      .length
                  }
                </strong>
              </div>
              <div className="status-row compact">
                <span>Needs review</span>
                <strong>{closedEvents.length}</strong>
              </div>
            </div>
            <div className="section-gap-tight filter-stack">
              <div className="panel-heading compact-heading">
                <div>
                  <p className="eyebrow subtle">Scope</p>
                  <h2>Agent filter</h2>
                </div>
              </div>
              <div className="filter-chip-row">
                <Link
                  href={makeDashboardHref({ filterAgent: "" })}
                  className={
                    selectedAgentId
                      ? "filter-chip"
                      : "filter-chip is-active"
                  }
                >
                  All agents
                </Link>
                {agents.map((agent) => (
                  <Link
                    key={agent.id}
                    href={makeDashboardHref({ filterAgent: agent.id })}
                    className={
                      selectedAgentId === agent.id
                        ? "filter-chip is-active"
                        : "filter-chip"
                    }
                  >
                    {agent.name}
                  </Link>
                ))}
              </div>
              <p className="empty-state">
                {selectedAgent
                  ? `Viewing only ${selectedAgent.name}.`
                  : "Viewing the combined schedule for every active workspace agent."}
              </p>
            </div>
            <CreateAgentForm />
          </article>

          <article className="panel panel-rail">
            <details className="collapse-card">
              <summary className="collapse-summary">
                <div>
                  <p className="eyebrow subtle">Human scheduling</p>
                  <h2>Create owner event</h2>
                </div>
                <span className="collapse-plus" aria-hidden="true">
                  +
                </span>
              </summary>
              <div className="collapse-body">
                <CreateOwnerEventForm
                  agents={agents.map((agent) => ({
                    id: agent.id,
                    name: agent.name,
                    slug: agent.slug
                  }))}
                  defaultTimezone={session.user.timezone}
                />
              </div>
            </details>
          </article>

          <article className="panel panel-rail">
            <div className="panel-heading">
              <div>
                <p className="eyebrow subtle">Live queue</p>
                <h2>Upcoming events</h2>
              </div>
              <span className="session-chip">{upcomingEvents.length} queued</span>
            </div>
            {upcomingEvents.length ? (
              <ul className="event-list event-list-compact">
                {upcomingEvents.map((event) => (
                  <li key={event.id}>
                    <span>
                      {new Intl.DateTimeFormat("en-SG", {
                        hour: "2-digit",
                        minute: "2-digit"
                      }).format(event.startAt)}
                    </span>
                    <div>
                      <strong>
                        <Link href={`/events/${event.id}`} className="event-link">
                          {event.title}
                        </Link>
                      </strong>
                    <p>
                      {event.agent?.name ?? "personal"} · {event.timezone}
                    </p>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="empty-state">
                No upcoming work is scheduled yet.
              </p>
            )}
          </article>

          <article className="panel panel-rail">
            <div className="panel-heading">
              <div>
                <p className="eyebrow subtle">Access control</p>
                <h2>Agents</h2>
              </div>
              <span className="session-chip">{agents.length} configured</span>
            </div>
            {agents.length ? (
              <div className="agent-stack rail-agent-stack">
                {agents.map((agent) => (
                  <section key={agent.id} className="agent-card rail-agent-card">
                    <div className="agent-topline">
                      <div>
                        <strong>{agent.name}</strong>
                        <p className="agent-meta">
                          {agent.slug} · {agent._count.events} events · {agent._count.apiKeys} keys
                        </p>
                      </div>
                      <div className="agent-controls">
                        <span
                          className={
                            agent.status === "active" ? "badge" : "badge warning"
                          }
                        >
                          {agent.status}
                        </span>
                        <ToggleAgentButton agentId={agent.id} status={agent.status} />
                      </div>
                    </div>

                    {params?.agent === agent.id && params?.status === "enabled" ? (
                      <p className="notice success inline-notice">
                        Agent re-enabled. Issue a fresh API key before reconnecting the runtime.
                      </p>
                    ) : null}

                    {agent.apiKeys.length ? (
                      <div className="key-list compact-key-list">
                        {agent.apiKeys.map((apiKey) => (
                          <div key={apiKey.id} className="key-row compact-key-row">
                            <div>
                              <strong>{apiKey.name}</strong>
                              <p>{apiKey.keyPrefix}...</p>
                            </div>
                            <div className="key-actions">
                              <span className="session-chip">
                                {new Intl.DateTimeFormat("en-SG", {
                                  month: "short",
                                  day: "numeric"
                                }).format(apiKey.createdAt)}
                              </span>
                              <RevokeKeyButton agentId={agent.id} keyId={apiKey.id} />
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="recovery-box">
                        <strong>No active API keys.</strong>
                        <p className="empty-state">
                          Issue a fresh key before reconnecting this runtime.
                        </p>
                      </div>
                    )}

                    {agent.status === "active" ? (
                      <CreateApiKeyForm
                        agentId={agent.id}
                        agentName={agent.name}
                        initialName={
                          agent.apiKeys.length === 0
                            ? "Recovery integration key"
                            : "Primary integration key"
                        }
                      />
                    ) : (
                      <p className="empty-state">
                        This agent is disabled. Re-enable it before issuing a new API key.
                      </p>
                    )}
                  </section>
                ))}
              </div>
            ) : (
              <p className="empty-state">
                You have no agents yet. Create the first one to start routing schedules into the calendar.
              </p>
            )}
          </article>
        </aside>

        <div className="dashboard-main">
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
            selectedAgentId={selectedAgentId}
            caption={
              selectedAgent
                ? `Each tile shows the schedule committed by ${selectedAgent.name}.`
                : "Each tile shows the owner-facing schedule that agents have committed to this month."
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
                  <p className="eyebrow subtle">Recent movement</p>
                  <h2>Recently changed</h2>
                </div>
                <span className="session-chip">{recentChanges.length} latest</span>
              </div>
              {recentChanges.length ? (
                <ul className="event-list activity-list event-list-compact">
                  {recentChanges.map((event) => (
                    <li key={event.id}>
                      <span className="activity-time">
                        {new Intl.DateTimeFormat("en-SG", {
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
                          {event.agent?.name ?? "personal"} · {event.status}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="empty-state">No recent event changes yet.</p>
              )}
            </article>

            <article className="panel monitor-panel">
              <div className="panel-heading">
                <div>
                  <p className="eyebrow subtle">Completed trail</p>
                  <h2>Completed or cancelled</h2>
                </div>
                <span className="session-chip">{closedEvents.length} tracked</span>
              </div>
              {closedEvents.length ? (
                <ul className="event-list activity-list event-list-compact">
                  {closedEvents.map((event) => (
                    <li key={event.id}>
                      <span className="activity-time">
                        {new Intl.DateTimeFormat("en-SG", {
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
                          {event.agent?.name ?? "personal"} · {event.status}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="empty-state">No completed or cancelled events yet.</p>
              )}
            </article>
          </section>
        </div>
      </section>
    </main>
  );
}
