"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { buildAgentSetupPrompt } from "@/lib/agent-quickstart-shared";
import { type Locale, getDictionary } from "@/lib/i18n";

type CreateApiKeyFormProps = {
  locale: Locale;
  agentId: string;
  agentName: string;
  defaultTimezone: string;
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
  defaultTimezone,
  initialName = "Primary integration key"
}: CreateApiKeyFormProps) {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [createdKey, setCreatedKey] = useState<CreatedKey | null>(null);
  const [copyState, setCopyState] = useState<"idle" | "key" | "prompt">("idle");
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
    setCopyState("idle");
    router.refresh();
  }

  async function copyText(value: string, nextState: "key" | "prompt") {
    try {
      await navigator.clipboard.writeText(value);
      setCopyState(nextState);
      window.setTimeout(() => setCopyState("idle"), 1800);
    } catch {
      setError(locale === "zh" ? "复制失败，请手动复制。" : "Copy failed. Please copy it manually.");
    }
  }

  async function handleCopyKey() {
    if (!createdKey) return;
    await copyText(createdKey.value, "key");
  }

  async function handleCopySetupPrompt() {
    if (!createdKey) return;

    await copyText(
      buildAgentSetupPrompt({
        agentName,
        apiKey: createdKey.value,
        timezone: defaultTimezone
      }),
      "prompt"
    );
  }

  return (
    <form className="stack-form compact api-key-form" onSubmit={handleSubmit}>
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
          <div className="key-reveal-row">
            <code>{createdKey.value}</code>
            <button type="button" className="button secondary button-compact" onClick={handleCopyKey}>
              {copyState === "key" ? copy.dashboard.copied : copy.dashboard.copyAction}
            </button>
          </div>
          <button type="button" className="button primary button-block" onClick={handleCopySetupPrompt}>
            {copyState === "prompt" ? copy.dashboard.copied : copy.dashboard.copyKeySetupPrompt}
          </button>
          <p>{copy.dashboard.prefixStored(createdKey.keyPrefix)}</p>
          <p>{copy.dashboard.keyNextStep}</p>
        </div>
      ) : null}
      <button type="submit" className="button primary button-block" disabled={isSubmitting}>
        {isSubmitting ? copy.dashboard.issuing : copy.dashboard.issueApiKey}
      </button>
    </form>
  );
}
