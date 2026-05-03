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
  selectedAgentIds: string[];
  intlLocale: string;
  enabledAgentId?: string;
};

export function AgentFilterPanel({
  locale,
  agents,
  selectedAgentIds,
  intlLocale,
  enabledAgentId
}: AgentFilterPanelProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const copy = getDictionary(locale);
  const selectedSet = useMemo(() => new Set(selectedAgentIds), [selectedAgentIds]);
  const allAgentIds = useMemo(() => agents.map((agent) => agent.id), [agents]);
  const visibleSelectedSet = useMemo(
    () => (selectedAgentIds.length ? selectedSet : new Set(allAgentIds)),
    [allAgentIds, selectedAgentIds.length, selectedSet]
  );

  function updateFilter(nextSelectedIds: string[]) {
    const params = new URLSearchParams(searchParams.toString());

    if (nextSelectedIds.length && nextSelectedIds.length < agents.length) {
      params.set("filterAgents", nextSelectedIds.join(","));
    } else {
      params.delete("filterAgents");
    }

    router.push((params.toString() ? `${pathname}?${params.toString()}` : pathname) as Route);
  }

  function handleToggle(agentId: string) {
    if (!selectedAgentIds.length) {
      updateFilter([agentId]);
      return;
    }

    if (selectedAgentIds.length === 1 && selectedAgentIds[0] === agentId) {
      updateFilter(allAgentIds);
      return;
    }

    const current = selectedAgentIds.length ? selectedAgentIds : allAgentIds;
    const next = current.includes(agentId)
      ? current.filter((id) => id !== agentId)
      : [...current, agentId];

    updateFilter(next);
  }

  return (
    <div className="filter-panel agent-calendar-list">
      <div className="filter-panel-summary">
        <span>{copy.dashboard.agentCalendars}</span>
        <span className="session-chip">
          {selectedAgentIds.length ? selectedAgentIds.length : copy.dashboard.allAgents}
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
              isReenabled={enabledAgentId === agent.id}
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
