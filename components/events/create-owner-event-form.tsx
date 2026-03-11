"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { type Locale, getDictionary, translateStatus } from "@/lib/i18n";

type CreateOwnerEventFormProps = {
  locale: Locale;
  agents: Array<{
    id: string;
    name: string;
    slug: string;
  }>;
  defaultTimezone: string;
};

export function CreateOwnerEventForm({
  locale,
  agents,
  defaultTimezone
}: CreateOwnerEventFormProps) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const copy = getDictionary(locale);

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
      setError(payload?.error ?? copy.eventForms.createError);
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
        {copy.eventForms.agentOwner}
        <select name="agentId" defaultValue={agents[0]?.id ?? ""}>
          <option value="">{copy.common.personalOnly}</option>
          {agents.map((agent) => (
            <option key={agent.id} value={agent.id}>
              {agent.name} ({agent.slug})
            </option>
          ))}
        </select>
      </label>
      <label>
        {copy.eventForms.title}
        <input type="text" name="title" placeholder={copy.eventForms.ownerEventTitlePlaceholder} required />
      </label>
      <label>
        {copy.eventForms.description}
        <textarea name="description" rows={3} placeholder={copy.eventForms.ownerEventDescriptionPlaceholder} />
      </label>
      <label>
        {copy.eventForms.startTime}
        <input type="datetime-local" name="startAt" required />
      </label>
      <label>
        {copy.eventForms.endTime}
        <input type="datetime-local" name="endAt" required />
      </label>
      <label>
        {copy.eventForms.timezone}
        <input type="text" name="timezone" defaultValue={defaultTimezone} required />
      </label>
      <label>
        {copy.eventForms.status}
        <select name="status" defaultValue="scheduled">
          <option value="scheduled">{translateStatus(locale, "scheduled")}</option>
          <option value="completed">{translateStatus(locale, "completed")}</option>
          <option value="cancelled">{translateStatus(locale, "cancelled")}</option>
        </select>
      </label>
      <label>
        {copy.eventForms.externalRef}
        <input type="text" name="externalRef" placeholder={copy.eventForms.ownerEventExternalRefPlaceholder} />
      </label>
      {error ? <p className="notice error">{error}</p> : null}
      <button type="submit" className="button primary" disabled={isSubmitting}>
        {isSubmitting ? copy.eventForms.creating : copy.eventForms.createEvent}
      </button>
    </form>
  );
}
