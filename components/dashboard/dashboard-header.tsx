import Link from "next/link";
import { NotificationBell } from "@/components/dashboard/notification-bell";
import { SignOutButton } from "@/components/auth/sign-out-button";
import { type Locale, getDictionary } from "@/lib/i18n";

type DashboardHeaderProps = {
  locale: Locale;
  displayName: string;
  role: string;
  isSidebarCollapsed: boolean;
  onToggleSidebar: () => void;
};

export function DashboardHeader({
  locale,
  displayName,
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
        <div className="dashboard-user-label">{displayName}</div>
        <NotificationBell locale={locale} />
        <Link
          href="/settings"
          className="button secondary button-compact topbar-icon-button"
          aria-label={copy.common.settings}
          title={copy.common.settings}
        >
          <svg aria-hidden="true" viewBox="0 0 24 24">
            <path d="M12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7Z" />
            <path d="M19.4 15a1.8 1.8 0 0 0 .36 1.98l.05.05a2.1 2.1 0 0 1-2.97 2.97l-.05-.05a1.8 1.8 0 0 0-1.98-.36 1.8 1.8 0 0 0-1.1 1.66V21a2.1 2.1 0 0 1-4.2 0v-.08a1.8 1.8 0 0 0-1.1-1.66 1.8 1.8 0 0 0-1.98.36l-.05.05a2.1 2.1 0 1 1-2.97-2.97l.05-.05A1.8 1.8 0 0 0 4.6 15a1.8 1.8 0 0 0-1.66-1.1H2.8a2.1 2.1 0 1 1 0-4.2h.14A1.8 1.8 0 0 0 4.6 8.6a1.8 1.8 0 0 0-.36-1.98l-.05-.05A2.1 2.1 0 1 1 7.16 3.6l.05.05a1.8 1.8 0 0 0 1.98.36A1.8 1.8 0 0 0 10.3 2.35V2.1a2.1 2.1 0 0 1 4.2 0v.25A1.8 1.8 0 0 0 15.6 4a1.8 1.8 0 0 0 1.98-.36l.05-.05a2.1 2.1 0 0 1 2.97 2.97l-.05.05a1.8 1.8 0 0 0-.36 1.98 1.8 1.8 0 0 0 1.66 1.1h.05a2.1 2.1 0 0 1 0 4.2h-.05A1.8 1.8 0 0 0 19.4 15Z" />
          </svg>
          <span className="sr-only">{copy.common.settings}</span>
        </Link>
        <SignOutButton locale={locale} compact iconOnly />
      </div>
    </header>
  );
}
