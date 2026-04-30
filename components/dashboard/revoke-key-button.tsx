"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { type Locale, getDictionary } from "@/lib/i18n";

type RevokeKeyButtonProps = {
  locale: Locale;
  agentId: string;
  keyId: string;
};

export function RevokeKeyButton({ locale, agentId, keyId }: RevokeKeyButtonProps) {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const copy = getDictionary(locale);

  async function handleClick() {
    setIsSubmitting(true);

    const response = await fetch(`/api/agents/${agentId}/keys/${keyId}/revoke`, {
      method: "POST"
    });

    setIsSubmitting(false);

    if (!response.ok) {
      return;
    }

    router.refresh();
  }

  return (
    <button
      type="button"
      className="button ghost button-compact agent-action-button"
      onClick={handleClick}
      disabled={isSubmitting}
    >
      {isSubmitting ? copy.dashboard.revoking : copy.dashboard.revoke}
    </button>
  );
}
