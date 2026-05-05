"use client";

import { type CalendarEventSummary } from "@/components/dashboard/calendar-model";
import { type Locale, getDictionary, getIntlLocale, translateEventState } from "@/lib/i18n";

type CalendarDayAgendaProps<TEvent extends CalendarEventSummary> = {
  locale: Locale;
  ownerLabel: string;
  dateKey: string;
  events: TEvent[];
  onCreate: (dateKey: string) => void;
  onEdit: (event: TEvent) => void;
};

export function CalendarDayAgenda<TEvent extends CalendarEventSummary>({
  locale,
  ownerLabel,
  dateKey,
  events,
  onCreate,
  onEdit
}: CalendarDayAgendaProps<TEvent>) {
  const copy = getDictionary(locale);
  const intlLocale = getIntlLocale(locale);

  return (
    <div className="day-agenda">
      <div className="day-agenda-header">
        <p className="inline-note">{copy.dashboard.dayEventsCount(events.length)}</p>
        <button type="button" className="button secondary button-compact" onClick={() => onCreate(dateKey)}>
          {copy.eventForms.createEvent}
        </button>
      </div>
      {events.length ? (
        <div className="day-agenda-list">
          {events.map((event) => (
            <button
              key={event.id}
              type="button"
              className={`day-agenda-item event-state-${event.displayState}`}
              onClick={() => onEdit(event)}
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
                  {event.agent?.name ?? ownerLabel} · {translateEventState(locale, event.displayState)}
                </small>
              </span>
            </button>
          ))}
        </div>
      ) : (
        <p className="empty-state">{copy.dashboard.noDayEvents}</p>
      )}
    </div>
  );
}
