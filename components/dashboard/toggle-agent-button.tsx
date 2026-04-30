"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { type Locale, getDictionary } from "@/lib/i18n";

type ToggleAgentButtonProps = {
  locale: Locale;
  agentId: string;
  status: "active" | "disabled";
};

export function ToggleAgentButton({
  locale,
  agentId,
  status
}: ToggleAgentButtonProps) {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const nextStatus = status === "active" ? "disabled" : "active";
  const copy = getDictionary(locale);

  async function handleClick() {
    setIsSubmitting(true);

    const response = await fetch(`/api/agents/${agentId}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ status: nextStatus })
    });

    setIsSubmitting(false);

    if (!response.ok) {
      return;
    }

    if (nextStatus === "active") {
      router.push(`/dashboard?agent=${agentId}&status=enabled`);
      router.refresh();
      return;
    }

    router.refresh();
  }

  return (
    <button
      type="button"
      className="button secondary button-compact agent-action-button"
      onClick={handleClick}
      disabled={isSubmitting}
    >
      {isSubmitting
        ? copy.dashboard.saving
        : status === "active"
          ? copy.dashboard.disableAgent
          : copy.dashboard.enableAgent}
    </button>
  );
}
