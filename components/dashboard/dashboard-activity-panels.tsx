import Link from "next/link";
import {
  type Locale,
  getDictionary,
  getIntlLocale,
  translateStatus
} from "@/lib/i18n";

type ActivityEvent = {
  id: string;
  title: string;
  status: "scheduled" | "completed" | "cancelled";
  updatedAt: Date;
  agent: {
    name: string;
  } | null;
};

type DashboardActivityPanelsProps = {
  locale: Locale;
  ownerLabel: string;
  timezone: string;
  recentChanges: ActivityEvent[];
  closedEvents: ActivityEvent[];
};

function formatActivityTime(date: Date, intlLocale: string, timezone: string) {
  return new Intl.DateTimeFormat(intlLocale, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: timezone
  }).format(date);
}

export function DashboardActivityPanels({
  locale,
  ownerLabel,
  timezone,
  recentChanges,
  closedEvents
}: DashboardActivityPanelsProps) {
  const copy = getDictionary(locale);
  const intlLocale = getIntlLocale(locale);

  return (
    <section className="dashboard-monitor-grid">
      <article className="panel monitor-panel">
        <div className="panel-heading">
          <div>
            <p className="eyebrow subtle">{copy.dashboard.recentMovement}</p>
            <h2>{copy.dashboard.recentlyChanged}</h2>
          </div>
          <span className="session-chip">{copy.dashboard.latest(recentChanges.length)}</span>
        </div>
        {recentChanges.length ? (
          <ul className="event-list activity-list event-list-compact">
            {recentChanges.map((event) => (
              <li key={event.id}>
                <span className="activity-time">
                  {formatActivityTime(event.updatedAt, intlLocale, timezone)}
                </span>
                <div>
                  <strong>
                    <Link href={`/events/${event.id}`} className="event-link">
                      {event.title}
                    </Link>
                  </strong>
                  <p>
                    {event.agent?.name ?? ownerLabel} · {translateStatus(locale, event.status)}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="empty-state">{copy.dashboard.noRecentChanges}</p>
        )}
      </article>

      <article className="panel monitor-panel">
        <div className="panel-heading">
          <div>
            <p className="eyebrow subtle">{copy.dashboard.completedTrail}</p>
            <h2>{copy.dashboard.completedOrCancelled}</h2>
          </div>
          <span className="session-chip">{copy.dashboard.tracked(closedEvents.length)}</span>
        </div>
        {closedEvents.length ? (
          <ul className="event-list activity-list event-list-compact">
            {closedEvents.map((event) => (
              <li key={event.id}>
                <span className="activity-time">
                  {formatActivityTime(event.updatedAt, intlLocale, timezone)}
                </span>
                <div>
                  <strong>
                    <Link href={`/events/${event.id}`} className="event-link">
                      {event.title}
                    </Link>
                  </strong>
                  <p>
                    {event.agent?.name ?? ownerLabel} · {translateStatus(locale, event.status)}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="empty-state">{copy.dashboard.noClosed}</p>
        )}
      </article>
    </section>
  );
}
