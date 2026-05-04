import Link from "next/link";
import { SignOutButton } from "@/components/auth/sign-out-button";
import { type Locale, getDictionary } from "@/lib/i18n";

type DashboardHeaderProps = {
  locale: Locale;
  displayName: string;
  timezone: string;
  role: string;
  isSidebarCollapsed: boolean;
  onToggleSidebar: () => void;
};

export function DashboardHeader({
  locale,
  displayName,
  timezone,
  role,
  isSidebarCollapsed,
  onToggleSidebar
}: DashboardHeaderProps) {
  const copy = getDictionary(locale);

  return (
    <header className="dashboard-topbar">
      <div className="dashboard-title-group">
        <button
          type="button"
          className="dashboard-menu-button"
          aria-label={
            isSidebarCollapsed
              ? copy.dashboard.expandSidebar
              : copy.dashboard.collapseSidebar
          }
          aria-pressed={isSidebarCollapsed}
          onClick={onToggleSidebar}
        >
          <span />
          <span />
          <span />
        </button>
        <div className="dashboard-title-content">
          <div className="dashboard-title-row">
            <h1>{copy.dashboard.title}</h1>
            <span className="dashboard-demo-chip">{copy.dashboard.demoVersion}</span>
          </div>
        </div>
      </div>

      <div className="dashboard-quickbar">
        {role === "super_admin" ? (
          <Link href="/admin" className="button secondary button-compact">
            {copy.common.adminConsole}
          </Link>
        ) : null}
        <div className="session-plain">{displayName}</div>
        <div className="session-chip">{timezone}</div>
        <Link href="/settings" className="button secondary button-compact">
          {copy.common.settings}
        </Link>
        <SignOutButton locale={locale} compact />
      </div>
    </header>
  );
}
