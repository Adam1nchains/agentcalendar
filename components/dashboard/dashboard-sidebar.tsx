import Link from "next/link";
import { AgentInviteDisclosure } from "@/components/dashboard/agent-invite-disclosure";
import { type AgentManagementAgent } from "@/components/dashboard/agent-management-model";
import { AgentFilterPanel } from "@/components/dashboard/agent-filter-panel";
import { type Locale, getDictionary, getIntlLocale } from "@/lib/i18n";

type SidebarAgent = AgentManagementAgent;

type SidebarEvent = {
  id: string;
  title: string;
  startAt: Date;
  timezone: string;
  agent: {
    name: string;
  } | null;
};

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
  isAgentFilterActive: boolean;
  selectedAgentIds: string[];
  scheduledThisMonthCount: number;
  closedEventCount: number;
  upcomingEvents: SidebarEvent[];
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
  isAgentFilterActive,
  selectedAgentIds,
  scheduledThisMonthCount,
  closedEventCount,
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
          <div className="status-row compact">
            <span>{copy.dashboard.needsReview}</span>
            <strong>{closedEventCount}</strong>
          </div>
        </div>
      </article>

      <article className="panel panel-rail agent-calendar-card">
        <AgentFilterPanel
          locale={locale}
          agents={agents}
          isAgentFilterActive={isAgentFilterActive}
          selectedAgentIds={selectedAgentIds}
          intlLocale={intlLocale}
        />
      </article>

      <article className="panel panel-rail">
        <div className="rail-section-heading">
          <h2>{copy.dashboard.upcomingEvents}</h2>
          <span className="session-chip">{copy.dashboard.queued(upcomingEvents.length)}</span>
        </div>
        {upcomingEvents.length ? (
          <ul className="event-list event-list-compact upcoming-list">
            {upcomingEvents.map((event) => (
              <li key={event.id} className="upcoming-row">
                <span className="upcoming-time">
                  {new Intl.DateTimeFormat(intlLocale, {
                    month: "short",
                    day: "numeric"
                  }).format(event.startAt)}
                  <small>
                    {new Intl.DateTimeFormat(intlLocale, {
                      hour: "2-digit",
                      minute: "2-digit"
                    }).format(event.startAt)}
                  </small>
                </span>
                <div className="upcoming-summary">
                  <strong>
                    <Link href={`/events/${event.id}`} className="event-link">
                      {event.title}
                    </Link>
                  </strong>
                  <p className="upcoming-source">
                    {event.agent?.name ?? ownerLabel} · {event.timezone}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="empty-state">{copy.dashboard.noUpcoming}</p>
        )}
      </article>
    </aside>
  );
}

function MiniCalendar({
  days,
  weekDays,
  todayKey,
  intlLocale
}: {
  days: SidebarCalendarDay[];
  weekDays: string[];
  todayKey: string;
  intlLocale: string;
}) {
  return (
    <div className="mini-calendar" aria-label="Mini month calendar">
      <div className="mini-calendar-weekdays">
        {weekDays.map((label, index) => (
          <span key={`${label}-${index}`}>{label}</span>
        ))}
      </div>
      <div className="mini-calendar-grid">
        {days.map((day) => {
          const date = day.date;
          const isToday = day.key === todayKey;

          return (
            <span
              key={day.key}
              className={[
                "mini-calendar-day",
                day.inCurrentMonth ? "" : "is-muted",
                isToday ? "is-today" : ""
              ]
                .filter(Boolean)
                .join(" ")}
              title={new Intl.DateTimeFormat(intlLocale, {
                month: "short",
                day: "numeric",
                year: "numeric"
              }).format(date)}
            >
              {date.getDate()}
            </span>
          );
        })}
      </div>
    </div>
  );
}
