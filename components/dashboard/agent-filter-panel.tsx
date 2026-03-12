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

  function updateFilter(nextSelectedIds: string[]) {
    const params = new URLSearchParams(searchParams.toString());

    if (nextSelectedIds.length) {
      params.set("filterAgents", nextSelectedIds.join(","));
    } else {
      params.delete("filterAgents");
    }

    router.push((params.toString() ? `${pathname}?${params.toString()}` : pathname) as Route);
  }

  function handleToggle(agentId: string) {
    const next = selectedSet.has(agentId)
      ? selectedAgentIds.filter((id) => id !== agentId)
      : [...selectedAgentIds, agentId];

    updateFilter(next);
  }

  return (
    <details className="filter-panel" open={selectedAgentIds.length > 0}>
      <summary className="filter-panel-summary">
        <span>{copy.dashboard.agentFilter}</span>
        <span className="session-chip">
          {selectedAgentIds.length ? selectedAgentIds.length : copy.dashboard.allAgents}
        </span>
      </summary>
      <div className="filter-panel-body">
        <div className="filter-panel-actions">
          <button
            type="button"
            className="button secondary button-compact"
            onClick={() => updateFilter(agents.map((agent) => agent.id))}
          >
            {locale === "zh" ? "全选" : "Select all"}
          </button>
          <button
            type="button"
            className="button secondary button-compact"
            onClick={() => updateFilter([])}
          >
            {locale === "zh" ? "清空" : "Clear"}
          </button>
        </div>
        <div className="filter-option-list">
          {agents.map((agent) => (
            <label key={agent.id} className="filter-option">
              <input
                type="checkbox"
                checked={selectedSet.has(agent.id)}
                onChange={() => handleToggle(agent.id)}
              />
              <span>{agent.name}</span>
            </label>
          ))}
        </div>
      </div>
    </details>
  );
}
