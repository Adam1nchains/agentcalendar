import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireUserSession } from "@/lib/auth";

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

function targetHref(targetType: string, targetId: string): `/events/${string}` | null {
  if (targetType === "event") {
    return `/events/${targetId}`;
  }

  return null;
}

export default async function AuditPage() {
  const session = await requireUserSession();

  const logs = await prisma.auditLog.findMany({
    where: {
      userId: session.user.id
    },
    orderBy: {
      createdAt: "desc"
    },
    take: 50,
    include: {
      agent: {
        select: {
          name: true,
          slug: true
        }
      }
    }
  });

  return (
    <main className="detail-shell">
      <section className="detail-header">
        <div>
          <p className="eyebrow">Audit log</p>
          <h1>Owner activity timeline</h1>
          <p className="lede">
            Review the latest owner and agent actions across events, keys, and
            agent controls.
          </p>
        </div>
        <Link href="/dashboard" className="button secondary">
          Back to dashboard
        </Link>
      </section>

      <section className="dashboard-grid single-column">
        <article className="panel">
          <h2>Recent actions</h2>
          {logs.length ? (
            <div className="audit-stack">
              {logs.map((log) => {
                const href = targetHref(log.targetType, log.targetId);

                return (
                  <div key={log.id} className="audit-row">
                    <div>
                      <strong>{log.action}</strong>
                      <p>
                        {actorLabel(log.actorType, log.agent?.name)} ·{" "}
                        {formatDateTime(log.createdAt, session.user.timezone)}
                      </p>
                      <p>
                        target: {log.targetType}
                        {href ? (
                          <>
                            {" "}
                            ·{" "}
                            <Link href={href} className="text-link inline">
                              open target
                            </Link>
                          </>
                        ) : null}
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
                );
              })}
            </div>
          ) : (
            <p className="empty-state">No audit records yet.</p>
          )}
        </article>
      </section>
    </main>
  );
}
