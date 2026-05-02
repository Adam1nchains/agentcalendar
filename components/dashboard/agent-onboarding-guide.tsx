"use client";

import { useState } from "react";
import { buildAgentSetupPrompt } from "@/lib/agent-quickstart-shared";
import { type Locale, getDictionary } from "@/lib/i18n";

type AgentOnboardingGuideProps = {
  locale: Locale;
  hasAgents: boolean;
  hasActiveApiKey: boolean;
  hasAgentEvents: boolean;
  firstAgentName?: string;
  defaultTimezone: string;
  placement?: "main" | "rail";
};

export function AgentOnboardingGuide({
  locale,
  hasAgents,
  hasActiveApiKey,
  hasAgentEvents,
  firstAgentName,
  defaultTimezone,
  placement = "main"
}: AgentOnboardingGuideProps) {
  const copy = getDictionary(locale);
  const [copied, setCopied] = useState(false);
  const steps = [
    {
      label: copy.dashboard.onboardingStepCreateAgent,
      complete: hasAgents
    },
    {
      label: copy.dashboard.onboardingStepCreateKey,
      complete: hasActiveApiKey
    },
    {
      label: copy.dashboard.onboardingStepGivePrompt,
      complete: hasActiveApiKey
    },
    {
      label: copy.dashboard.onboardingStepVerifyCalendar,
      complete: hasAgentEvents
    }
  ];
  const completedCount = steps.filter((step) => step.complete).length;
  const isComplete = completedCount === steps.length;
  const panelClassName = [
    placement === "main" ? "panel" : "onboarding-panel-rail",
    "onboarding-panel",
    isComplete ? "is-complete" : ""
  ].filter(Boolean).join(" ");
  const prompt = buildAgentSetupPrompt({
    agentName: firstAgentName ?? "YOUR_AGENT_NAME",
    timezone: defaultTimezone
  });

  async function handleCopyPrompt() {
    await navigator.clipboard.writeText(prompt);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  }

  return (
    <article className={panelClassName}>
      <div className="onboarding-summary">
        <div className="onboarding-copy">
          <p className="eyebrow subtle">{copy.dashboard.onboardingEyebrow}</p>
          <h2>{isComplete ? copy.dashboard.onboardingCompleteTitle : copy.dashboard.onboardingTitle}</h2>
          <p>
            {isComplete
              ? copy.dashboard.onboardingCompleteBody
              : copy.dashboard.onboardingBody}
          </p>
        </div>
        <div className="onboarding-actions">
          <span className="session-chip">
            {copy.dashboard.onboardingProgress(completedCount, steps.length)}
          </span>
          <button
            type="button"
            className="button primary button-compact"
            onClick={handleCopyPrompt}
          >
            {copied ? copy.dashboard.copied : copy.dashboard.copySetupPrompt}
          </button>
        </div>
      </div>
      <details className="onboarding-details">
        <summary className="onboarding-details-summary">
          <span>{copy.dashboard.onboardingChecklist}</span>
          <span className="collapse-plus" aria-hidden="true">+</span>
        </summary>
        <ol className="onboarding-steps">
          {steps.map((step, index) => (
            <li key={step.label} className={step.complete ? "is-complete" : ""}>
              <span>{step.complete ? "\u2713" : index + 1}</span>
              <p>{step.label}</p>
            </li>
          ))}
        </ol>
      </details>
    </article>
  );
}
