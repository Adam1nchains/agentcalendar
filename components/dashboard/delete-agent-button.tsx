"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { type Locale, getDictionary } from "@/lib/i18n";

type DeleteAgentButtonProps = {
  locale: Locale;
  agentId: string;
  agentName: string;
};

export function DeleteAgentButton({ locale, agentId, agentName }: DeleteAgentButtonProps) {
  const router = useRouter();
  const copy = getDictionary(locale);
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleDelete() {
    const confirmed = window.confirm(copy.dashboard.confirmDeleteAgent(agentName));

    if (!confirmed) return;

    setIsDeleting(true);
    setError(null);

    const response = await fetch(`/api/agents/${agentId}`, {
      method: "DELETE"
    });

    const payload = (await response.json().catch(() => null)) as
      | { error?: string }
      | null;

    setIsDeleting(false);

    if (!response.ok) {
      setError(payload?.error ?? copy.dashboard.deleteAgentError);
      return;
    }

    router.refresh();
  }

  return (
    <div className="danger-action-stack">
      <button
        type="button"
        className="button ghost button-compact agent-action-button"
        disabled={isDeleting}
        onClick={handleDelete}
      >
        {isDeleting ? copy.dashboard.deletingAgent : copy.dashboard.deleteAgent}
      </button>
      {error ? <p className="notice error inline-notice">{error}</p> : null}
    </div>
  );
}
