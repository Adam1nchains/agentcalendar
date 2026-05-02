import type { Route } from "next";
import { requireUserSession } from "@/lib/auth";
import { DashboardActivityPanels } from "@/components/dashboard/dashboard-activity-panels";
import { DashboardHeader } from "@/components/dashboard/dashboard-header";
import { DashboardSidebar } from "@/components/dashboard/dashboard-sidebar";
import { AgentOnboardingGuide } from "@/components/dashboard/agent-onboarding-guide";
import { CalendarOps } from "@/components/dashboard/calendar-ops";
import {
  addMonths,
  formatDayKey,
  formatMonthKey,
  loadDashboardData
} from "@/lib/dashboard-data";
import { getDictionary, getIntlLocale } from "@/lib/i18n";
import { getCurrentLocale } from "@/lib/i18n-server";

type DashboardPageProps = {
  searchParams?: Promise<{
    agent?: string;
    status?: string;
    month?: string;
    filterAgents?: string;
  }>;
};

export default async function DashboardPage({ searchParams }: DashboardPageProps) {
  const session = await requireUserSession();
  const params = await searchParams;
  const locale = await getCurrentLocale();
  const copy = getDictionary(locale);
  const intlLocale = getIntlLocale(locale);
  const {
    now,
    monthStart,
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
  } = await loadDashboardData({
    userId: session.user.id,
    params
  });
  const monthLabel = new Intl.DateTimeFormat(intlLocale, {
    month: "long",
    year: "numeric"
  }).format(monthStart);
  const weekDays = days.slice(0, 7).map((day) =>
    new Intl.DateTimeFormat(intlLocale, { weekday: "short" }).format(day.date)
  );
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
          scheduledThisMonthCount={scheduledThisMonthCount}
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

          <DashboardActivityPanels
            locale={locale}
            recentChanges={recentChanges}
            closedEvents={closedEvents}
          />
        </div>
      </section>
    </main>
  );
}
