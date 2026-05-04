"use client";

import { DeleteAgentButton } from "@/components/dashboard/delete-agent-button";
import { EditableAgentName } from "@/components/dashboard/editable-agent-name";
import {
  formatActivityTimestamp,
  type AgentManagementAgent
} from "@/components/dashboard/agent-management-model";
import { type Locale, getDictionary, translateStatus } from "@/lib/i18n";

type AgentManagementCardProps = {
  locale: Locale;
  agent: AgentManagementAgent;
  intlLocale: string;
  isCalendarVisible?: boolean;
  onCalendarVisibilityChange?: () => void;
};

export function AgentManagementCard({
  locale,
  agent,
  intlLocale,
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

        <details className="agent-advanced-details">
          <summary>
            <span>{locale === "zh" ? "详情" : "Details"}</span>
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
        </details>
      </div>
    </section>
  );
}
