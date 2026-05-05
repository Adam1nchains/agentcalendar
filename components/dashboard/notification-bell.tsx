"use client";

import { useEffect, useMemo, useState } from "react";
import type { CalendarEventDetail } from "@/components/dashboard/calendar-model";
import { OPEN_DASHBOARD_EVENT } from "@/components/dashboard/upcoming-events-list";
import { type Locale, getDictionary, getIntlLocale } from "@/lib/i18n";

type NotificationItem = {
  id: string;
  title: string;
  body: string | null;
  dueAt: string;
  readAt: string | null;
  event: CalendarEventDetail | null;
};

type NotificationResponse = {
  notifications?: NotificationItem[];
};

type NotificationBellProps = {
  locale: Locale;
};

async function fetchNotifications() {
  const response = await fetch("/api/notifications", { cache: "no-store" });

  if (!response.ok) {
    return [];
  }

  const payload = (await response.json().catch(() => null)) as NotificationResponse | null;
  return payload?.notifications ?? [];
}

async function markNotificationsRead(notificationIds?: string[]) {
  await fetch("/api/notifications", {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(notificationIds ? { notificationIds } : { all: true })
  });
}

export function NotificationBell({ locale }: NotificationBellProps) {
  const copy = getDictionary(locale);
  const intlLocale = getIntlLocale(locale);
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const unreadCount = useMemo(
    () => notifications.filter((notification) => !notification.readAt).length,
    [notifications]
  );

  async function refreshNotifications() {
    setNotifications(await fetchNotifications());
  }

  useEffect(() => {
    void refreshNotifications();
  }, []);

  async function handleToggle() {
    const nextOpen = !isOpen;
    setIsOpen(nextOpen);

    if (nextOpen) {
      await refreshNotifications();
    }
  }

  async function handleMarkAllRead() {
    await markNotificationsRead();
    setNotifications((current) =>
      current.map((notification) => ({
        ...notification,
        readAt: notification.readAt ?? new Date().toISOString()
      }))
    );
  }

  async function handleOpenNotification(notification: NotificationItem) {
    if (!notification.readAt) {
      await markNotificationsRead([notification.id]);
      setNotifications((current) =>
        current.map((item) =>
          item.id === notification.id
            ? { ...item, readAt: new Date().toISOString() }
            : item
        )
      );
    }

    if (notification.event) {
      window.dispatchEvent(
        new CustomEvent<CalendarEventDetail>(OPEN_DASHBOARD_EVENT, {
          detail: notification.event
        })
      );
      setIsOpen(false);
    }
  }

  return (
    <div className="notification-shell">
      <button
        type="button"
        className="button secondary button-compact topbar-icon-button notification-trigger"
        aria-label={copy.common.notifications}
        aria-expanded={isOpen}
        onClick={handleToggle}
        title={copy.common.notifications}
      >
        <svg aria-hidden="true" viewBox="0 0 24 24">
          <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9Z" />
          <path d="M10 21h4" />
        </svg>
        {unreadCount ? <span className="notification-badge">{unreadCount}</span> : null}
        <span className="sr-only">{copy.common.notifications}</span>
      </button>

      {isOpen ? (
        <div className="notification-panel" role="dialog" aria-label={copy.notifications.title}>
          <div className="notification-panel-header">
            <div>
              <h2>{copy.notifications.title}</h2>
              <p>{copy.notifications.unread(unreadCount)}</p>
            </div>
            {unreadCount ? (
              <button type="button" className="text-button" onClick={handleMarkAllRead}>
                {copy.notifications.markAllRead}
              </button>
            ) : null}
          </div>

          {notifications.length ? (
            <ul className="notification-list">
              {notifications.map((notification) => {
                const dueAt = new Date(notification.dueAt);

                return (
                  <li key={notification.id}>
                    <button
                      type="button"
                      className={notification.readAt ? "notification-row" : "notification-row is-unread"}
                      onClick={() => handleOpenNotification(notification)}
                    >
                      <span className="notification-dot" aria-hidden="true" />
                      <span className="notification-content">
                        <span className="notification-title">{notification.title}</span>
                        <span className="notification-body">
                          {notification.body ?? copy.notifications.reminder}
                        </span>
                        <span className="notification-time">
                          {new Intl.DateTimeFormat(intlLocale, {
                            month: "short",
                            day: "numeric",
                            hour: "2-digit",
                            minute: "2-digit"
                          }).format(dueAt)}
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="notification-empty">{copy.notifications.empty}</p>
          )}
        </div>
      ) : null}
    </div>
  );
}
