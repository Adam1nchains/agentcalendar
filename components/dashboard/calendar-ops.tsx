"use client";

import type { FormEvent, ReactNode } from "react";
import { useMemo, useState } from "react";
import Link from "next/link";
import type { Route } from "next";
import { useRouter } from "next/navigation";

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

function toDateTimeLocalValue(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  return `${year}-${month}-${day}T${hours}:${minutes}`;
}

function toDateKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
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
  const [createDraft, setCreateDraft] = useState<CreateDraft | null>(null);
  const [editingEvent, setEditingEvent] = useState<CalendarEvent | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const eventsByDay = useMemo(() => {
    const map = new Map<string, CalendarEvent[]>();

    for (const event of events) {
      const key = toDateKey(new Date(event.startAt));
      const existing = map.get(key) ?? [];
      existing.push(event);
      map.set(key, existing);
    }

    return map;
  }, [events]);

  function openCreate(dateKey: string) {
    const { startAt, endAt } = startEndDraftFromDate(dateKey);
    setError(null);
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
    setCreateDraft(null);
    setEditingEvent(event);
  }

  function closeModal() {
    setCreateDraft(null);
    setEditingEvent(null);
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
      setError(caughtError instanceof Error ? caughtError.message : "Unable to create event.");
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
      setError(caughtError instanceof Error ? caughtError.message : "Unable to update event.");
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
      setError(caughtError instanceof Error ? caughtError.message : "Unable to delete event.");
      setIsSubmitting(false);
    }
  }

  return (
    <>
      <article className="panel calendar-panel">
        <div className="calendar-header">
          <div className="calendar-heading">
            <p className="eyebrow subtle">Visual schedule</p>
            <div className="calendar-title-row">
              <Link href={previousMonthHref} className="calendar-nav" aria-label="Previous month">
                {"<"}
              </Link>
              <h2>{monthLabel}</h2>
              <Link href={nextMonthHref} className="calendar-nav" aria-label="Next month">
                {">"}
              </Link>
            </div>
          </div>
          <div className="calendar-header-side">
            <Link href={currentMonthHref} className="button secondary button-compact">
              Today
            </Link>
            <p className="calendar-caption">{caption}</p>
          </div>
        </div>
        <p className="calendar-hint">
          Double-click an empty day to create an event. Click or double-click an existing event to edit it in place.
        </p>
        <div className="calendar-weekdays">
          {weekDays.map((label) => (
            <span key={label}>{label}</span>
          ))}
        </div>
        <div className="calendar-grid">
          {days.map((day) => {
            const dayEvents = eventsByDay.get(day.key) ?? [];
            const isToday = day.key === todayKey;

            return (
              <article
                key={day.key}
                className={[
                  "calendar-cell",
                  day.inCurrentMonth ? "" : "is-muted",
                  isToday ? "is-today" : ""
                ]
                  .filter(Boolean)
                  .join(" ")}
                onDoubleClick={() => openCreate(day.key)}
              >
                <div className="calendar-cell-topline">
                  <span className="calendar-day-number">{new Date(day.date).getDate()}</span>
                  {dayEvents.length ? <span className="calendar-day-count">{dayEvents.length}</span> : null}
                </div>
                {dayEvents.length ? (
                  <div className="calendar-event-stack">
                    {dayEvents.slice(0, 4).map((event) => (
                      <button
                        key={event.id}
                        type="button"
                        className={`calendar-event-pill status-${event.status}`}
                        onDoubleClick={(mouseEvent) => {
                          mouseEvent.stopPropagation();
                          openEdit(event);
                        }}
                        onClick={(mouseEvent) => {
                          mouseEvent.stopPropagation();
                          openEdit(event);
                        }}
                      >
                        <span className="calendar-event-time">
                          {new Intl.DateTimeFormat("en-SG", {
                            hour: "2-digit",
                            minute: "2-digit"
                          }).format(new Date(event.startAt))}
                        </span>
                        <strong>{event.title}</strong>
                        <small>{event.agent?.name ?? "personal"}</small>
                      </button>
                    ))}
                    {dayEvents.length > 4 ? <span className="calendar-more">+{dayEvents.length - 4} more</span> : null}
                  </div>
                ) : (
                  <p className="calendar-empty">Double-click to add</p>
                )}
              </article>
            );
          })}
        </div>
      </article>

      {createDraft ? (
        <CalendarModal title={`Create event for ${createDraft.dateKey}`} onClose={closeModal}>
          <form className="stack-form" onSubmit={handleCreateSubmit}>
            <label>
              Agent owner
              <select name="agentId" defaultValue={createDraft.agentId}>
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
              <input type="text" name="title" defaultValue={createDraft.title} required />
            </label>
            <label>
              Description
              <textarea name="description" defaultValue={createDraft.description} rows={3} />
            </label>
            <label>
              Start time
              <input type="datetime-local" name="startAt" defaultValue={createDraft.startAt} required />
            </label>
            <label>
              End time
              <input type="datetime-local" name="endAt" defaultValue={createDraft.endAt} required />
            </label>
            <label>
              Timezone
              <input type="text" name="timezone" defaultValue={createDraft.timezone} required />
            </label>
            <label>
              Status
              <select name="status" defaultValue={createDraft.status}>
                <option value="scheduled">scheduled</option>
                <option value="completed">completed</option>
                <option value="cancelled">cancelled</option>
              </select>
            </label>
            <label>
              External ref
              <input type="text" name="externalRef" defaultValue={createDraft.externalRef} />
            </label>
            {error ? <p className="notice error">{error}</p> : null}
            <div className="detail-actions">
              <button type="submit" className="button primary" disabled={isSubmitting}>
                {isSubmitting ? "Creating..." : "Create event"}
              </button>
              <button type="button" className="button secondary" onClick={closeModal}>
                Close
              </button>
            </div>
          </form>
        </CalendarModal>
      ) : null}

      {editingEvent ? (
        <CalendarModal title={editingEvent.title} onClose={closeModal}>
          <form className="stack-form" onSubmit={handleEditSubmit}>
            <p className="inline-note">
              {editingEvent.agent?.name ?? "personal"} · {editingEvent.status}
            </p>
            <a href={`/events/${editingEvent.id}`} className="text-link inline">
              Open full detail page
            </a>
            <label>
              Title
              <input type="text" name="title" defaultValue={editingEvent.title} required />
            </label>
            <label>
              Description
              <textarea name="description" defaultValue={editingEvent.description ?? ""} rows={3} />
            </label>
            <label>
              Start time
              <input type="datetime-local" name="startAt" defaultValue={toDateTimeLocalValue(new Date(editingEvent.startAt))} required />
            </label>
            <label>
              End time
              <input type="datetime-local" name="endAt" defaultValue={toDateTimeLocalValue(new Date(editingEvent.endAt))} required />
            </label>
            <label>
              Timezone
              <input type="text" name="timezone" defaultValue={editingEvent.timezone} required />
            </label>
            <label>
              Status
              <select name="status" defaultValue={editingEvent.status}>
                <option value="scheduled">scheduled</option>
                <option value="completed">completed</option>
                <option value="cancelled">cancelled</option>
              </select>
            </label>
            <label>
              External ref
              <input type="text" name="externalRef" defaultValue={editingEvent.externalRef ?? ""} />
            </label>
            {editingEvent.metadataJson ? (
              <pre className="json-inline">{JSON.stringify(editingEvent.metadataJson, null, 2)}</pre>
            ) : null}
            {error ? <p className="notice error">{error}</p> : null}
            <div className="detail-actions">
              <button type="submit" className="button primary" disabled={isSubmitting}>
                {isSubmitting ? "Saving..." : "Save changes"}
              </button>
              <button type="button" className="button ghost" disabled={isSubmitting} onClick={handleDeleteClick}>
                {isSubmitting ? "Working..." : "Delete event"}
              </button>
              <button type="button" className="button secondary" onClick={closeModal}>
                Close
              </button>
            </div>
          </form>
        </CalendarModal>
      ) : null}
    </>
  );
}

type CalendarModalProps = {
  title: string;
  onClose: () => void;
  children: ReactNode;
};

function CalendarModal({ title, onClose, children }: CalendarModalProps) {
  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true">
      <div className="modal-card">
        <div className="modal-header">
          <div>
            <p className="eyebrow subtle">Calendar action</p>
            <h2>{title}</h2>
          </div>
          <button type="button" className="button secondary button-compact" onClick={onClose}>
            Close
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
