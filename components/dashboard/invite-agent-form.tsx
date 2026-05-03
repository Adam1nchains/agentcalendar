"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useMemo, useState } from "react";
import {
  AGENT_QUICKSTART_URL,
  buildAgentSetupPrompt
} from "@/lib/agent-quickstart-shared";
import { type Locale, getDictionary } from "@/lib/i18n";

type InviteAgentFormProps = {
  locale: Locale;
  defaultTimezone: string;
};

type InvitePackage = {
  agent: {
    id: string;
    name: string;
    slug: string;
  };
  apiKey: {
    name: string;
    value: string;
    keyPrefix: string;
  };
};

export function InviteAgentForm({ locale, defaultTimezone }: InviteAgentFormProps) {
  const router = useRouter();
  const copy = getDictionary(locale);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [invitePackage, setInvitePackage] = useState<InvitePackage | null>(null);
  const [copyState, setCopyState] = useState<"idle" | "key" | "prompt" | "url">("idle");

  const setupPrompt = useMemo(() => {
    if (!invitePackage) return "";

    return buildAgentSetupPrompt({
      agentName: invitePackage.agent.name,
      apiKey: invitePackage.apiKey.value,
      timezone: defaultTimezone
    });
  }, [defaultTimezone, invitePackage]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setInvitePackage(null);
    setIsSubmitting(true);

    const form = event.currentTarget;
    const formData = new FormData(form);
    const name = String(formData.get("name") ?? "");
    const keyName = String(formData.get("keyName") ?? "");

    const response = await fetch("/api/agents/invite", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ name, keyName })
    });

    const payload = (await response.json().catch(() => null)) as
      | {
          error?: string;
          agent?: InvitePackage["agent"];
          apiKey?: InvitePackage["apiKey"];
        }
      | null;

    setIsSubmitting(false);

    if (!response.ok || !payload?.agent || !payload.apiKey) {
      setError(payload?.error ?? copy.dashboard.inviteAgentError);
      return;
    }

    form.reset();
    setCopyState("idle");
    setInvitePackage({
      agent: payload.agent,
      apiKey: payload.apiKey
    });
    router.refresh();
  }

  async function copyText(value: string, nextState: "key" | "prompt" | "url") {
    try {
      await navigator.clipboard.writeText(value);
      setCopyState(nextState);
      window.setTimeout(() => setCopyState("idle"), 1800);
    } catch {
      setError(locale === "zh" ? "复制失败，请手动复制。" : "Copy failed. Please copy it manually.");
    }
  }

  return (
    <form className="stack-form compact invite-agent-form" onSubmit={handleSubmit}>
      <div className="agent-section-heading">
        <strong>{copy.dashboard.inviteAgentTitle}</strong>
        <span>{copy.dashboard.inviteAgentBody}</span>
      </div>
      <label>
        {copy.dashboard.agentName}
        <input
          type="text"
          name="name"
          placeholder="openclaw"
          minLength={2}
          maxLength={50}
          required
        />
      </label>
      <label>
        {copy.dashboard.apiKeyName}
        <input
          type="text"
          name="keyName"
          defaultValue={copy.dashboard.primaryIntegrationKey}
          minLength={2}
          maxLength={50}
          required
        />
      </label>
      {error ? <p className="notice error">{error}</p> : null}
      {invitePackage ? (
        <div className="key-reveal invite-package">
          <strong>{copy.dashboard.invitePackageReady(invitePackage.agent.name)}</strong>
          <p>{copy.dashboard.invitePackageBody}</p>
          <div className="key-reveal-row">
            <code>{invitePackage.apiKey.value}</code>
            <button
              type="button"
              className="button secondary button-compact"
              onClick={() => copyText(invitePackage.apiKey.value, "key")}
            >
              {copyState === "key" ? copy.dashboard.copied : copy.dashboard.copyAction}
            </button>
          </div>
          <div className="invite-package-actions">
            <button
              type="button"
              className="button primary button-compact"
              onClick={() => copyText(setupPrompt, "prompt")}
            >
              {copyState === "prompt" ? copy.dashboard.copied : copy.dashboard.copyAgentInvitePrompt}
            </button>
            <button
              type="button"
              className="button secondary button-compact"
              onClick={() => copyText(AGENT_QUICKSTART_URL, "url")}
            >
              {copyState === "url" ? copy.dashboard.copied : copy.dashboard.copyQuickstartUrl}
            </button>
          </div>
          <p>{copy.dashboard.prefixStored(invitePackage.apiKey.keyPrefix)}</p>
        </div>
      ) : null}
      <button type="submit" className="button primary button-block" disabled={isSubmitting}>
        {isSubmitting ? copy.dashboard.invitingAgent : copy.dashboard.inviteAgent}
      </button>
    </form>
  );
}
