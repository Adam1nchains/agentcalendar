"use client";

import type { FormEvent } from "react";
import { useState } from "react";
import type { Route } from "next";
import { useRouter } from "next/navigation";
import { CalendarDayAgenda } from "@/components/dashboard/calendar-day-agenda";
import { CalendarEventFormFields } from "@/components/dashboard/calendar-event-form-fields";
import { CalendarGrid } from "@/components/dashboard/calendar-grid";
import { CalendarModal } from "@/components/dashboard/calendar-modal";
import {
  type CalendarAgentOption,
  type CalendarCreateDraft,
  type CalendarEventDetail,
  type CalendarGridDay,
  startEndDraftFromDate,
  toDateTimeLocalValue
} from "@/components/dashboard/calendar-model";
import { useCalendarEventActions } from "@/components/dashboard/use-calendar-event-actions";
import { type Locale, getDictionary, getIntlLocale, translateStatus } from "@/lib/i18n";

type CalendarWorkspaceProps = {
  locale: Locale;
  ownerLabel: string;
  days: CalendarGridDay[];
  weekDays: string[];
  events: CalendarEventDetail[];
  agents: CalendarAgentOption[];
  defaultTimezone: string;
  monthLabel: string;
  todayKey: string;
  previousMonthHref: Route;
  nextMonthHref: Route;
  currentMonthHref: Route;
  monthMotion: "prev" | "next" | "none";
};

type DayAgenda = {
  dateKey: string;
  events: CalendarEventDetail[];
};

export function CalendarWorkspace({
  locale,
  ownerLabel,
  days,
  weekDays,
  events,
  agents,
  defaultTimezone,
  monthLabel,
  todayKey,
  previousMonthHref,
  nextMonthHref,
  currentMonthHref,
  monthMotion
}: CalendarWorkspaceProps) {
  const router = useRouter();
  const copy = getDictionary(locale);
  const intlLocale = getIntlLocale(locale);
  const [createDraft, setCreateDraft] = useState<CalendarCreateDraft | null>(null);
  const [editingEvent, setEditingEvent] = useState<CalendarEventDetail | null>(null);
  const [dayAgenda, setDayAgenda] = useState<DayAgenda | null>(null);
  const {
    error,
    isSubmitting,
    resetActionState,
    createEvent,
    updateEvent,
    deleteEvent
  } = useCalendarEventActions({ defaultTimezone });

  function openCreate(dateKey: string) {
    const { startAt, endAt } = startEndDraftFromDate(dateKey);
    resetActionState();
    setDayAgenda(null);
    setEditingEvent(null);
    setCreateDraft({
      dateKey,
      agentId: "",
      title: "",
      description: "",
      startAt,
      endAt,
      timezone: defaultTimezone,
      externalRef: "",
      status: "scheduled"
    });
  }

  function openEdit(event: CalendarEventDetail) {
    resetActionState();
    setDayAgenda(null);
    setCreateDraft(null);
    setEditingEvent(event);
  }

  function openDayAgenda(dateKey: string, dayEvents: CalendarEventDetail[]) {
    resetActionState();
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
    resetActionState();
  }

  async function handleCreateSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const didCreate = await createEvent(formData, copy.eventForms.createError);

    if (didCreate) {
      closeModal();
      router.refresh();
    }
  }

  async function handleEditSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editingEvent) return;
    const formData = new FormData(event.currentTarget);
    const didUpdate = await updateEvent(editingEvent.id, formData, copy.eventForms.saveError);

    if (didUpdate) {
      closeModal();
      router.refresh();
    }
  }

  async function handleDeleteClick() {
    if (!editingEvent) return;
    const didDelete = await deleteEvent(editingEvent.id, copy.common.deleteEvent);

    if (didDelete) {
      closeModal();
      router.refresh();
    }
  }

  return (
    <>
      <CalendarGrid
        locale={locale}
        ownerLabel={ownerLabel}
        days={days}
        weekDays={weekDays}
        events={events}
        monthLabel={monthLabel}
        todayKey={todayKey}
        previousMonthHref={previousMonthHref}
        nextMonthHref={nextMonthHref}
        currentMonthHref={currentMonthHref}
        monthMotion={monthMotion}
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
          <CalendarDayAgenda
            locale={locale}
            ownerLabel={ownerLabel}
            dateKey={dayAgenda.dateKey}
            events={dayAgenda.events}
            onCreate={openCreate}
            onEdit={openEdit}
          />
        </CalendarModal>
      ) : null}

      {editingEvent ? (
        <CalendarModal locale={locale} title={editingEvent.title} onClose={closeModal}>
          <form className="stack-form" onSubmit={handleEditSubmit}>
            <p className="inline-note">
              {editingEvent.agent?.name ?? ownerLabel} · {translateStatus(locale, editingEvent.status)}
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
