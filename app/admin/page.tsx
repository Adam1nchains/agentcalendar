import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireSuperAdminSession } from "@/lib/admin";
import { getCurrentLocale } from "@/lib/i18n-server";
import { getDictionary, getIntlLocale } from "@/lib/i18n";
import { AdminUserActions } from "@/components/admin/admin-user-actions";

function formatDateTime(value: Date, timezone: string, locale: string) {
  return new Intl.DateTimeFormat(locale, {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: timezone
  }).format(value);
}

function formatRole(role: "owner" | "super_admin", copy: ReturnType<typeof getDictionary>) {
  return role === "super_admin" ? copy.admin.superAdminRole : copy.admin.ownerRole;
}

function formatUserStatus(status: "active" | "disabled", copy: ReturnType<typeof getDictionary>) {
  return status === "active" ? copy.admin.activeStatus : copy.admin.disabledStatus;
}

export default async function AdminPage() {
  const session = await requireSuperAdminSession();
  const locale = await getCurrentLocale();
  const copy = getDictionary(locale);
  const intlLocale = getIntlLocale(locale);

  const [userCount, agentCount, eventCount, activeKeyCount, users, loginLogs] =
    await Promise.all([
      prisma.user.count(),
      prisma.agent.count(),
      prisma.event.count({ where: { deletedAt: null } }),
      prisma.apiKey.count({ where: { status: "active" } }),
      prisma.user.findMany({
        orderBy: { createdAt: "desc" },
        take: 20,
        select: {
          id: true,
          email: true,
          role: true,
          status: true,
          timezone: true,
          createdAt: true,
          agents: {
            select: {
              _count: {
                select: {
                  apiKeys: true
                }
              }
            }
          },
          _count: {
            select: {
              agents: true,
              events: true,
              loginLogs: true
            }
          }
        }
      }),
      prisma.loginLog.findMany({
        orderBy: { createdAt: "desc" },
        take: 50,
        include: {
          user: {
            select: {
              email: true,
              role: true
            }
          }
        }
      })
    ]);

  const metrics = [
    { label: copy.admin.totalUsers, value: userCount },
    { label: copy.admin.totalAgents, value: agentCount },
    { label: copy.admin.totalEvents, value: eventCount },
    { label: copy.admin.activeKeys, value: activeKeyCount }
  ];

  return (
    <main className="detail-shell">
      <section className="detail-header">
        <div>
          <p className="eyebrow">{copy.admin.eyebrow}</p>
          <h1>{copy.admin.title}</h1>
          <p className="lede">{copy.admin.lede}</p>
        </div>
        <Link href="/dashboard" className="button secondary">
          {copy.admin.backToDashboard}
        </Link>
      </section>

      <section className="dashboard-grid single-column">
        <article className="panel">
          <div className="panel-heading">
            <div>
              <p className="eyebrow subtle">{copy.admin.systemTotals}</p>
              <h2>{copy.admin.systemTotals}</h2>
            </div>
            <span className="session-chip">{session.user.email}</span>
          </div>
          <div className="admin-metric-grid">
            {metrics.map((metric) => (
              <div key={metric.label} className="admin-metric-card">
                <span>{metric.label}</span>
                <strong>{metric.value}</strong>
              </div>
            ))}
          </div>
        </article>

        <article className="panel">
          <h2>{copy.admin.recentUsers}</h2>
          {users.length ? (
            <div className="admin-record-list">
              {users.map((user) => (
                <div key={user.id} className="admin-record-row">
                  <div>
                    <strong>{user.email}</strong>
                    <p>
                      {copy.admin.role}: {formatRole(user.role, copy)} · {copy.admin.timezone}: {user.timezone}
                    </p>
                    <p>
                      {copy.admin.status}: {formatUserStatus(user.status, copy)}
                    </p>
                    <p>
                      {copy.admin.created}: {formatDateTime(user.createdAt, session.user.timezone, intlLocale)}
                    </p>
                  </div>
                  <div className="admin-record-side">
                    <div className="admin-record-stats">
                      <span>{copy.admin.agents}: {user._count.agents}</span>
                      <span>{copy.admin.events}: {user._count.events}</span>
                      <span>
                        {copy.admin.keys}:{" "}
                        {user.agents.reduce((sum, agent) => sum + agent._count.apiKeys, 0)}
                      </span>
                      <span>{copy.admin.logins}: {user._count.loginLogs}</span>
                    </div>
                    <AdminUserActions
                      locale={locale}
                      userId={user.id}
                      userEmail={user.email}
                      status={user.status}
                      isSelf={user.id === session.user.id}
                    />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="empty-state">{copy.admin.noUsers}</p>
          )}
        </article>

        <article className="panel">
          <h2>{copy.admin.recentPlatformLogins}</h2>
          {loginLogs.length ? (
            <div className="admin-record-list">
              {loginLogs.map((log) => (
                <div key={log.id} className="admin-record-row">
                  <div>
                    <strong>{log.email}</strong>
                    <p>
                      {copy.admin.outcome}: {log.outcome === "success" ? copy.audit.loginSuccess : copy.audit.loginFailure}
                    </p>
                    <p>
                      {copy.admin.reason}: {log.reason ?? copy.audit.unknown} · {formatDateTime(log.createdAt, session.user.timezone, intlLocale)}
                    </p>
                  </div>
                  <div className="admin-record-stats">
                    <span>{log.ipAddress ?? copy.audit.unknown}</span>
                    <span>{log.user?.email ?? copy.audit.unknown}</span>
                    <span>{log.user ? formatRole(log.user.role, copy) : copy.audit.unknown}</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="empty-state">{copy.admin.noLogins}</p>
          )}
        </article>
      </section>
    </main>
  );
}
