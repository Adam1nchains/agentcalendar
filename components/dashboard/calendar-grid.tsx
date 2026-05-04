"use client";

import { useMemo } from "react";
import Link from "next/link";
import type { Route } from "next";
import {
  type Locale,
  getDictionary,
  getIntlLocale,
  translateStatus
} from "@/lib/i18n";

type CalendarGridEvent = {
  id: string;
  title: string;
  status: "scheduled" | "completed" | "cancelled";
  startAt: string;
  agent: {
    name: string;
  } | null;
};

type CalendarGridDay = {
  date: string;
  key: string;
  inCurrentMonth: boolean;
};

type CalendarGridProps<TEvent extends CalendarGridEvent> = {
  locale: Locale;
  ownerLabel: string;
  days: CalendarGridDay[];
  weekDays: string[];
  events: TEvent[];
  monthLabel: string;
  todayKey: string;
  previousMonthHref: Route;
  nextMonthHref: Route;
  currentMonthHref: Route;
  monthMotion: "prev" | "next" | "none";
  onCreate: (dateKey: string) => void;
  onEdit: (event: TEvent) => void;
  onOpenDayAgenda: (dateKey: string, events: TEvent[]) => void;
};

function toDateKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function CalendarGrid<TEvent extends CalendarGridEvent>({
  locale,
  ownerLabel,
  days,
  weekDays,
  events,
  monthLabel,
  todayKey,
  previousMonthHref,
  nextMonthHref,
  currentMonthHref,
  monthMotion,
  onCreate,
  onEdit,
  onOpenDayAgenda
}: CalendarGridProps<TEvent>) {
  const copy = getDictionary(locale);
  const intlLocale = getIntlLocale(locale);

  const eventsByDay = useMemo(() => {
    const map = new Map<string, TEvent[]>();

    for (const event of events) {
      const key = toDateKey(new Date(event.startAt));
      const existing = map.get(key) ?? [];
      existing.push(event);
      map.set(key, existing);
    }

    return map;
  }, [events]);

  return (
    <article className="panel calendar-panel">
      <div className="calendar-header">
        <div className="calendar-title-row">
          <div className="calendar-nav-group">
            <Link
              href={previousMonthHref}
              className="calendar-nav"
              aria-label={copy.dashboard.monthNavPrevious}
              scroll={false}
            >
              <span className="calendar-chevron calendar-chevron-left" aria-hidden="true" />
            </Link>
            <Link
              href={nextMonthHref}
              className="calendar-nav"
              aria-label={copy.dashboard.monthNavNext}
              scroll={false}
            >
              <span className="calendar-chevron calendar-chevron-right" aria-hidden="true" />
            </Link>
          </div>
          <h2>{monthLabel}</h2>
        </div>
        <Link href={currentMonthHref} className="button secondary calendar-today-button" scroll={false}>
          {copy.common.today}
        </Link>
      </div>
      <p className="calendar-hint">{copy.dashboard.calendarHint}</p>
      <div
        key={`${monthLabel}-${monthMotion}`}
        className={[
          "calendar-board",
          monthMotion === "prev" ? "calendar-motion-prev" : "",
          monthMotion === "next" ? "calendar-motion-next" : ""
        ]
          .filter(Boolean)
          .join(" ")}
      >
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
                onDoubleClick={() => onCreate(day.key)}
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
                          onEdit(event);
                        }}
                        onClick={(mouseEvent) => {
                          mouseEvent.stopPropagation();
                          onEdit(event);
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
                        <small className="calendar-event-agent">{event.agent?.name ?? ownerLabel}</small>
                      </button>
                    ))}
                    {dayEvents.length > visibleEvents.length ? (
                      <button
                        type="button"
                        className="calendar-more"
                        aria-label={copy.dashboard.openDayEvents}
                        onDoubleClick={(mouseEvent) => {
                          mouseEvent.stopPropagation();
                          onOpenDayAgenda(day.key, dayEvents);
                        }}
                        onClick={(mouseEvent) => {
                          mouseEvent.stopPropagation();
                          onOpenDayAgenda(day.key, dayEvents);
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
      </div>
    </article>
  );
}
