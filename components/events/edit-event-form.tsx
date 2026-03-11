"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { type Locale, getDictionary, translateStatus } from "@/lib/i18n";

type EditEventFormProps = {
  locale: Locale;
  event: {
    id: string;
    title: string;
    description: string | null;
    startAt: string;
    endAt: string;
    timezone: string;
    externalRef: string | null;
    status: "scheduled" | "completed" | "cancelled";
  };
};

function toDateTimeLocalValue(value: string) {
  const date = new Date(value);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  return `${year}-${month}-${day}T${hours}:${minutes}`;
}

export function EditEventForm({ locale, event }: EditEventFormProps) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const copy = getDictionary(locale);

  async function patchEvent(payload: Record<string, unknown>) {
    const response = await fetch(`/api/events/${event.id}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(payload)
    });

    const body = (await response.json().catch(() => null)) as
      | { error?: string }
      | null;

    if (!response.ok) {
      throw new Error(body?.error ?? copy.eventForms.saveError);
    }
  }

  async function handleSubmit(formEvent: FormEvent<HTMLFormElement>) {
    formEvent.preventDefault();
    setError(null);
    setIsSubmitting(true);

    const formData = new FormData(formEvent.currentTarget);

    try {
      await patchEvent({
        title: String(formData.get("title") ?? ""),
        description: String(formData.get("description") ?? "") || null,
        startAt: new Date(String(formData.get("startAt") ?? "")).toISOString(),
        endAt: new Date(String(formData.get("endAt") ?? "")).toISOString(),
        timezone: String(formData.get("timezone") ?? ""),
        externalRef: String(formData.get("externalRef") ?? "") || null
      });

      router.refresh();
    } catch (caughtError) {
      setError(
        caughtError instanceof Error ? caughtError.message : copy.eventForms.saveError
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleCancel() {
    setError(null);
    setIsCancelling(true);

    try {
      await patchEvent({ status: "cancelled" });
      router.refresh();
    } catch (caughtError) {
      setError(
        caughtError instanceof Error ? caughtError.message : copy.eventForms.cancelError
      );
    } finally {
      setIsCancelling(false);
    }
  }

  async function handleDelete() {
    setError(null);
    setIsDeleting(true);

    try {
      const response = await fetch(`/api/events/${event.id}`, {
        method: "DELETE"
      });

      const body = (await response.json().catch(() => null)) as
        | { error?: string }
        | null;

      if (!response.ok) {
        throw new Error(body?.error ?? "Unable to delete event.");
      }

      window.location.assign("/dashboard");
    } catch (caughtError) {
      setError(
        caughtError instanceof Error ? caughtError.message : copy.eventForms.deleteError
      );
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <form className="stack-form" onSubmit={handleSubmit}>
      <label>
        {copy.eventForms.title}
        <input type="text" name="title" defaultValue={event.title} required />
      </label>
      <label>
        {copy.eventForms.description}
        <textarea
          name="description"
          defaultValue={event.description ?? ""}
          rows={4}
        />
      </label>
      <label>
        {copy.eventForms.startTime}
        <input
          type="datetime-local"
          name="startAt"
          defaultValue={toDateTimeLocalValue(event.startAt)}
          required
        />
      </label>
      <label>
        {copy.eventForms.endTime}
        <input
          type="datetime-local"
          name="endAt"
          defaultValue={toDateTimeLocalValue(event.endAt)}
          required
        />
      </label>
      <label>
        {copy.eventForms.timezone}
        <input type="text" name="timezone" defaultValue={event.timezone} required />
      </label>
      <label>
        {copy.eventForms.externalRef}
        <input
          type="text"
          name="externalRef"
          defaultValue={event.externalRef ?? ""}
        />
      </label>
      {error ? <p className="notice error">{error}</p> : null}
      <div className="detail-actions">
        <button type="submit" className="button primary" disabled={isSubmitting}>
          {isSubmitting ? copy.dashboard.saving : copy.common.saveChanges}
        </button>
        {event.status !== "cancelled" ? (
          <button
            type="button"
            className="button ghost"
            onClick={handleCancel}
            disabled={isCancelling}
          >
            {isCancelling ? copy.common.working : copy.common.cancelEvent}
          </button>
        ) : null}
        <button
          type="button"
          className="button ghost"
          onClick={handleDelete}
          disabled={isDeleting}
        >
          {isDeleting ? copy.common.working : copy.common.deleteEvent}
        </button>
      </div>
    </form>
  );
}
