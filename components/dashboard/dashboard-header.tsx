import Image from "next/image";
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
    <>
      <section className="dashboard-topbar">
        <div className="dashboard-title-group">
          <div className="dashboard-logo-wrap">
            <Image
              src="/logo.jpg"
              alt="AgentCalendar logo"
              width={88}
              height={88}
              className="dashboard-logo"
              priority
            />
          </div>
          <div>
            <p className="eyebrow">{copy.dashboard.eyebrow}</p>
            <h1>{copy.dashboard.title}</h1>
            <p className="lede">{copy.dashboard.signedInAs(email)}</p>
          </div>
        </div>
      </section>

      <div className="dashboard-quickbar">
        {role === "super_admin" ? (
          <Link href="/admin" className="button secondary button-compact">
            {copy.common.adminConsole}
          </Link>
        ) : null}
        <Link href="/audit" className="button secondary button-compact">
          {copy.common.auditLog}
        </Link>
        <div className="session-chip">{timezone}</div>
        <SignOutButton locale={locale} compact />
      </div>
    </>
  );
}
