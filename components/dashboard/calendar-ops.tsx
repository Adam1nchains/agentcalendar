"use client";

import type { FormEvent, ReactNode } from "react";
import { useMemo, useState } from "react";
import Link from "next/link";
import type { Route } from "next";
import { useRouter } from "next/navigation";
import {
  type Locale,
  getDictionary,
  getIntlLocale,
  translateStatus
} from "@/lib/i18n";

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
      <article className="panel calendar-panel">
        <div className="calendar-header">
          <div className="calendar-heading">
            <p className="eyebrow subtle">{copy.dashboard.visualSchedule}</p>
            <div className="calendar-title-row">
              <Link href={previousMonthHref} className="calendar-nav" aria-label={copy.dashboard.monthNavPrevious}>
                {"<"}
              </Link>
              <h2>{monthLabel}</h2>
              <Link href={nextMonthHref} className="calendar-nav" aria-label={copy.dashboard.monthNavNext}>
                {">"}
              </Link>
            </div>
          </div>
          <div className="calendar-header-side">
            <Link href={currentMonthHref} className="button secondary button-compact">
              {copy.common.today}
            </Link>
            <p className="calendar-caption">{caption}</p>
          </div>
        </div>
        <p className="calendar-hint">{copy.dashboard.calendarHint}</p>
        <div className="calendar-weekdays">
          {weekDays.map((label) => (
            <span key={label}>{label}</span>
          ))}
        </div>
        <div className="calendar-grid">
          {days.map((day) => {
            const dayEvents = eventsByDay.get(day.key) ?? [];
            const dayDate = new Date(day.date);
            const isToday = day.key === todayKey;
            const isWeekend = [0, 6].includes(dayDate.getDay());
            const visibleEvents = dayEvents.slice(0, 3);

            return (
              <article
                key={day.key}
                className={[
                  "calendar-cell",
                  day.inCurrentMonth ? "" : "is-muted",
                  isToday ? "is-today" : "",
                  isWeekend ? "is-weekend" : "",
                  dayEvents.length ? "has-events" : ""
                ]
                  .filter(Boolean)
                  .join(" ")}
                onDoubleClick={() => openCreate(day.key)}
                aria-label={`${day.key}, ${dayEvents.length} events`}
              >
                <div className="calendar-cell-topline">
                  <span className="calendar-day-number">{dayDate.getDate()}</span>
                  {dayEvents.length ? <span className="calendar-day-count">{dayEvents.length}</span> : null}
                </div>
                {dayEvents.length ? (
                  <div className="calendar-event-stack">
                    {visibleEvents.map((event) => (
                      <button
                        key={event.id}
                        type="button"
                        className={`calendar-event-pill status-${event.status}`}
                        aria-label={`${event.title}, ${translateStatus(locale, event.status)}`}
                        onDoubleClick={(mouseEvent) => {
                          mouseEvent.stopPropagation();
                          openEdit(event);
                        }}
                        onClick={(mouseEvent) => {
                          mouseEvent.stopPropagation();
                          openEdit(event);
                        }}
                      >
                        <span className="calendar-event-main">
                          <span className="calendar-event-time">
                            {new Intl.DateTimeFormat(intlLocale, {
                              hour: "2-digit",
                              minute: "2-digit"
                            }).format(new Date(event.startAt))}
                          </span>
                          <strong>{event.title}</strong>
                        </span>
                        <small className="calendar-event-agent">{event.agent?.name ?? copy.common.personal}</small>
                      </button>
                    ))}
                    {dayEvents.length > visibleEvents.length ? (
                      <button
                        type="button"
                        className="calendar-more"
                        aria-label={copy.dashboard.openDayEvents}
                        onDoubleClick={(mouseEvent) => {
                          mouseEvent.stopPropagation();
                          openDayAgenda(day.key, dayEvents);
                        }}
                        onClick={(mouseEvent) => {
                          mouseEvent.stopPropagation();
                          openDayAgenda(day.key, dayEvents);
                        }}
                      >
                        {copy.dashboard.moreItems(dayEvents.length - visibleEvents.length)}
                      </button>
                    ) : null}
                  </div>
                ) : (
                  <p className="calendar-empty">{copy.dashboard.dayDoubleClick}</p>
                )}
              </article>
            );
          })}
        </div>
      </article>

      {createDraft ? (
        <CalendarModal locale={locale} title={`${copy.eventForms.createEvent} · ${createDraft.dateKey}`} onClose={closeModal}>
          <form className="stack-form" onSubmit={handleCreateSubmit}>
            <label>
              {copy.eventForms.agentOwner}
              <select name="agentId" defaultValue={createDraft.agentId}>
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
              <input type="text" name="title" defaultValue={createDraft.title} required />
            </label>
            <label>
              {copy.eventForms.description}
              <textarea name="description" defaultValue={createDraft.description} rows={3} />
            </label>
            <label>
              {copy.eventForms.startTime}
              <input type="datetime-local" name="startAt" defaultValue={createDraft.startAt} required />
            </label>
            <label>
              {copy.eventForms.endTime}
              <input type="datetime-local" name="endAt" defaultValue={createDraft.endAt} required />
            </label>
            <details className="advanced-fields">
              <summary>{copy.dashboard.advancedEventOptions}</summary>
              <p>{copy.dashboard.advancedEventHelp}</p>
              <label>
                {copy.eventForms.timezone}
                <input type="text" name="timezone" defaultValue={createDraft.timezone} required />
              </label>
              <label>
                {copy.eventForms.status}
                <select name="status" defaultValue={createDraft.status}>
                  <option value="scheduled">{translateStatus(locale, "scheduled")}</option>
                  <option value="completed">{translateStatus(locale, "completed")}</option>
                  <option value="cancelled">{translateStatus(locale, "cancelled")}</option>
                </select>
              </label>
              <label>
                {copy.eventForms.externalRef}
                <input type="text" name="externalRef" defaultValue={createDraft.externalRef} />
              </label>
            </details>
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
            <label>
              {copy.eventForms.title}
              <input type="text" name="title" defaultValue={editingEvent.title} required />
            </label>
            <label>
              {copy.eventForms.description}
              <textarea name="description" defaultValue={editingEvent.description ?? ""} rows={3} />
            </label>
            <label>
              {copy.eventForms.startTime}
              <input type="datetime-local" name="startAt" defaultValue={toDateTimeLocalValue(new Date(editingEvent.startAt))} required />
            </label>
            <label>
              {copy.eventForms.endTime}
              <input type="datetime-local" name="endAt" defaultValue={toDateTimeLocalValue(new Date(editingEvent.endAt))} required />
            </label>
            <details className="advanced-fields">
              <summary>{copy.dashboard.advancedEventOptions}</summary>
              <p>{copy.dashboard.advancedEventHelp}</p>
              <label>
                {copy.eventForms.timezone}
                <input type="text" name="timezone" defaultValue={editingEvent.timezone} required />
              </label>
              <label>
                {copy.eventForms.status}
                <select name="status" defaultValue={editingEvent.status}>
                  <option value="scheduled">{translateStatus(locale, "scheduled")}</option>
                  <option value="completed">{translateStatus(locale, "completed")}</option>
                  <option value="cancelled">{translateStatus(locale, "cancelled")}</option>
                </select>
              </label>
              <label>
                {copy.eventForms.externalRef}
                <input type="text" name="externalRef" defaultValue={editingEvent.externalRef ?? ""} />
              </label>
              {editingEvent.metadataJson ? (
                <pre className="json-inline">{JSON.stringify(editingEvent.metadataJson, null, 2)}</pre>
              ) : null}
            </details>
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

type CalendarModalProps = {
  locale: Locale;
  title: string;
  onClose: () => void;
  children: ReactNode;
};

function CalendarModal({ locale, title, onClose, children }: CalendarModalProps) {
  const copy = getDictionary(locale);

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true">
      <div className="modal-card">
        <div className="modal-header">
          <div>
            <p className="eyebrow subtle">{copy.dashboard.visualSchedule}</p>
            <h2>{title}</h2>
          </div>
          <button type="button" className="button secondary button-compact" onClick={onClose}>
            {copy.common.close}
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
