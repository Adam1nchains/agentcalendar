import { CreateApiKeyForm } from "@/components/dashboard/create-api-key-form";
import { RevokeKeyButton } from "@/components/dashboard/revoke-key-button";
import { ToggleAgentButton } from "@/components/dashboard/toggle-agent-button";
import { formatActivityTimestamp } from "@/components/dashboard/agent-access-utils";
import { type AgentAccessPanelAgent } from "@/components/dashboard/agent-access-types";
import { type Locale, getDictionary, translateStatus } from "@/lib/i18n";

type AgentAccessCardProps = {
  locale: Locale;
  timezone: string;
  agent: AgentAccessPanelAgent;
  intlLocale: string;
  isReenabled: boolean;
};

export function AgentAccessCard({
  locale,
  timezone,
  agent,
  intlLocale,
  isReenabled
}: AgentAccessCardProps) {
  const copy = getDictionary(locale);

  return (
    <section className="agent-card rail-agent-card">
      <div className="agent-surface">
        <div className="agent-card-header">
          <div className="agent-identity">
            <div className="agent-name-row">
              <strong>{agent.name}</strong>
              <span className={agent.status === "active" ? "badge" : "badge warning"}>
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
              {formatActivityTimestamp(agent.lastSeenAt, intlLocale) ?? copy.dashboard.neverSeen}
            </strong>
          </div>
        </div>

        {isReenabled ? (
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
  );
}
