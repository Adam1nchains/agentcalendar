import Link from "next/link";
import { SignOutButton } from "@/components/auth/sign-out-button";
import { type Locale, getDictionary } from "@/lib/i18n";

type DashboardHeaderProps = {
  locale: Locale;
  email: string;
  timezone: string;
  role: string;
};

export function DashboardHeader({
  locale,
  email,
  timezone,
  role
}: DashboardHeaderProps) {
  const copy = getDictionary(locale);

  return (
    <section className="dashboard-topbar">
      <div className="dashboard-title-group">
        <div className="dashboard-title-content">
          <div className="dashboard-kicker-row">
            <p className="eyebrow">{copy.dashboard.eyebrow}</p>
            <span>{copy.dashboard.demoVersion}</span>
          </div>
          <div className="dashboard-title-row">
            <h1>{copy.dashboard.title}</h1>
            <p className="lede">{copy.dashboard.signedInAs(email)}</p>
          </div>
        </div>
      </div>

      <div className="dashboard-quickbar">
        {role === "super_admin" ? (
          <Link href="/admin" className="button secondary button-compact">
            {copy.common.adminConsole}
          </Link>
        ) : null}
        <div className="session-chip">{timezone}</div>
        <Link href="/settings" className="button secondary button-compact">
          {copy.common.settings}
        </Link>
        <SignOutButton locale={locale} compact />
      </div>
    </section>
  );
}
