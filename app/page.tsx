import Link from "next/link";
import { getUserSession } from "@/lib/auth";
import { isPublicRegistrationEnabled } from "@/lib/config";
import { getCurrentLocale } from "@/lib/i18n-server";
import { getDictionary, getIntlLocale } from "@/lib/i18n";

export default async function HomePage() {
  const session = await getUserSession();
  const registrationEnabled = isPublicRegistrationEnabled();
  const locale = await getCurrentLocale();
  const copy = getDictionary(locale);
  const intlLocale = getIntlLocale(locale);
  const previewWeekdays = Array.from({ length: 7 }, (_, index) =>
    new Intl.DateTimeFormat(intlLocale, { weekday: "short" }).format(
      new Date(Date.UTC(2026, 2, 9 + index))
    )
  );

  return (
    <main className="shell home-shell">
      <section className="hero hero-split">
        <div className="hero-copy">
          <p className="eyebrow">{copy.home.eyebrow}</p>
          <h1>{copy.home.title}</h1>
          <p className="lede">{copy.home.lede}</p>
          <div className="actions">
            {session?.user ? (
              <>
                <Link href="/dashboard" className="button primary">
                  {copy.home.openDashboard}
                </Link>
                <Link href="/audit" className="button secondary">
                  {copy.common.auditLog}
                </Link>
                {session.user.role === "super_admin" ? (
                  <Link href="/admin" className="button secondary">
                    {copy.common.adminConsole}
                  </Link>
                ) : null}
              </>
            ) : (
              <>
                <Link href="/login" className="button primary">
                  {copy.home.humanLogin}
                </Link>
                {registrationEnabled ? (
                  <Link href="/register" className="button secondary">
                    {copy.home.createOwnerAccount}
                  </Link>
                ) : null}
              </>
            )}
          </div>
          {!session?.user && !registrationEnabled ? (
            <p className="inline-note">{copy.home.closedBetaNote}</p>
          ) : null}
        </div>

        <div className="hero-preview">
          <div className="preview-window">
            <div className="preview-toolbar">
              <span />
              <span />
              <span />
            </div>
            <div className="preview-layout">
              <aside className="preview-sidebar">
                <div className="preview-badge">{copy.common.owner}</div>
                <div className="preview-sidebar-card">
                  <strong>openclaw</strong>
                  <p>{copy.home.previewPrimaryAgentMeta}</p>
                </div>
                <div className="preview-sidebar-card muted">
                  <strong>secondary-agent</strong>
                  <p>{copy.home.previewSecondaryAgentMeta}</p>
                </div>
              </aside>
              <div className="preview-calendar">
                <div className="preview-weekdays">
                  {previewWeekdays.map((label) => (
                    <span key={label}>{label}</span>
                  ))}
                </div>
                <div className="preview-grid">
                  {Array.from({ length: 14 }, (_, index) => (
                    <div key={index} className="preview-cell">
                      <em>{index + 10}</em>
                      {index === 3 ? (
                        <div className="preview-pill teal">{copy.home.previewPlanningDraft}</div>
                      ) : null}
                      {index === 8 ? (
                        <div className="preview-pill amber">{copy.home.previewOwnerReview}</div>
                      ) : null}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="card-grid feature-grid-strong">
        {copy.home.features.map((item) => (
          <article key={item.title} className="card feature-card">
            <p className="eyebrow subtle">{copy.home.featureEyebrow}</p>
            <h2>{item.title}</h2>
            <p>{item.body}</p>
          </article>
        ))}
      </section>

      <section className="milestone-strip">
        {copy.home.checkpoints.map((checkpoint) => (
          <div key={checkpoint} className="milestone-chip">
            {checkpoint}
          </div>
        ))}
      </section>
    </main>
  );
}
