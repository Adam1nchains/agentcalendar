import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireUserSession } from "@/lib/auth";
import { EditEventForm } from "@/components/events/edit-event-form";
import { getCalendarEventDisplayState } from "@/components/dashboard/calendar-model";
import { getCurrentLocale } from "@/lib/i18n-server";
import { getDictionary, getIntlLocale, translateEventState } from "@/lib/i18n";

type EventDetailPageProps = {
  params: Promise<{
    eventId: string;
  }>;
};

function formatDateTime(value: Date, timezone: string, locale: string) {
  return new Intl.DateTimeFormat(locale, {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: timezone
  }).format(value);
}

function actorLabel(actorType: "human" | "agent", agentName: string | undefined, ownerLabel: string, agentLabel: string) {
  if (actorType === "human") {
    return ownerLabel;
  }

  return agentName ?? agentLabel;
}

export default async function EventDetailPage({
  params
}: EventDetailPageProps) {
  const session = await requireUserSession();
  const locale = await getCurrentLocale();
  const copy = getDictionary(locale);
  const intlLocale = getIntlLocale(locale);
  const { eventId } = await params;

  const event = await prisma.event.findFirst({
    where: {
      id: eventId,
      userId: session.user.id,
      deletedAt: null
    },
    include: {
      agent: {
        select: {
          id: true,
          name: true,
          slug: true
        }
      }
    }
  });

  if (!event) {
    notFound();
  }

  const displayState = getCalendarEventDisplayState({
    status: event.status,
    startAt: event.startAt.toISOString(),
    endAt: event.endAt.toISOString(),
    cancelledAt: event.cancelledAt?.toISOString() ?? null
  });

  const auditLogs = await prisma.auditLog.findMany({
    where: {
      userId: session.user.id,
      targetType: "event",
      targetId: event.id
    },
    orderBy: {
      createdAt: "desc"
    },
    take: 12,
    include: {
      agent: {
        select: {
          name: true
        }
      }
    }
  });

  return (
    <main className="detail-shell">
      <section className="detail-header">
        <div>
          <p className="eyebrow">{copy.eventDetail.eyebrow}</p>
          <h1>{event.title}</h1>
          <p className="lede">
            {event.agent
              ? copy.eventDetail.scheduledByAgent(event.agent.name)
              : copy.eventDetail.personalEvent}{" "}
            {copy.eventDetail.payloadTrail}
          </p>
        </div>
        <div className="detail-actions">
          <Link href="/audit" className="button secondary">
            {copy.eventDetail.globalAuditLog}
          </Link>
          <Link href="/dashboard" className="button secondary">
            {copy.eventDetail.backToDashboard}
          </Link>
        </div>
      </section>

      <section className="detail-grid">
        <article className="panel">
          <h2>{copy.eventDetail.overview}</h2>
          <dl className="detail-list">
            <div>
              <dt>{copy.eventDetail.status}</dt>
              <dd>
                <span
                  className={
                    displayState === "future" ? "badge" : "badge warning"
                  }
                >
                  {translateEventState(locale, displayState)}
                </span>
              </dd>
            </div>
            <div>
              <dt>{copy.eventDetail.agent}</dt>
              <dd>
                {event.agent ? `${event.agent.name} (${event.agent.slug})` : copy.common.personalOnly}
              </dd>
            </div>
            <div>
              <dt>{copy.eventDetail.starts}</dt>
              <dd>{formatDateTime(event.startAt, event.timezone, intlLocale)}</dd>
            </div>
            <div>
              <dt>{copy.eventDetail.ends}</dt>
              <dd>{formatDateTime(event.endAt, event.timezone, intlLocale)}</dd>
            </div>
            <div>
              <dt>{copy.eventDetail.timezone}</dt>
              <dd>{event.timezone}</dd>
            </div>
            <div>
              <dt>{copy.eventDetail.externalRef}</dt>
              <dd>{event.externalRef ?? copy.eventDetail.none}</dd>
            </div>
            <div>
              <dt>{copy.eventDetail.source}</dt>
              <dd>{event.source}</dd>
            </div>
            <div>
              <dt>{copy.eventDetail.created}</dt>
              <dd>{formatDateTime(event.createdAt, event.timezone, intlLocale)}</dd>
            </div>
            <div>
              <dt>{copy.eventDetail.lastUpdated}</dt>
              <dd>{formatDateTime(event.updatedAt, event.timezone, intlLocale)}</dd>
            </div>
          </dl>
        </article>

        <article className="panel">
          <h2>{copy.eventDetail.editEvent}</h2>
          <EditEventForm
            locale={locale}
            event={{
              id: event.id,
              title: event.title,
              description: event.description,
              startAt: event.startAt.toISOString(),
              endAt: event.endAt.toISOString(),
              timezone: event.timezone,
              externalRef: event.externalRef
            }}
          />

          <h2 className="section-gap">{copy.eventDetail.metadata}</h2>
          {event.metadataJson ? (
            <pre className="json-block">
              {JSON.stringify(event.metadataJson, null, 2)}
            </pre>
          ) : (
            <p className="empty-state">{copy.eventDetail.noMetadata}</p>
          )}
        </article>
      </section>

      <section className="dashboard-grid single-column">
        <article className="panel">
          <h2>{copy.eventDetail.auditTrail}</h2>
          {auditLogs.length ? (
            <div className="audit-stack">
              {auditLogs.map((log) => (
                <div key={log.id} className="audit-row">
                  <div>
                    <strong>{log.action}</strong>
                    <p>
                      {actorLabel(log.actorType, log.agent?.name, copy.common.owner, "agent")} ·{" "}
                      {formatDateTime(log.createdAt, event.timezone, intlLocale)}
                    </p>
                  </div>
                  <div className="audit-payload">
                    {log.payloadJson ? (
                        <pre className="json-inline">
                          {JSON.stringify(log.payloadJson, null, 2)}
                        </pre>
                      ) : (
                      <span className="session-chip">{copy.eventDetail.noPayload}</span>
                      )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="empty-state">{copy.eventDetail.noAuditForEvent}</p>
          )}
        </article>
      </section>
    </main>
  );
}
