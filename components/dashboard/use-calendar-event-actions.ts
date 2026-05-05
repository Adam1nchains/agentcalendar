"use client";

import { useState } from "react";

type ActionResult = Promise<boolean>;

type UseCalendarEventActionsOptions = {
  defaultTimezone: string;
};

type ApiErrorPayload = {
  error?: string;
};

function formDataToEventPayload(formData: FormData, defaultTimezone: string) {
  const reminderMinutesBefore = String(formData.get("reminderMinutesBefore") ?? "");

  return {
    title: String(formData.get("title") ?? ""),
    description: String(formData.get("description") ?? "") || null,
    startAt: new Date(String(formData.get("startAt") ?? "")).toISOString(),
    endAt: new Date(String(formData.get("endAt") ?? "")).toISOString(),
    timezone: String(formData.get("timezone") ?? defaultTimezone),
    externalRef: String(formData.get("externalRef") ?? "") || null,
    reminderMinutesBefore:
      reminderMinutesBefore === "" ? null : Number(reminderMinutesBefore)
  };
}

async function readApiError(response: Response, fallback: string) {
  const payload = (await response.json().catch(() => null)) as ApiErrorPayload | null;
  return payload?.error ?? fallback;
}

export function useCalendarEventActions({ defaultTimezone }: UseCalendarEventActionsOptions) {
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  function resetActionState() {
    setError(null);
    setIsSubmitting(false);
  }

  async function runAction(action: () => Promise<void>, fallbackError: string): ActionResult {
    setError(null);
    setIsSubmitting(true);

    try {
      await action();
      setIsSubmitting(false);
      return true;
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : fallbackError);
      setIsSubmitting(false);
      return false;
    }
  }

  async function createEvent(formData: FormData, fallbackError: string): ActionResult {
    return runAction(async () => {
      const response = await fetch("/api/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          agentId: String(formData.get("agentId") ?? "") || null,
          ...formDataToEventPayload(formData, defaultTimezone)
        })
      });

      if (!response.ok) {
        throw new Error(await readApiError(response, fallbackError));
      }
    }, fallbackError);
  }

  async function updateEvent(eventId: string, formData: FormData, fallbackError: string): ActionResult {
    return runAction(async () => {
      const response = await fetch(`/api/events/${eventId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formDataToEventPayload(formData, defaultTimezone))
      });

      if (!response.ok) {
        throw new Error(await readApiError(response, fallbackError));
      }
    }, fallbackError);
  }

  async function deleteEvent(eventId: string, fallbackError: string): ActionResult {
    return runAction(async () => {
      const response = await fetch(`/api/events/${eventId}`, { method: "DELETE" });

      if (!response.ok) {
        throw new Error(await readApiError(response, fallbackError));
      }
    }, fallbackError);
  }

  return {
    error,
    isSubmitting,
    resetActionState,
    createEvent,
    updateEvent,
    deleteEvent
  };
}
