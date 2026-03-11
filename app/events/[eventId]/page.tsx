import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireUserSession } from "@/lib/auth";
import { EditEventForm } from "@/components/events/edit-event-form";

type EventDetailPageProps = {
  params: Promise<{
    eventId: string;
  }>;
};

function formatDateTime(value: Date, timezone: string) {
  return new Intl.DateTimeFormat("en-SG", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: timezone
  }).format(value);
}

function actorLabel(actorType: "human" | "agent", agentName?: string) {
  if (actorType === "human") {
    return "owner";
  }

  return agentName ?? "agent";
}

export default async function EventDetailPage({
  params
}: EventDetailPageProps) {
  const session = await requireUserSession();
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
          <p className="eyebrow">Event detail</p>
          <h1>{event.title}</h1>
          <p className="lede">
            {event.agent
              ? `Agent ${event.agent.name} scheduled this item.`
              : "This is a personal owner event without agent assignment."}{" "}
            This page shows the complete event payload and the recent audit trail.
          </p>
        </div>
        <div className="detail-actions">
          <Link href="/audit" className="button secondary">
            Global audit log
          </Link>
          <Link href="/dashboard" className="button secondary">
            Back to dashboard
          </Link>
        </div>
      </section>

      <section className="detail-grid">
        <article className="panel">
          <h2>Overview</h2>
          <dl className="detail-list">
            <div>
              <dt>Status</dt>
              <dd>
                <span
                  className={
                    event.status === "scheduled" ? "badge" : "badge warning"
                  }
                >
                  {event.status}
                </span>
              </dd>
            </div>
            <div>
              <dt>Agent</dt>
              <dd>
                {event.agent ? `${event.agent.name} (${event.agent.slug})` : "Personal only"}
              </dd>
            </div>
            <div>
              <dt>Starts</dt>
              <dd>{formatDateTime(event.startAt, event.timezone)}</dd>
            </div>
            <div>
              <dt>Ends</dt>
              <dd>{formatDateTime(event.endAt, event.timezone)}</dd>
            </div>
            <div>
              <dt>Timezone</dt>
              <dd>{event.timezone}</dd>
            </div>
            <div>
              <dt>External ref</dt>
              <dd>{event.externalRef ?? "None"}</dd>
            </div>
            <div>
              <dt>Source</dt>
              <dd>{event.source}</dd>
            </div>
            <div>
              <dt>Created</dt>
              <dd>{formatDateTime(event.createdAt, event.timezone)}</dd>
            </div>
            <div>
              <dt>Last updated</dt>
              <dd>{formatDateTime(event.updatedAt, event.timezone)}</dd>
            </div>
          </dl>
        </article>

        <article className="panel">
          <h2>Edit event</h2>
          <EditEventForm
            event={{
              id: event.id,
              title: event.title,
              description: event.description,
              startAt: event.startAt.toISOString(),
              endAt: event.endAt.toISOString(),
              timezone: event.timezone,
              externalRef: event.externalRef,
              status: event.status
            }}
          />

          <h2 className="section-gap">Metadata</h2>
          {event.metadataJson ? (
            <pre className="json-block">
              {JSON.stringify(event.metadataJson, null, 2)}
            </pre>
          ) : (
            <p className="empty-state">No metadata attached.</p>
          )}
        </article>
      </section>

      <section className="dashboard-grid single-column">
        <article className="panel">
          <h2>Audit trail</h2>
          {auditLogs.length ? (
            <div className="audit-stack">
              {auditLogs.map((log) => (
                <div key={log.id} className="audit-row">
                  <div>
                    <strong>{log.action}</strong>
                    <p>
                      {actorLabel(log.actorType, log.agent?.name)} ·{" "}
                      {formatDateTime(log.createdAt, event.timezone)}
                    </p>
                  </div>
                  <div className="audit-payload">
                    {log.payloadJson ? (
                      <pre className="json-inline">
                        {JSON.stringify(log.payloadJson, null, 2)}
                      </pre>
                    ) : (
                      <span className="session-chip">no payload</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="empty-state">No audit entries found for this event.</p>
          )}
        </article>
      </section>
    </main>
  );
}
