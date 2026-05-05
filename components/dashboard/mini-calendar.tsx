type MiniCalendarDay = {
  date: Date;
  key: string;
  inCurrentMonth: boolean;
};

type MiniCalendarProps = {
  days: MiniCalendarDay[];
  weekDays: string[];
  todayKey: string;
  intlLocale: string;
};

export function MiniCalendar({
  days,
  weekDays,
  todayKey,
  intlLocale
}: MiniCalendarProps) {
  return (
    <div className="mini-calendar" aria-label="Mini month calendar">
      <div className="mini-calendar-weekdays">
        {weekDays.map((label, index) => (
          <span key={`${label}-${index}`}>{label}</span>
        ))}
      </div>
      <div className="mini-calendar-grid">
        {days.map((day) => {
          const date = day.date;
          const isToday = day.key === todayKey;

          return (
            <span
              key={day.key}
              className={[
                "mini-calendar-day",
                day.inCurrentMonth ? "" : "is-muted",
                isToday ? "is-today" : ""
              ]
                .filter(Boolean)
                .join(" ")}
              title={new Intl.DateTimeFormat(intlLocale, {
                month: "short",
                day: "numeric",
                year: "numeric"
              }).format(date)}
            >
              {date.getDate()}
            </span>
          );
        })}
      </div>
    </div>
  );
}
