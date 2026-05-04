"use client";

import { useMemo } from "react";
import type { Route } from "next";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { AgentManagementCard } from "@/components/dashboard/agent-management-card";
import { type AgentManagementAgent } from "@/components/dashboard/agent-management-model";
import { EMPTY_AGENT_FILTER_VALUE } from "@/lib/dashboard-filter";
import { type Locale, getDictionary } from "@/lib/i18n";

type AgentFilterPanelProps = {
  locale: Locale;
  agents: AgentManagementAgent[];
  isAgentFilterActive: boolean;
  selectedAgentIds: string[];
  intlLocale: string;
};

export function AgentFilterPanel({
  locale,
  agents,
  isAgentFilterActive,
  selectedAgentIds,
  intlLocale
}: AgentFilterPanelProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const copy = getDictionary(locale);
  const selectedSet = useMemo(() => new Set(selectedAgentIds), [selectedAgentIds]);
  const allAgentIds = useMemo(() => agents.map((agent) => agent.id), [agents]);
  const visibleSelectedSet = useMemo(
    () => (isAgentFilterActive ? selectedSet : new Set(allAgentIds)),
    [allAgentIds, isAgentFilterActive, selectedSet]
  );

  function updateFilter(nextSelectedIds: string[]) {
    const params = new URLSearchParams(searchParams.toString());

    if (nextSelectedIds.length === agents.length) {
      params.delete("filterAgents");
    } else if (!nextSelectedIds.length) {
      params.set("filterAgents", EMPTY_AGENT_FILTER_VALUE);
    } else {
      params.set("filterAgents", nextSelectedIds.join(","));
    }

    router.push((params.toString() ? `${pathname}?${params.toString()}` : pathname) as Route);
  }

  function handleToggle(agentId: string) {
    const current = isAgentFilterActive ? selectedAgentIds : allAgentIds;

    const next = current.includes(agentId)
      ? current.filter((id) => id !== agentId)
      : [...current, agentId];

    updateFilter(next);
  }

  return (
    <div className="filter-panel agent-calendar-list">
      <div className="filter-panel-summary">
        <h2>{copy.dashboard.agentCalendars}</h2>
        <span className="session-chip">
          {isAgentFilterActive ? selectedAgentIds.length : copy.dashboard.allAgents}
        </span>
      </div>
      <div className="filter-panel-actions">
        <button
          type="button"
          className="text-button"
          onClick={() => updateFilter(allAgentIds)}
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
