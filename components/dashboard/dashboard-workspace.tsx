"use client";

import { useEffect, useState, type ReactNode } from "react";
import { DashboardHeader } from "@/components/dashboard/dashboard-header";
import { type Locale } from "@/lib/i18n";

type DashboardWorkspaceProps = {
  locale: Locale;
  displayName: string;
  timezone: string;
  role: string;
  sidebar: ReactNode;
  children: ReactNode;
};

const SIDEBAR_STORAGE_KEY = "agentcalendar:sidebar-collapsed";

export function DashboardWorkspace({
  locale,
  displayName,
  timezone,
  role,
  sidebar,
  children
}: DashboardWorkspaceProps) {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  useEffect(() => {
    try {
      setIsSidebarCollapsed(
        window.localStorage.getItem(SIDEBAR_STORAGE_KEY) === "true"
      );
    } catch {
      setIsSidebarCollapsed(false);
    }
  }, []);

  function toggleSidebar() {
    setIsSidebarCollapsed((current) => {
      const next = !current;
      try {
        window.localStorage.setItem(SIDEBAR_STORAGE_KEY, String(next));
      } catch {
        // The UI should still work if browser storage is unavailable.
      }
      return next;
    });
  }

  return (
    <main
      className={[
        "dashboard-shell",
        "dashboard-stage",
        isSidebarCollapsed ? "is-sidebar-collapsed" : ""
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <DashboardHeader
        locale={locale}
        displayName={displayName}
        timezone={timezone}
        role={role}
        isSidebarCollapsed={isSidebarCollapsed}
        onToggleSidebar={toggleSidebar}
      />

      <section className="dashboard-layout">
        {sidebar}
        <div className="dashboard-main">{children}</div>
      </section>
    </main>
  );
}
