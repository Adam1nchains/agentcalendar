import { AgentInviteDisclosure } from "@/components/dashboard/agent-invite-disclosure";
import { type AgentManagementAgent } from "@/components/dashboard/agent-management-model";
import { AgentsPanel } from "@/components/dashboard/agents-panel";
import type { CalendarEventDetail } from "@/components/dashboard/calendar-model";
import { MiniCalendar } from "@/components/dashboard/mini-calendar";
import { UpcomingEventsList } from "@/components/dashboard/upcoming-events-list";
import { type Locale, getDictionary, getIntlLocale } from "@/lib/i18n";

type SidebarAgent = AgentManagementAgent;

type SidebarCalendarDay = {
  date: Date;
  key: string;
  inCurrentMonth: boolean;
};

type DashboardSidebarProps = {
  locale: Locale;
  ownerLabel: string;
  timezone: string;
  monthLabel: string;
  miniWeekDays: string[];
  miniCalendarDays: SidebarCalendarDay[];
  todayKey: string;
  agents: SidebarAgent[];
  hiddenAgentIds: string[];
  scheduledThisMonthCount: number;
  upcomingEvents: CalendarEventDetail[];
};

export function DashboardSidebar({
  locale,
  ownerLabel,
  timezone,
  monthLabel,
  miniWeekDays,
  miniCalendarDays,
  todayKey,
  agents,
  hiddenAgentIds,
  scheduledThisMonthCount,
  upcomingEvents
}: DashboardSidebarProps) {
  const copy = getDictionary(locale);
  const intlLocale = getIntlLocale(locale);

  return (
    <aside className="dashboard-sidebar">
      <AgentInviteDisclosure locale={locale} timezone={timezone} />

      <article className="panel panel-rail panel-hero workspace-snapshot">
        <div className="rail-section-heading">
          <h2>{monthLabel}</h2>
        </div>
        <MiniCalendar
          days={miniCalendarDays}
          weekDays={miniWeekDays}
          todayKey={todayKey}
          intlLocale={intlLocale}
        />
        <div className="status-stack section-gap-tight">
          <div className="status-row compact">
            <span>{copy.dashboard.totalAgents}</span>
            <strong>{agents.length}</strong>
          </div>
          <div className="status-row compact">
            <span>{copy.dashboard.scheduledThisMonth}</span>
            <strong>{scheduledThisMonthCount}</strong>
          </div>
        </div>
      </article>

      <article className="panel panel-rail agents-card">
        <AgentsPanel
          locale={locale}
          agents={agents}
          hiddenAgentIds={hiddenAgentIds}
          intlLocale={intlLocale}
        />
      </article>

      <article className="panel panel-rail">
        <div className="rail-section-heading">
          <h2>{copy.dashboard.upcomingEvents}</h2>
          <span className="session-chip">{copy.dashboard.queued(upcomingEvents.length)}</span>
        </div>
        {upcomingEvents.length ? (
          <UpcomingEventsList
            locale={locale}
            ownerLabel={ownerLabel}
            events={upcomingEvents}
          />
        ) : (
          <p className="empty-state">{copy.dashboard.noUpcoming}</p>
        )}
      </article>
    </aside>
  );
}
