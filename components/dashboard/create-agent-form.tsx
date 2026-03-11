"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";

export function CreateAgentForm() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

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
      setError(payload?.error ?? "Unable to create agent.");
      return;
    }

    form.reset();
    router.refresh();
  }

  return (
    <form className="stack-form" onSubmit={handleSubmit}>
      <label>
        Agent name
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
        {isSubmitting ? "Creating..." : "Create agent"}
      </button>
    </form>
  );
}
