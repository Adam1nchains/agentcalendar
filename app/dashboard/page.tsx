import Link from "next/link";
import Image from "next/image";
import type { Route } from "next";
import { prisma } from "@/lib/prisma";
import { requireUserSession } from "@/lib/auth";
import { SignOutButton } from "@/components/auth/sign-out-button";
import { CreateAgentForm } from "@/components/dashboard/create-agent-form";
import { CreateApiKeyForm } from "@/components/dashboard/create-api-key-form";
import { ToggleAgentButton } from "@/components/dashboard/toggle-agent-button";
import { RevokeKeyButton } from "@/components/dashboard/revoke-key-button";
import { AgentFilterPanel } from "@/components/dashboard/agent-filter-panel";
import { AgentQuickstartCard } from "@/components/dashboard/agent-quickstart-card";
import { AgentOnboardingGuide } from "@/components/dashboard/agent-onboarding-guide";
import { CreateOwnerEventForm } from "@/components/events/create-owner-event-form";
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

function formatActivityTimestamp(date: Date | null, intlLocale: string) {
  if (!date) {
    return null;
  }

  return new Intl.DateTimeFormat(intlLocale, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  }).format(date);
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
      <section className="dashboard-topbar">
        <div className="dashboard-title-group">
          <div className="dashboard-logo-wrap">
            <Image
              src="/logo.jpg"
              alt="AgentCalendar logo"
              width={88}
              height={88}
              className="dashboard-logo"
              priority
            />
          </div>
          <div>
            <p className="eyebrow">{copy.dashboard.eyebrow}</p>
            <h1>{copy.dashboard.title}</h1>
            <p className="lede">{copy.dashboard.signedInAs(session.user.email)}</p>
          </div>
        </div>
      </section>

      <div className="dashboard-quickbar">
        {session.user.role === "super_admin" ? (
          <Link href="/admin" className="button secondary button-compact">
            {copy.common.adminConsole}
          </Link>
        ) : null}
        <Link href="/audit" className="button secondary button-compact">
          {copy.common.auditLog}
        </Link>
        <div className="session-chip">{session.user.timezone}</div>
        <SignOutButton locale={locale} compact />
      </div>

      <section className="dashboard-layout">
        <aside className="dashboard-sidebar">
          <article className="panel panel-rail panel-hero">
            <p className="eyebrow">{copy.dashboard.ownerControls}</p>
            <h2>{monthLabel}</h2>
            <div className="status-stack section-gap-tight">
              <div className="status-row compact">
                <span>{copy.dashboard.totalAgents}</span>
                <strong>{agents.length}</strong>
              </div>
              <div className="status-row compact">
                <span>{copy.dashboard.scheduledThisMonth}</span>
                <strong>
                  {
                    calendarEvents.filter((event) => event.status === "scheduled")
                      .length
                  }
                </strong>
              </div>
              <div className="status-row compact">
                <span>{copy.dashboard.needsReview}</span>
                <strong>{closedEvents.length}</strong>
              </div>
            </div>
            <div className="section-gap-tight filter-stack">
              <div className="panel-heading compact-heading">
                <div>
                  <p className="eyebrow subtle">{copy.dashboard.scope}</p>
                  <h2>{copy.dashboard.agentFilter}</h2>
                </div>
              </div>
              <AgentFilterPanel
                locale={locale}
                agents={agents.map((agent) => ({ id: agent.id, name: agent.name }))}
                selectedAgentIds={selectedAgentIds}
              />
              <p className="empty-state">
                {selectedAgents.length === 1
                  ? copy.dashboard.viewingOnly(selectedAgents[0].name)
                  : selectedAgents.length > 1
                    ? (locale === "zh"
                        ? `当前查看 ${selectedAgents.length} 个 agent 的组合日程。`
                        : `Viewing the combined schedule for ${selectedAgents.length} agents.`)
                  : copy.dashboard.viewingAll}
              </p>
            </div>
            <CreateAgentForm locale={locale} />
          </article>

          <article className="panel panel-rail">
            <details className="collapse-card">
              <summary className="collapse-summary">
                <div>
                  <p className="eyebrow subtle">{copy.dashboard.humanScheduling}</p>
                  <h2>{copy.dashboard.createOwnerEvent}</h2>
                </div>
                <span className="collapse-plus" aria-hidden="true">
                  +
                </span>
              </summary>
              <div className="collapse-body">
                <CreateOwnerEventForm
                  locale={locale}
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
                <p className="eyebrow subtle">{copy.dashboard.liveQueue}</p>
                <h2>{copy.dashboard.upcomingEvents}</h2>
              </div>
              <span className="session-chip">{copy.dashboard.queued(upcomingEvents.length)}</span>
            </div>
            {upcomingEvents.length ? (
              <ul className="event-list event-list-compact">
                {upcomingEvents.map((event) => (
                  <li key={event.id}>
                    <span>
                      {new Intl.DateTimeFormat(intlLocale, {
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
                      {event.agent?.name ?? copy.common.personal} · {event.timezone}
                    </p>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="empty-state">{copy.dashboard.noUpcoming}</p>
            )}
          </article>

          <article className="panel panel-rail access-panel">
            <div className="panel-heading">
              <div>
                <p className="eyebrow subtle">{copy.dashboard.accessControl}</p>
                <h2>{copy.dashboard.agents}</h2>
              </div>
              <span className="session-chip">{copy.dashboard.configured(agents.length)}</span>
            </div>
            <div className="api-activity-summary">
              <span>{copy.dashboard.apiActivity}</span>
              <strong>
                {mostRecentAgentActivity
                  ? formatActivityTimestamp(mostRecentAgentActivity, intlLocale)
                  : copy.dashboard.neverSeen}
              </strong>
            </div>
            <AgentQuickstartCard
              locale={locale}
              defaultTimezone={session.user.timezone}
            />
            {agents.length ? (
              <div className="agent-stack rail-agent-stack">
                {agents.map((agent) => (
                  <section key={agent.id} className="agent-card rail-agent-card">
                    <div className="agent-surface">
                      <div className="agent-topline">
                        <div className="agent-summary">
                          <div className="agent-name-row">
                            <strong>{agent.name}</strong>
                            <span
                              className={
                                agent.status === "active" ? "badge" : "badge warning"
                              }
                            >
                              {translateStatus(locale, agent.status)}
                            </span>
                          </div>
                          <div className="agent-meta-grid">
                            <span>{agent.slug}</span>
                            <span>
                              {locale === "zh"
                                ? `${agent._count.events} 条日程`
                                : `${agent._count.events} events`}
                            </span>
                            <span>
                              {locale === "zh"
                                ? `${agent._count.apiKeys} 把 key`
                                : `${agent._count.apiKeys} keys`}
                            </span>
                            <span>
                              {copy.dashboard.lastSeen}:{" "}
                              {formatActivityTimestamp(agent.lastSeenAt, intlLocale) ??
                                copy.dashboard.neverSeen}
                            </span>
                          </div>
                        </div>
                        <div className="agent-controls">
                          <ToggleAgentButton locale={locale} agentId={agent.id} status={agent.status} />
                        </div>
                      </div>

                      {params?.agent === agent.id && params?.status === "enabled" ? (
                        <p className="notice success inline-notice">{copy.dashboard.reenabled}</p>
                      ) : null}

                      {agent.apiKeys.length ? (
                        <div className="key-list compact-key-list">
                          {agent.apiKeys.map((apiKey) => (
                            <div key={apiKey.id} className="key-row compact-key-row">
                              <div className="key-summary">
                                <strong>{apiKey.name}</strong>
                                <p className="key-prefix-code">{apiKey.keyPrefix}...</p>
                                <p className="key-activity-line">
                                  {apiKey.lastUsedAt
                                    ? `${copy.dashboard.keyLastUsed} ${formatActivityTimestamp(
                                        apiKey.lastUsedAt,
                                        intlLocale
                                      )}`
                                    : copy.dashboard.keyNeverUsed}
                                </p>
                              </div>
                              <div className="key-actions">
                                <span className="session-chip session-chip-muted">
                                  {copy.dashboard.keyCreated}{" "}
                                  {new Intl.DateTimeFormat(intlLocale, {
                                    month: "short",
                                    day: "numeric"
                                  }).format(apiKey.createdAt)}
                                </span>
                                <RevokeKeyButton locale={locale} agentId={agent.id} keyId={apiKey.id} />
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="recovery-box">
                          <strong>{copy.dashboard.noActiveKeys}</strong>
                          <p className="empty-state">{copy.dashboard.issueFreshKey}</p>
                        </div>
                      )}

                      {agent.status === "active" ? (
                        <CreateApiKeyForm
                          locale={locale}
                          agentId={agent.id}
                          agentName={agent.name}
                          defaultTimezone={session.user.timezone}
                          initialName={
                            agent.apiKeys.length === 0
                              ? copy.dashboard.recoveryIntegrationKey
                              : copy.dashboard.primaryIntegrationKey
                          }
                        />
                      ) : (
                        <p className="empty-state section-gap-tight">{copy.dashboard.disabledAgentNote}</p>
                      )}
                    </div>
                  </section>
                ))}
              </div>
            ) : (
              <p className="empty-state">{copy.dashboard.noAgents}</p>
            )}
          </article>
        </aside>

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
