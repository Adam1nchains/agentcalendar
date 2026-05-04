"use client";

import { DeleteAgentButton } from "@/components/dashboard/delete-agent-button";
import { EditableAgentName } from "@/components/dashboard/editable-agent-name";
import { RevokeKeyButton } from "@/components/dashboard/revoke-key-button";
import { ToggleAgentButton } from "@/components/dashboard/toggle-agent-button";
import {
  formatActivityTimestamp,
  type AgentManagementAgent
} from "@/components/dashboard/agent-management-model";
import { type Locale, getDictionary, translateStatus } from "@/lib/i18n";

type AgentManagementCardProps = {
  locale: Locale;
  agent: AgentManagementAgent;
  intlLocale: string;
  isReenabled: boolean;
  isCalendarVisible?: boolean;
  onCalendarVisibilityChange?: () => void;
};

export function AgentManagementCard({
  locale,
  agent,
  intlLocale,
  isReenabled,
  isCalendarVisible,
  onCalendarVisibilityChange
}: AgentManagementCardProps) {
  const copy = getDictionary(locale);
  const statusLabel = translateStatus(locale, agent.status);

  return (
    <section className="agent-card rail-agent-card">
      <div className="agent-surface">
        <div className="agent-card-header">
          {onCalendarVisibilityChange ? (
            <label className="agent-calendar-toggle">
              <input
                type="checkbox"
                checked={Boolean(isCalendarVisible)}
                onChange={onCalendarVisibilityChange}
              />
              <span className="sr-only">
                {locale === "zh" ? `显示 ${agent.name} 的日程` : `Show ${agent.name} calendar`}
              </span>
            </label>
          ) : null}
          <div className="agent-identity">
            <div className="agent-name-status-row">
              <EditableAgentName locale={locale} agentId={agent.id} name={agent.name} />
              <p className={`agent-status-line status-${agent.status}`}>
                <span aria-hidden="true" />
                {statusLabel}
              </p>
            </div>
          </div>
          <div className="agent-controls">
            <DeleteAgentButton locale={locale} agentId={agent.id} agentName={agent.name} />
          </div>
        </div>

        {isReenabled ? (
          <p className="notice success inline-notice">{copy.dashboard.reenabled}</p>
        ) : null}

        <details className="agent-advanced-details">
          <summary>
            <span>{locale === "zh" ? "高级访问设置" : "Advanced access"}</span>
            <span aria-hidden="true">▾</span>
          </summary>
          <div className="agent-advanced-meta">
            <span>
              {locale === "zh" ? "日程" : "Events"} <strong>{agent._count.events}</strong>
            </span>
            <span>
              API keys <strong>{agent._count.apiKeys}</strong>
            </span>
            <span>
              {copy.dashboard.lastSeen}{" "}
              <strong>
                {formatActivityTimestamp(agent.lastSeenAt, intlLocale) ?? copy.dashboard.neverSeen}
              </strong>
            </span>
          </div>
          <div className="agent-section">
            <div className="agent-section-heading">
              <strong>{locale === "zh" ? "写入权限" : "Write access"}</strong>
              <span>
                {locale === "zh"
                  ? "低频操作：临时禁用 agent 或撤销旧 key。"
                  : "Low-frequency controls: pause an agent or revoke old keys."}
              </span>
            </div>
            <ToggleAgentButton locale={locale} agentId={agent.id} status={agent.status} />
          </div>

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
        </details>
        {agent.status !== "active" ? (
          <p className="empty-state section-gap-tight">{copy.dashboard.disabledAgentNote}</p>
        ) : null}
      </div>
    </section>
  );
}
