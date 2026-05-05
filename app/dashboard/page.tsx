import type { Route } from "next";
import { requireUserSession } from "@/lib/auth";
import { DashboardSidebar } from "@/components/dashboard/dashboard-sidebar";
import { DashboardWorkspace } from "@/components/dashboard/dashboard-workspace";
import { CalendarWorkspace } from "@/components/dashboard/calendar-workspace";
import { getCalendarEventDisplayState } from "@/components/dashboard/calendar-model";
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
    hiddenAgents?: string;
    motion?: string;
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
    hiddenAgentIds,
    agents,
    calendarEvents,
    upcomingEvents,
    scheduledThisMonthCount
  } = await loadDashboardData({
    userId: session.user.id,
    params
  });
  const monthLabel = new Intl.DateTimeFormat(intlLocale, {
    month: "long",
    year: "numeric"
  }).format(monthStart);
  const ownerLabel = session.user.name?.trim() || "User";
  const weekDays = days.slice(0, 7).map((day) =>
    new Intl.DateTimeFormat(intlLocale, { weekday: "short" }).format(day.date)
  );
  const miniWeekDays = days.slice(0, 7).map((day) =>
    new Intl.DateTimeFormat(intlLocale, { weekday: "narrow" }).format(day.date)
  );
  const makeDashboardHref = (
    overrides: Partial<Record<"month" | "motion", string>>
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

    if (hiddenAgentIds.length) {
      nextParams.set("hiddenAgents", hiddenAgentIds.join(","));
    }

    if (overrides.motion) {
      nextParams.set("motion", overrides.motion);
    }

    const query = nextParams.toString();
    return (query ? `/dashboard?${query}` : "/dashboard") as Route;
  };
  const monthMotion =
    params?.motion === "prev" || params?.motion === "next" ? params.motion : "none";

  return (
    <DashboardWorkspace
      locale={locale}
      displayName={ownerLabel}
      timezone={session.user.timezone}
      role={session.user.role}
      sidebar={
        <DashboardSidebar
          locale={locale}
          ownerLabel={ownerLabel}
          timezone={session.user.timezone}
          monthLabel={monthLabel}
          miniWeekDays={miniWeekDays}
          miniCalendarDays={days}
          todayKey={formatDayKey(now)}
          agents={agents}
          hiddenAgentIds={hiddenAgentIds}
          scheduledThisMonthCount={scheduledThisMonthCount}
          upcomingEvents={upcomingEvents}
        />
      }
    >
      <CalendarWorkspace
        ownerLabel={ownerLabel}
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
          displayState: getCalendarEventDisplayState(
            {
              status: event.status,
              startAt: event.startAt.toISOString(),
              endAt: event.endAt.toISOString(),
              cancelledAt: event.cancelledAt?.toISOString() ?? null
            },
            now
          ),
          startAt: event.startAt.toISOString(),
          endAt: event.endAt.toISOString(),
          cancelledAt: event.cancelledAt?.toISOString() ?? null,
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
        locale={locale}
        monthLabel={monthLabel}
        todayKey={formatDayKey(now)}
        previousMonthHref={makeDashboardHref({
          month: formatMonthKey(addMonths(monthStart, -1)),
          motion: "prev"
        })}
        nextMonthHref={makeDashboardHref({
          month: formatMonthKey(addMonths(monthStart, 1)),
          motion: "next"
        })}
        currentMonthHref={makeDashboardHref({ month: currentMonth })}
        monthMotion={monthMotion}
      />
    </DashboardWorkspace>
  );
}
