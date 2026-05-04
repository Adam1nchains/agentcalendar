"use client";

import { useMemo } from "react";
import type { Route } from "next";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { AgentManagementCard } from "@/components/dashboard/agent-management-card";
import { type AgentManagementAgent } from "@/components/dashboard/agent-management-model";
import { type Locale, getDictionary } from "@/lib/i18n";

type AgentFilterPanelProps = {
  locale: Locale;
  agents: AgentManagementAgent[];
  hiddenAgentIds: string[];
  intlLocale: string;
};

export function AgentFilterPanel({
  locale,
  agents,
  hiddenAgentIds,
  intlLocale
}: AgentFilterPanelProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const copy = getDictionary(locale);
  const hiddenSet = useMemo(() => new Set(hiddenAgentIds), [hiddenAgentIds]);
  const visibleSelectedSet = useMemo(
    () => new Set(agents.filter((agent) => !hiddenSet.has(agent.id)).map((agent) => agent.id)),
    [agents, hiddenSet]
  );

  function updateFilter(nextHiddenIds: string[]) {
    const params = new URLSearchParams(searchParams.toString());
    params.delete("filterAgents");

    if (nextHiddenIds.length) {
      params.set("hiddenAgents", nextHiddenIds.join(","));
    } else {
      params.delete("hiddenAgents");
    }

    router.push((params.toString() ? `${pathname}?${params.toString()}` : pathname) as Route);
  }

  function handleToggle(agentId: string) {
    const next = hiddenSet.has(agentId)
      ? hiddenAgentIds.filter((id) => id !== agentId)
      : [...hiddenAgentIds, agentId];

    updateFilter(next);
  }

  return (
    <div className="filter-panel agent-calendar-list">
      <div className="filter-panel-summary">
        <h2>{copy.dashboard.agentCalendars}</h2>
        <span className="session-chip">
          {hiddenAgentIds.length ? visibleSelectedSet.size : copy.dashboard.allAgents}
        </span>
      </div>
      <div className="filter-panel-actions">
        <button
          type="button"
          className="text-button"
          onClick={() => updateFilter([])}
        >
          {locale === "zh" ? "显示全部" : "Show all"}
        </button>
      </div>
      {agents.length ? (
        <div className="agent-stack rail-agent-stack">
          {agents.map((agent) => (
            <AgentManagementCard
              key={agent.id}
              locale={locale}
              agent={agent}
              intlLocale={intlLocale}
              isCalendarVisible={visibleSelectedSet.has(agent.id)}
              onCalendarVisibilityChange={() => handleToggle(agent.id)}
            />
          ))}
        </div>
      ) : (
        <p className="empty-state">{copy.dashboard.noAgents}</p>
      )}
    </div>
  );
}
