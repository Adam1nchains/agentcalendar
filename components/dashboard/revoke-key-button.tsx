"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

type RevokeKeyButtonProps = {
  agentId: string;
  keyId: string;
};

export function RevokeKeyButton({ agentId, keyId }: RevokeKeyButtonProps) {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);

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
      className="button ghost"
      onClick={handleClick}
      disabled={isSubmitting}
    >
      {isSubmitting ? "Revoking..." : "Revoke"}
    </button>
  );
}
