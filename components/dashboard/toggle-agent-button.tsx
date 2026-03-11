"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

type ToggleAgentButtonProps = {
  agentId: string;
  status: "active" | "disabled";
};

export function ToggleAgentButton({
  agentId,
  status
}: ToggleAgentButtonProps) {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const nextStatus = status === "active" ? "disabled" : "active";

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
      className="button secondary"
      onClick={handleClick}
      disabled={isSubmitting}
    >
      {isSubmitting
        ? "Saving..."
        : status === "active"
          ? "Disable agent"
          : "Enable agent"}
    </button>
  );
}
