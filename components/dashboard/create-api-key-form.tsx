"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { type Locale, getDictionary } from "@/lib/i18n";

type CreateApiKeyFormProps = {
  locale: Locale;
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
  locale,
  agentId,
  agentName,
  initialName = "Primary integration key"
}: CreateApiKeyFormProps) {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [createdKey, setCreatedKey] = useState<CreatedKey | null>(null);
  const copy = getDictionary(locale);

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
      setError(payload?.error ?? copy.dashboard.issueApiKeyError);
      return;
    }

    form.reset();
    setCreatedKey(payload.apiKey);
    router.refresh();
  }

  return (
    <form className="stack-form compact" onSubmit={handleSubmit}>
      <label>
        {copy.dashboard.newKeyFor(agentName)}
        <input
          type="text"
          name="name"
          defaultValue={initialName}
          placeholder={copy.dashboard.primaryIntegrationKey}
          minLength={2}
          maxLength={50}
          required
        />
      </label>
      {error ? <p className="notice error">{error}</p> : null}
      {createdKey ? (
        <div className="key-reveal">
          <strong>{copy.dashboard.copyNow}</strong>
          <code>{createdKey.value}</code>
          <p>{copy.dashboard.prefixStored(createdKey.keyPrefix)}</p>
          <p>{copy.dashboard.keyNextStep}</p>
        </div>
      ) : null}
      <button type="submit" className="button secondary" disabled={isSubmitting}>
        {isSubmitting ? copy.dashboard.issuing : copy.dashboard.issueApiKey}
      </button>
    </form>
  );
}
