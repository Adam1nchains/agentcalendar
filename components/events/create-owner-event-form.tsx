"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";

type CreateOwnerEventFormProps = {
  agents: Array<{
    id: string;
    name: string;
    slug: string;
  }>;
  defaultTimezone: string;
};

export function CreateOwnerEventForm({
  agents,
  defaultTimezone
}: CreateOwnerEventFormProps) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setIsSubmitting(true);

    const formData = new FormData(event.currentTarget);
    const response = await fetch("/api/events", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        agentId: String(formData.get("agentId") ?? "") || null,
        title: String(formData.get("title") ?? ""),
        description: String(formData.get("description") ?? "") || null,
        startAt: new Date(String(formData.get("startAt") ?? "")).toISOString(),
        endAt: new Date(String(formData.get("endAt") ?? "")).toISOString(),
        timezone: String(formData.get("timezone") ?? defaultTimezone),
        externalRef: String(formData.get("externalRef") ?? "") || null,
        status: String(formData.get("status") ?? "scheduled")
      })
    });

    const payload = (await response.json().catch(() => null)) as
      | { error?: string }
      | null;

    if (!response.ok) {
      setError(payload?.error ?? "Unable to create event.");
      setIsSubmitting(false);
      return;
    }

    event.currentTarget.reset();
    setIsSubmitting(false);
    router.refresh();
  }

  return (
    <form className="stack-form" onSubmit={handleSubmit}>
      <label>
        Agent owner
        <select name="agentId" defaultValue={agents[0]?.id ?? ""}>
          <option value="">Personal only</option>
          {agents.map((agent) => (
            <option key={agent.id} value={agent.id}>
              {agent.name} ({agent.slug})
            </option>
          ))}
        </select>
      </label>
      <label>
        Title
        <input type="text" name="title" placeholder="Owner scheduled checkpoint" required />
      </label>
      <label>
        Description
        <textarea name="description" rows={3} placeholder="Optional note for the agent and owner." />
      </label>
      <label>
        Start time
        <input type="datetime-local" name="startAt" required />
      </label>
      <label>
        End time
        <input type="datetime-local" name="endAt" required />
      </label>
      <label>
        Timezone
        <input type="text" name="timezone" defaultValue={defaultTimezone} required />
      </label>
      <label>
        Status
        <select name="status" defaultValue="scheduled">
          <option value="scheduled">scheduled</option>
          <option value="completed">completed</option>
          <option value="cancelled">cancelled</option>
        </select>
      </label>
      <label>
        External ref
        <input type="text" name="externalRef" placeholder="owner-review-001" />
      </label>
      {error ? <p className="notice error">{error}</p> : null}
      <button type="submit" className="button primary" disabled={isSubmitting}>
        {isSubmitting ? "Creating..." : "Create event"}
      </button>
    </form>
  );
}
