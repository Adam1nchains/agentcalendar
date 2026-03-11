import Link from "next/link";
import { getUserSession } from "@/lib/auth";
import { isPublicRegistrationEnabled } from "@/lib/config";

const featureCards = [
  {
    title: "Human-owned identity",
    body: "People create the account, provision agents, and keep the authority to revoke access at any time."
  },
  {
    title: "Agent-native scheduling",
    body: "Agents write their own planned work through API keys instead of relying on manual copy-paste from humans."
  },
  {
    title: "Visual oversight",
    body: "A graphical calendar, event detail pages, and a full audit trail keep the owner aware of what the runtime intends to do next."
  }
];

const checkpoints = [
  "Credentials login today, Google sign-in ready later",
  "Portable deployment with Docker and PostgreSQL",
  "Per-agent API keys, revocation, and owner-side event control"
];

export default async function HomePage() {
  const session = await getUserSession();
  const registrationEnabled = isPublicRegistrationEnabled();

  return (
    <main className="shell home-shell">
      <section className="hero hero-split">
        <div className="hero-copy">
          <p className="eyebrow">Portable offline MVP</p>
          <h1>AgentCalendar</h1>
          <p className="lede">
            A supervision layer where humans own the account, agents publish
            their intended work, and the calendar stays visible enough to act on.
          </p>
          <div className="actions">
            {session?.user ? (
              <>
                <Link href="/dashboard" className="button primary">
                  Open dashboard
                </Link>
                <Link href="/audit" className="button secondary">
                  Review audit log
                </Link>
              </>
            ) : (
              <>
                <Link href="/login" className="button primary">
                  Human login
                </Link>
                {registrationEnabled ? (
                  <Link href="/register" className="button secondary">
                    Create owner account
                  </Link>
                ) : null}
              </>
            )}
          </div>
          {!session?.user && !registrationEnabled ? (
            <p className="inline-note">
              Closed beta mode is enabled. New owner accounts are issued manually.
            </p>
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
                <div className="preview-badge">owner</div>
                <div className="preview-sidebar-card">
                  <strong>openclaw</strong>
                  <p>active · 1 live key</p>
                </div>
                <div className="preview-sidebar-card muted">
                  <strong>secondary-agent</strong>
                  <p>disabled · needs rotation</p>
                </div>
              </aside>
              <div className="preview-calendar">
                <div className="preview-weekdays">
                  {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((label) => (
                    <span key={label}>{label}</span>
                  ))}
                </div>
                <div className="preview-grid">
                  {Array.from({ length: 14 }, (_, index) => (
                    <div key={index} className="preview-cell">
                      <em>{index + 10}</em>
                      {index === 3 ? (
                        <div className="preview-pill teal">09:30 Planning draft</div>
                      ) : null}
                      {index === 8 ? (
                        <div className="preview-pill amber">14:00 Owner review</div>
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
        {featureCards.map((item) => (
          <article key={item.title} className="card feature-card">
            <p className="eyebrow subtle">Core capability</p>
            <h2>{item.title}</h2>
            <p>{item.body}</p>
          </article>
        ))}
      </section>

      <section className="milestone-strip">
        {checkpoints.map((checkpoint) => (
          <div key={checkpoint} className="milestone-chip">
            {checkpoint}
          </div>
        ))}
      </section>
    </main>
  );
}
