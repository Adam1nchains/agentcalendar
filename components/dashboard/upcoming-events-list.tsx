"use client";

import type { CalendarEventDetail } from "@/components/dashboard/calendar-model";
import { type Locale, getIntlLocale } from "@/lib/i18n";

export const OPEN_DASHBOARD_EVENT = "agentcalendar:open-event";

type UpcomingEventsListProps = {
  locale: Locale;
  ownerLabel: string;
  events: CalendarEventDetail[];
};

export function UpcomingEventsList({
  locale,
  ownerLabel,
  events
}: UpcomingEventsListProps) {
  const intlLocale = getIntlLocale(locale);

  function openEvent(event: CalendarEventDetail) {
    window.dispatchEvent(
      new CustomEvent<CalendarEventDetail>(OPEN_DASHBOARD_EVENT, {
        detail: event
      })
    );
  }

  return (
    <ul className="event-list event-list-compact upcoming-list">
      {events.map((event) => {
        const startAt = new Date(event.startAt);

        return (
          <li key={event.id}>
            <button
              type="button"
              className="upcoming-row upcoming-button"
              onClick={() => openEvent(event)}
            >
              <span className="upcoming-time">
                {new Intl.DateTimeFormat(intlLocale, {
                  month: "short",
                  day: "numeric"
                }).format(startAt)}
                <small>
                  {new Intl.DateTimeFormat(intlLocale, {
                    hour: "2-digit",
                    minute: "2-digit"
                  }).format(startAt)}
                </small>
              </span>
              <span className="upcoming-summary">
                <span className="upcoming-title">{event.title}</span>
                <p className="upcoming-source">
                  {event.agent?.name ?? ownerLabel} · {event.timezone}
                </p>
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
