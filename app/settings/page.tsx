import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireUserSession } from "@/lib/auth";
import { getCurrentLocale } from "@/lib/i18n-server";
import { getDictionary, getIntlLocale } from "@/lib/i18n";
import { getAgentApiHost } from "@/lib/config";
import { getSuggestedTimezones } from "@/lib/timezone";
import { TimezoneForm } from "@/components/settings/timezone-form";
import { PasswordForm } from "@/components/settings/password-form";
import { ProfileForm } from "@/components/settings/profile-form";

function formatDateTime(value: Date, timezone: string, locale: string) {
  return new Intl.DateTimeFormat(locale, {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: timezone
  }).format(value);
}

function getAgentApiBaseUrl() {
  const host = getAgentApiHost();

  if (!host) {
    return "https://api.agentcalendar.net";
  }

  return host.startsWith("http://") || host.startsWith("https://")
    ? host
    : `https://${host}`;
}

export default async function SettingsPage() {
  const session = await requireUserSession();
  const locale = await getCurrentLocale();
  const copy = getDictionary(locale);
  const intlLocale = getIntlLocale(locale);
  const user = await prisma.user.findUniqueOrThrow({
    where: { id: session.user.id },
    select: {
      name: true,
      email: true,
      timezone: true,
      role: true,
      status: true,
      passwordHash: true,
      createdAt: true
    }
  });
  const apiBaseUrl = getAgentApiBaseUrl();
  const quickstartUrl = `${apiBaseUrl}/api/agent/quickstart`;
  const timezones = getSuggestedTimezones(user.timezone);
  const displayName = user.name?.trim() || "User";

  return (
    <main className="detail-shell settings-shell">
      <section className="detail-header settings-header">
        <div>
          <p className="eyebrow">{copy.settings.eyebrow}</p>
          <h1>{copy.settings.title}</h1>
          <p className="lede">{copy.settings.lede}</p>
        </div>
        <Link href="/dashboard" className="button secondary">
          {copy.settings.backToDashboard}
        </Link>
      </section>

      <section className="settings-grid">
        <article className="panel settings-card">
          <div className="panel-heading">
            <div>
              <p className="eyebrow subtle">{copy.settings.account}</p>
              <h2>{copy.settings.account}</h2>
            </div>
            {user.passwordHash ? (
              <span className="session-chip">{copy.settings.passwordAccount}</span>
            ) : null}
          </div>
          <dl className="settings-list">
            <div>
              <dt>{copy.settings.displayName}</dt>
              <dd>{displayName}</dd>
            </div>
            <div>
              <dt>{copy.settings.email}</dt>
              <dd>{user.email}</dd>
            </div>
            <div>
              <dt>{copy.settings.role}</dt>
              <dd>{user.role}</dd>
            </div>
            <div>
              <dt>{copy.settings.status}</dt>
              <dd>{user.status}</dd>
            </div>
            <div>
              <dt>{copy.settings.created}</dt>
              <dd>{formatDateTime(user.createdAt, user.timezone, intlLocale)}</dd>
            </div>
          </dl>
          <ProfileForm locale={locale} currentName={displayName} />
        </article>

        <article className="panel settings-card">
          <div className="panel-heading">
            <div>
              <p className="eyebrow subtle">{copy.settings.preferences}</p>
              <h2>{copy.settings.timezone}</h2>
            </div>
          </div>
          <TimezoneForm
            locale={locale}
            currentTimezone={user.timezone}
            timezones={timezones}
          />
        </article>

        <article className="panel settings-card">
          <div className="panel-heading">
            <div>
              <p className="eyebrow subtle">{copy.settings.security}</p>
              <h2>{copy.settings.password}</h2>
            </div>
          </div>
          <PasswordForm locale={locale} />
        </article>

        <article className="panel settings-card">
          <div className="panel-heading">
            <div>
              <p className="eyebrow subtle">{copy.settings.activity}</p>
              <h2>{copy.settings.activity}</h2>
            </div>
          </div>
          <p className="empty-state">{copy.settings.activityBody}</p>
          <Link href="/audit" className="button secondary button-block">
            {copy.settings.openAuditLog}
          </Link>
        </article>

        <article className="panel settings-card settings-card-wide">
          <div className="panel-heading">
            <div>
              <p className="eyebrow subtle">{copy.settings.agentApi}</p>
              <h2>{copy.settings.agentApi}</h2>
            </div>
          </div>
          <p className="empty-state">{copy.settings.agentApiBody}</p>
          <dl className="settings-list settings-list-code">
            <div>
              <dt>{copy.settings.apiBaseUrl}</dt>
              <dd>{apiBaseUrl}</dd>
            </div>
            <div>
              <dt>{copy.settings.quickstartUrl}</dt>
              <dd>{quickstartUrl}</dd>
            </div>
          </dl>
        </article>
      </section>
    </main>
  );
}
