"use client";

import { useMemo } from "react";
import type { Route } from "next";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { type Locale, getDictionary } from "@/lib/i18n";

type AgentFilterPanelProps = {
  locale: Locale;
  agents: Array<{
    id: string;
    name: string;
  }>;
  selectedAgentIds: string[];
};

export function AgentFilterPanel({
  locale,
  agents,
  selectedAgentIds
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
          {copy.dashboard.allAgents}
        </button>
      </div>
      <div className="filter-option-list">
        {agents.map((agent) => (
          <label key={agent.id} className="filter-option">
            <input
              type="checkbox"
              checked={visibleSelectedSet.has(agent.id)}
              onChange={() => handleToggle(agent.id)}
            />
            <span>{agent.name}</span>
          </label>
        ))}
      </div>
    </div>
  );
}
