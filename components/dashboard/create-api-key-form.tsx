"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";

type CreateApiKeyFormProps = {
  agentId: string;
  agentName: string;
  initialName?: string;
};

type CreatedKey = {
  name: string;
  value: string;
  keyPrefix: string;
};

export function CreateApiKeyForm({
  agentId,
  agentName,
  initialName = "Primary integration key"
}: CreateApiKeyFormProps) {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [createdKey, setCreatedKey] = useState<CreatedKey | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setCreatedKey(null);
    setIsSubmitting(true);

    const form = event.currentTarget;
    const formData = new FormData(form);
    const name = String(formData.get("name") ?? "");

    const response = await fetch(`/api/agents/${agentId}/keys`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ name })
    });

    const payload = (await response.json().catch(() => null)) as
      | {
          error?: string;
          apiKey?: CreatedKey;
        }
      | null;

    setIsSubmitting(false);

    if (!response.ok || !payload?.apiKey) {
      setError(payload?.error ?? "Unable to issue API key.");
      return;
    }

    form.reset();
    setCreatedKey(payload.apiKey);
    router.refresh();
  }

  return (
    <form className="stack-form compact" onSubmit={handleSubmit}>
      <label>
        New key for {agentName}
        <input
          type="text"
          name="name"
          defaultValue={initialName}
          placeholder="Primary integration key"
          minLength={2}
          maxLength={50}
          required
        />
      </label>
      {error ? <p className="notice error">{error}</p> : null}
      {createdKey ? (
        <div className="key-reveal">
          <strong>Copy this key now.</strong>
          <code>{createdKey.value}</code>
          <p>
            Prefix stored in database: <strong>{createdKey.keyPrefix}</strong>
          </p>
          <p>
            Next step: update the agent runtime with this new key, then revoke
            any older keys still in circulation.
          </p>
        </div>
      ) : null}
      <button type="submit" className="button secondary" disabled={isSubmitting}>
        {isSubmitting ? "Issuing..." : "Issue API key"}
      </button>
    </form>
  );
}
