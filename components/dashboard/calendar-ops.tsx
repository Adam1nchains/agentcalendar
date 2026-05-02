"use client";

import type { FormEvent } from "react";
import { useState } from "react";
import type { Route } from "next";
import { useRouter } from "next/navigation";
import { CalendarEventFormFields } from "@/components/dashboard/calendar-event-form-fields";
import { CalendarGrid } from "@/components/dashboard/calendar-grid";
import { CalendarModal } from "@/components/dashboard/calendar-modal";
import { type Locale, getDictionary, getIntlLocale, translateStatus } from "@/lib/i18n";

type AgentOption = {
  id: string;
  name: string;
  slug: string;
};

type CalendarEvent = {
  id: string;
  title: string;
  description: string | null;
  status: "scheduled" | "completed" | "cancelled";
  startAt: string;
  endAt: string;
  timezone: string;
  externalRef: string | null;
  metadataJson: Record<string, unknown> | null;
  agent: {
    id: string;
    name: string;
    slug: string;
  } | null;
};

type CalendarDay = {
  date: string;
  key: string;
  inCurrentMonth: boolean;
};

type CalendarOpsProps = {
  locale: Locale;
  days: CalendarDay[];
  weekDays: string[];
  events: CalendarEvent[];
  agents: AgentOption[];
  defaultTimezone: string;
  selectedAgentId?: string;
  caption: string;
  monthLabel: string;
  todayKey: string;
  previousMonthHref: Route;
  nextMonthHref: Route;
  currentMonthHref: Route;
};

type CreateDraft = {
  dateKey: string;
  agentId: string;
  title: string;
  description: string;
  startAt: string;
  endAt: string;
  timezone: string;
  externalRef: string;
  status: "scheduled" | "completed" | "cancelled";
};

type DayAgenda = {
  dateKey: string;
  events: CalendarEvent[];
};

function toDateTimeLocalValue(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  return `${year}-${month}-${day}T${hours}:${minutes}`;
}

function startEndDraftFromDate(dateKey: string) {
  const start = new Date(`${dateKey}T09:00:00`);
  const end = new Date(`${dateKey}T10:00:00`);
  return {
    startAt: toDateTimeLocalValue(start),
    endAt: toDateTimeLocalValue(end)
  };
}

