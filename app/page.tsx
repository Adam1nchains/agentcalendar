import Image from "next/image";
import Link from "next/link";
import { getUserSession } from "@/lib/auth";
import { getCurrentLocale } from "@/lib/i18n-server";
import { getDictionary } from "@/lib/i18n";

export default async function HomePage() {
  const session = await getUserSession();
  const locale = await getCurrentLocale();
  const copy = getDictionary(locale);

  return (
    <main className="shell home-shell">
      <section className="hero hero-split">
        <div className="hero-copy">
          <div className="home-demo-row">
            <p className="eyebrow">{copy.home.eyebrow}</p>
            <span className="home-demo-chip">{copy.dashboard.demoVersion}</span>
          </div>
          <h1>{copy.home.title}</h1>
          <p className="lede">{copy.home.lede}</p>
          <div className="actions">
            {session?.user ? (
              <>
                <Link href="/dashboard" className="button primary">
                  {copy.home.openDashboard}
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
                <Link href="/register" className="button secondary">
                  {copy.home.createOwnerAccount}
                </Link>
              </>
            )}
          </div>
        </div>

        <div className="hero-preview">
          <Image
            className="hero-illustration"
            src="/hero-agent-calendar.svg"
            alt="AI agents coordinating schedule cards on a shared calendar"
            width={720}
            height={560}
            priority
          />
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
