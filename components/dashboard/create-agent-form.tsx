"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { type Locale, getDictionary } from "@/lib/i18n";

type CreateAgentFormProps = {
  locale: Locale;
};

export function CreateAgentForm({ locale }: CreateAgentFormProps) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const copy = getDictionary(locale);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setIsSubmitting(true);

    const form = event.currentTarget;
    const formData = new FormData(form);
    const name = String(formData.get("name") ?? "");

    const response = await fetch("/api/agents", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ name })
    });

    const payload = (await response.json().catch(() => null)) as
      | { error?: string }
      | null;

    setIsSubmitting(false);

    if (!response.ok) {
      setError(payload?.error ?? copy.dashboard.createAgentError);
      return;
    }

    form.reset();
    router.refresh();
  }

  return (
    <form className="stack-form" onSubmit={handleSubmit}>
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
      {error ? <p className="notice error">{error}</p> : null}
      <button type="submit" className="button primary" disabled={isSubmitting}>
        {isSubmitting ? copy.dashboard.creating : copy.dashboard.createAgent}
      </button>
    </form>
  );
}