export function CalendarOps({
  locale,
  days,
  weekDays,
  events,
  agents,
  defaultTimezone,
  selectedAgentId,
  caption,
  monthLabel,
  todayKey,
  previousMonthHref,
  nextMonthHref,
  currentMonthHref
}: CalendarOpsProps) {
  const router = useRouter();
  const copy = getDictionary(locale);
  const intlLocale = getIntlLocale(locale);
  const [createDraft, setCreateDraft] = useState<CreateDraft | null>(null);
  const [editingEvent, setEditingEvent] = useState<CalendarEvent | null>(null);
  const [dayAgenda, setDayAgenda] = useState<DayAgenda | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  function openCreate(dateKey: string) {
    const { startAt, endAt } = startEndDraftFromDate(dateKey);
    setError(null);
    setDayAgenda(null);
    setEditingEvent(null);
    setCreateDraft({
      dateKey,
      agentId: selectedAgentId || "",
      title: "",
      description: "",
      startAt,
      endAt,
      timezone: defaultTimezone,
      externalRef: "",
      status: "scheduled"
    });
  }

  function openEdit(event: CalendarEvent) {
    setError(null);
    setDayAgenda(null);
    setCreateDraft(null);
    setEditingEvent(event);
  }

  function openDayAgenda(dateKey: string, dayEvents: CalendarEvent[]) {
    setError(null);
    setCreateDraft(null);
    setEditingEvent(null);
    setDayAgenda({
      dateKey,
      events: dayEvents
    });
  }

  function closeModal() {
    setCreateDraft(null);
    setEditingEvent(null);
    setDayAgenda(null);
    setError(null);
    setIsSubmitting(false);
  }

  async function createEvent(formData: FormData) {
    const response = await fetch("/api/events", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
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

    const payload = (await response.json().catch(() => null)) as { error?: string } | null;

    if (!response.ok) {
      throw new Error(payload?.error ?? "Unable to create event.");
    }
  }

  async function updateEvent(eventId: string, formData: FormData) {
    const response = await fetch(`/api/events/${eventId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: String(formData.get("title") ?? ""),
        description: String(formData.get("description") ?? "") || null,
        startAt: new Date(String(formData.get("startAt") ?? "")).toISOString(),
        endAt: new Date(String(formData.get("endAt") ?? "")).toISOString(),
        timezone: String(formData.get("timezone") ?? defaultTimezone),
        externalRef: String(formData.get("externalRef") ?? "") || null,
        status: String(formData.get("status") ?? "scheduled")
      })
    });

    const payload = (await response.json().catch(() => null)) as { error?: string } | null;

    if (!response.ok) {
      throw new Error(payload?.error ?? "Unable to update event.");
    }
  }

  async function deleteEvent(eventId: string) {
    const response = await fetch(`/api/events/${eventId}`, { method: "DELETE" });
    const payload = (await response.json().catch(() => null)) as { error?: string } | null;

    if (!response.ok) {
      throw new Error(payload?.error ?? "Unable to delete event.");
    }
  }

  async function handleCreateSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    setError(null);
    setIsSubmitting(true);

    try {
      await createEvent(formData);
      closeModal();
      router.refresh();
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : copy.eventForms.createError);
      setIsSubmitting(false);
    }
  }

  async function handleEditSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editingEvent) return;
    const formData = new FormData(event.currentTarget);

    setError(null);
    setIsSubmitting(true);

    try {
      await updateEvent(editingEvent.id, formData);
      closeModal();
      router.refresh();
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : copy.eventForms.saveError);
      setIsSubmitting(false);
    }
  }

  async function handleDeleteClick() {
    if (!editingEvent) return;

    setError(null);
    setIsSubmitting(true);

    try {
      await deleteEvent(editingEvent.id);
      closeModal();
      router.refresh();
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : copy.common.deleteEvent);
      setIsSubmitting(false);
    }
  }

  return (
    <>
      <CalendarGrid
        locale={locale}
        days={days}
        weekDays={weekDays}
        events={events}
        caption={caption}
        monthLabel={monthLabel}
        todayKey={todayKey}
        previousMonthHref={previousMonthHref}
        nextMonthHref={nextMonthHref}
        currentMonthHref={currentMonthHref}
        onCreate={openCreate}
        onEdit={openEdit}
        onOpenDayAgenda={openDayAgenda}
      />

      {createDraft ? (
        <CalendarModal locale={locale} title={`${copy.eventForms.createEvent} · ${createDraft.dateKey}`} onClose={closeModal}>
          <form className="stack-form" onSubmit={handleCreateSubmit}>
            <CalendarEventFormFields
              locale={locale}
              values={createDraft}
              agents={agents}
              showAgentSelect
            />
            {error ? <p className="notice error">{error}</p> : null}
            <div className="detail-actions">
              <button type="submit" className="button primary" disabled={isSubmitting}>
                {isSubmitting ? copy.eventForms.creating : copy.eventForms.createEvent}
              </button>
              <button type="button" className="button secondary" onClick={closeModal}>
                {copy.common.close}
              </button>
            </div>
          </form>
        </CalendarModal>
      ) : null}

      {dayAgenda ? (
        <CalendarModal
          locale={locale}
          title={copy.dashboard.dayEventsTitle(
            new Intl.DateTimeFormat(intlLocale, {
              month: "short",
              day: "numeric",
              year: "numeric"
            }).format(new Date(`${dayAgenda.dateKey}T00:00:00`))
          )}
          onClose={closeModal}
        >
          <div className="day-agenda">
            <div className="day-agenda-header">
              <p className="inline-note">{copy.dashboard.dayEventsCount(dayAgenda.events.length)}</p>
              <button type="button" className="button secondary button-compact" onClick={() => openCreate(dayAgenda.dateKey)}>
                {copy.eventForms.createEvent}
              </button>
            </div>
            {dayAgenda.events.length ? (
              <div className="day-agenda-list">
                {dayAgenda.events.map((event) => (
                  <button
                    key={event.id}
                    type="button"
                    className={`day-agenda-item status-${event.status}`}
                    onClick={() => openEdit(event)}
                  >
                    <span className="day-agenda-time">
                      {new Intl.DateTimeFormat(intlLocale, {
                        hour: "2-digit",
                        minute: "2-digit"
                      }).format(new Date(event.startAt))}
                    </span>
                    <span className="day-agenda-body">
                      <strong>{event.title}</strong>
                      <small>
                        {event.agent?.name ?? copy.common.personal} · {translateStatus(locale, event.status)}
                      </small>
                    </span>
                  </button>
                ))}
              </div>
            ) : (
              <p className="empty-state">{copy.dashboard.noDayEvents}</p>
            )}
          </div>
        </CalendarModal>
      ) : null}

      {editingEvent ? (
        <CalendarModal locale={locale} title={editingEvent.title} onClose={closeModal}>
          <form className="stack-form" onSubmit={handleEditSubmit}>
            <p className="inline-note">
              {editingEvent.agent?.name ?? copy.common.personal} · {translateStatus(locale, editingEvent.status)}
            </p>
            <a href={`/events/${editingEvent.id}`} className="text-link inline">
              {copy.common.openFullDetailPage}
            </a>
            <CalendarEventFormFields
              locale={locale}
              values={{
                title: editingEvent.title,
                description: editingEvent.description ?? "",
                startAt: toDateTimeLocalValue(new Date(editingEvent.startAt)),
                endAt: toDateTimeLocalValue(new Date(editingEvent.endAt)),
                timezone: editingEvent.timezone,
                externalRef: editingEvent.externalRef ?? "",
                status: editingEvent.status,
                metadataJson: editingEvent.metadataJson
              }}
            />
            {error ? <p className="notice error">{error}</p> : null}
            <div className="detail-actions">
              <button type="submit" className="button primary" disabled={isSubmitting}>
                {isSubmitting ? copy.dashboard.saving : copy.common.saveChanges}
              </button>
              <button type="button" className="button ghost" disabled={isSubmitting} onClick={handleDeleteClick}>
                {isSubmitting ? copy.common.working : copy.common.deleteEvent}
              </button>
              <button type="button" className="button secondary" onClick={closeModal}>
                {copy.common.close}
              </button>
            </div>
          </form>
        </CalendarModal>
      ) : null}
    </>
  );
}
