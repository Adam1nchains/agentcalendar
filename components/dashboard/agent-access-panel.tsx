import { AgentQuickstartCard } from "@/components/dashboard/agent-quickstart-card";
import { CreateApiKeyForm } from "@/components/dashboard/create-api-key-form";
import { RevokeKeyButton } from "@/components/dashboard/revoke-key-button";
import { ToggleAgentButton } from "@/components/dashboard/toggle-agent-button";
import {
  type Locale,
  getDictionary,
  getIntlLocale,
  translateStatus
} from "@/lib/i18n";

export type AgentAccessPanelAgent = {
  id: string;
  name: string;
  slug: string;
  status: "active" | "disabled";
  lastSeenAt: Date | null;
  apiKeys: {
    id: string;
    name: string;
    keyPrefix: string;
    createdAt: Date;
    lastUsedAt: Date | null;
  }[];
  _count: {
    apiKeys: number;
    events: number;
  };
};

type AgentAccessPanelProps = {
  locale: Locale;
  timezone: string;
  agents: AgentAccessPanelAgent[];
  mostRecentAgentActivity: Date | null;
  enabledAgentId?: string;
};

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
            <section key={agent.id} className="agent-card rail-agent-card">
              <div className="agent-surface">
                <div className="agent-card-header">
                  <div className="agent-identity">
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
                    <p className="agent-slug">{agent.slug}</p>
                  </div>
                  <div className="agent-controls">
                    <ToggleAgentButton locale={locale} agentId={agent.id} status={agent.status} />
                  </div>
                </div>

                <div className="agent-metric-grid">
                  <div className="agent-metric">
                    <span>{locale === "zh" ? "日程" : "Events"}</span>
                    <strong>{agent._count.events}</strong>
                  </div>
                  <div className="agent-metric">
                    <span>API keys</span>
                    <strong>{agent._count.apiKeys}</strong>
                  </div>
                  <div className="agent-metric agent-metric-wide">
                    <span>{copy.dashboard.lastSeen}</span>
                    <strong>
                      {formatActivityTimestamp(agent.lastSeenAt, intlLocale) ??
                        copy.dashboard.neverSeen}
                    </strong>
                  </div>
                </div>

                {enabledAgentId === agent.id ? (
                  <p className="notice success inline-notice">{copy.dashboard.reenabled}</p>
                ) : null}

                <div className="agent-section">
                  <div className="agent-section-heading">
                    <strong>API keys</strong>
                    <span>
                      {locale === "zh"
                        ? "控制 agent 的日历写入权限"
                        : "Controls agent calendar write access"}
                    </span>
                  </div>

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
                </div>

                {agent.status === "active" ? (
                  <div className="agent-section agent-section-muted">
                    <CreateApiKeyForm
                      locale={locale}
                      agentId={agent.id}
                      agentName={agent.name}
                      defaultTimezone={timezone}
                      initialName={
                        agent.apiKeys.length === 0
                          ? copy.dashboard.recoveryIntegrationKey
                          : copy.dashboard.primaryIntegrationKey
                      }
                    />
                  </div>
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
  );
}
