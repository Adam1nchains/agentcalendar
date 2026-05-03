import Link from "next/link";
import { AgentAccessPanel } from "@/components/dashboard/agent-access-panel";
import { type AgentAccessPanelAgent } from "@/components/dashboard/agent-access-model";
import { AgentFilterPanel } from "@/components/dashboard/agent-filter-panel";
import { AgentOnboardingGuide } from "@/components/dashboard/agent-onboarding-guide";
import { InviteAgentForm } from "@/components/dashboard/invite-agent-form";
import { CreateOwnerEventForm } from "@/components/events/create-owner-event-form";
import { type Locale, getDictionary, getIntlLocale } from "@/lib/i18n";

type SidebarAgent = AgentAccessPanelAgent;

type SidebarEvent = {
  id: string;
  title: string;
  startAt: Date;
  timezone: string;
  agent: {
    name: string;
  } | null;
};

type DashboardSidebarProps = {
  locale: Locale;
  timezone: string;
  monthLabel: string;
  agents: SidebarAgent[];
  selectedAgentIds: string[];
  selectedAgents: {
    id: string;
    name: string;
  }[];
  scheduledThisMonthCount: number;
  closedEventCount: number;
  upcomingEvents: SidebarEvent[];
  mostRecentAgentActivity: Date | null;
  hasActiveApiKey: boolean;
  hasAgentEvents: boolean;
  firstAgentName?: string;
  enabledAgentId?: string;
};

export function DashboardSidebar({
  locale,
  timezone,
  monthLabel,
  agents,
  selectedAgentIds,
  selectedAgents,
  scheduledThisMonthCount,
  closedEventCount,
  upcomingEvents,
  mostRecentAgentActivity,
  hasActiveApiKey,
  hasAgentEvents,
  firstAgentName,
  enabledAgentId
}: DashboardSidebarProps) {
  const copy = getDictionary(locale);
  const intlLocale = getIntlLocale(locale);

  return (
    <aside className="dashboard-sidebar">
      <details className="sidebar-primary-action">
        <summary className="agent-invite-summary">
          <span className="agent-invite-plus" aria-hidden="true">+</span>
          <span>{copy.dashboard.inviteAgentTitle}</span>
          <span className="agent-invite-caret" aria-hidden="true">▾</span>
        </summary>
        <div className="sidebar-primary-action-body">
          <InviteAgentForm locale={locale} defaultTimezone={timezone} />
        </div>
      </details>

      <article className="panel panel-rail panel-hero workspace-snapshot">
        <p className="eyebrow">{copy.dashboard.ownerControls}</p>
        <h2>{monthLabel}</h2>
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
        <AgentOnboardingGuide
          locale={locale}
          hasAgents={agents.length > 0}
          hasActiveApiKey={hasActiveApiKey}
          hasAgentEvents={hasAgentEvents}
          firstAgentName={firstAgentName}
          defaultTimezone={timezone}
          placement="rail"
        />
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
              defaultTimezone={timezone}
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

      <AgentAccessPanel
        locale={locale}
        timezone={timezone}
        agents={agents}
        mostRecentAgentActivity={mostRecentAgentActivity}
        enabledAgentId={enabledAgentId}
      />
    </aside>
  );
}
