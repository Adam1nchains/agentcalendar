"use client";

import { useState } from "react";
import {
  AGENT_QUICKSTART_URL,
  buildAgentSetupPrompt
} from "@/lib/agent-quickstart-shared";
import { type Locale, getDictionary } from "@/lib/i18n";

type AgentQuickstartCardProps = {
  locale: Locale;
  defaultTimezone: string;
};

export function AgentQuickstartCard({
  locale,
  defaultTimezone
}: AgentQuickstartCardProps) {
  const copy = getDictionary(locale);
  const [copyState, setCopyState] = useState<"idle" | "url" | "prompt">("idle");

  async function copyText(value: string, nextState: "url" | "prompt") {
    await navigator.clipboard.writeText(value);
    setCopyState(nextState);
    window.setTimeout(() => setCopyState("idle"), 1800);
  }

  const setupPrompt = buildAgentSetupPrompt({
    agentName: "YOUR_AGENT_NAME",
    timezone: defaultTimezone
  });

  return (
    <div className="quickstart-card">
      <div>
        <p className="eyebrow subtle">{copy.dashboard.agentQuickstartEyebrow}</p>
        <strong>{copy.dashboard.agentQuickstartTitle}</strong>
        <p>{copy.dashboard.agentQuickstartBody}</p>
        <code>{AGENT_QUICKSTART_URL}</code>
      </div>
      <div className="quickstart-actions">
        <button
          type="button"
          className="button secondary button-compact"
          onClick={() => copyText(AGENT_QUICKSTART_URL, "url")}
        >
          {copyState === "url" ? copy.dashboard.copied : copy.dashboard.copyQuickstartUrl}
        </button>
        <button
          type="button"
          className="button primary button-compact"
          onClick={() => copyText(setupPrompt, "prompt")}
        >
          {copyState === "prompt" ? copy.dashboard.copied : copy.dashboard.copySetupPrompt}
        </button>
      </div>
    </div>
  );
}
