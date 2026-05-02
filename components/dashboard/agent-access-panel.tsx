import { AgentAccessCard } from "@/components/dashboard/agent-access-card";
import { AgentQuickstartCard } from "@/components/dashboard/agent-quickstart-card";
import { type AgentAccessPanelAgent } from "@/components/dashboard/agent-access-types";
import { formatActivityTimestamp } from "@/components/dashboard/agent-access-utils";
import { type Locale, getDictionary, getIntlLocale } from "@/lib/i18n";

type AgentAccessPanelProps = {
  locale: Locale;
  timezone: string;
  agents: AgentAccessPanelAgent[];
  mostRecentAgentActivity: Date | null;
  enabledAgentId?: string;
};

export function AgentAccessPanel({
  locale,
  timezone,
  agents,
  mostRecentAgentActivity,
  enabledAgentId
}: AgentAccessPanelProps) {
  const copy = getDictionary(locale);
  const intlLocale = getIntlLocale(locale);

  return (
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
      <AgentQuickstartCard locale={locale} defaultTimezone={timezone} />
      {agents.length ? (
        <div className="agent-stack rail-agent-stack">
          {agents.map((agent) => (
            <AgentAccessCard
              key={agent.id}
              locale={locale}
              timezone={timezone}
              agent={agent}
              intlLocale={intlLocale}
              isReenabled={enabledAgentId === agent.id}
            />
          ))}
        </div>
      ) : (
        <p className="empty-state">{copy.dashboard.noAgents}</p>
      )}
    </article>
  );
}
