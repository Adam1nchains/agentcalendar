import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireUserSession } from "@/lib/auth";
import { getCurrentLocale } from "@/lib/i18n-server";
import { getDictionary, getIntlLocale } from "@/lib/i18n";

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

function targetHref(targetType: string, targetId: string): `/events/${string}` | null {
  if (targetType === "event") {
    return `/events/${targetId}`;
  }

  return null;
}

export default async function AuditPage() {
  const session = await requireUserSession();
  const locale = await getCurrentLocale();
  const copy = getDictionary(locale);
  const intlLocale = getIntlLocale(locale);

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
  const loginLogs = await prisma.loginLog.findMany({
    where: {
      OR: [
        { userId: session.user.id },
        { email: session.user.email.toLowerCase() }
      ]
    },
    orderBy: {
      createdAt: "desc"
    },
    take: 20
  });

  return (
    <main className="detail-shell">
      <section className="detail-header">
        <div>
          <p className="eyebrow">{copy.audit.eyebrow}</p>
          <h1>{copy.audit.title}</h1>
          <p className="lede">{copy.audit.lede}</p>
        </div>
        <Link href="/dashboard" className="button secondary">
          {copy.audit.backToDashboard}
        </Link>
      </section>

      <section className="dashboard-grid single-column">
        <article className="panel">
          <h2>{copy.audit.recentActions}</h2>
          {logs.length ? (
            <div className="audit-stack">
              {logs.map((log) => {
                const href = targetHref(log.targetType, log.targetId);

                return (
                  <div key={log.id} className="audit-row">
                    <div>
                      <strong>{log.action}</strong>
                      <p>
                        {actorLabel(log.actorType, log.agent?.name, copy.common.owner, "agent")} ·{" "}
                        {formatDateTime(log.createdAt, session.user.timezone, intlLocale)}
                      </p>
                      <p>
                        {copy.audit.target}: {log.targetType}
                        {href ? (
                          <>
                            {" "}
                            ·{" "}
                            <Link href={href} className="text-link inline">
                              {copy.audit.openTarget}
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
                        <span className="session-chip">{copy.audit.noPayload}</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="empty-state">{copy.audit.noRecords}</p>
          )}
        </article>

        <article className="panel">
          <h2>{copy.audit.recentLogins}</h2>
          {loginLogs.length ? (
            <div className="audit-stack">
              {loginLogs.map((log) => (
                <div key={log.id} className="audit-row">
                  <div>
                    <strong>
                      {log.outcome === "success"
                        ? copy.audit.loginSuccess
                        : copy.audit.loginFailure}
                    </strong>
                    <p>{formatDateTime(log.createdAt, session.user.timezone, intlLocale)}</p>
                    <p>
                      {copy.audit.loginReason}: {log.reason ?? copy.audit.unknown}
                    </p>
                  </div>
                  <div className="audit-payload">
                    <dl className="login-log-meta">
                      <div>
                        <dt>{copy.login.email}</dt>
                        <dd>{log.email}</dd>
                      </div>
                      <div>
                        <dt>{copy.audit.ipAddress}</dt>
                        <dd>{log.ipAddress ?? copy.audit.unknown}</dd>
                      </div>
                      <div>
                        <dt>{copy.audit.userAgent}</dt>
                        <dd>{log.userAgent ?? copy.audit.unknown}</dd>
                      </div>
                    </dl>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="empty-state">{copy.audit.noLoginRecords}</p>
          )}
        </article>
      </section>
    </main>
  );
}
