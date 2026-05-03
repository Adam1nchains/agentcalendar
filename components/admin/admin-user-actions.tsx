"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { type Locale, getDictionary } from "@/lib/i18n";

type AdminUserActionsProps = {
  locale: Locale;
  userId: string;
  userEmail: string;
  status: "active" | "disabled";
  isSelf: boolean;
};

export function AdminUserActions({
  locale,
  userId,
  userEmail,
  status,
  isSelf
}: AdminUserActionsProps) {
  const router = useRouter();
  const copy = getDictionary(locale);
  const [isUpdating, setIsUpdating] = useState(false);
  const [isResetting, setIsResetting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [temporaryPassword, setTemporaryPassword] = useState<string | null>(null);

  async function updateStatus(nextStatus: "active" | "disabled") {
    if (isSelf) {
      setError(copy.admin.selfActionBlocked);
      return;
    }

    setError(null);
    setTemporaryPassword(null);
    setIsUpdating(true);

    const response = await fetch(`/api/admin/users/${userId}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ status: nextStatus })
    });

    setIsUpdating(false);

    if (!response.ok) {
      const payload = (await response.json().catch(() => null)) as { error?: string } | null;
      setError(payload?.error ?? copy.admin.adminActionError);
      return;
    }

    router.refresh();
  }

  async function resetPassword() {
    if (isSelf) {
      setError(copy.admin.selfActionBlocked);
      return;
    }

    setError(null);
    setTemporaryPassword(null);
    setIsResetting(true);

    const response = await fetch(`/api/admin/users/${userId}/reset-password`, {
      method: "POST"
    });

    const payload = (await response.json().catch(() => null)) as
      | { temporaryPassword?: string; error?: string }
      | null;

    setIsResetting(false);

    if (!response.ok || !payload?.temporaryPassword) {
      setError(payload?.error ?? copy.admin.adminActionError);
      return;
    }

    setTemporaryPassword(payload.temporaryPassword);
    router.refresh();
  }

  const nextStatus = status === "active" ? "disabled" : "active";
  const statusActionLabel =
    status === "active" ? copy.admin.disableUser : copy.admin.enableUser;

  return (
    <div className="admin-user-actions" aria-label={`Admin actions for ${userEmail}`}>
      <div className="admin-action-row">
        <button
          type="button"
          className="button secondary button-compact"
          disabled={isSelf || isUpdating}
          onClick={() => updateStatus(nextStatus)}
        >
          {isUpdating ? copy.admin.updatingUser : statusActionLabel}
        </button>
        <button
          type="button"
          className="button secondary button-compact"
          disabled={isSelf || isResetting}
          onClick={resetPassword}
        >
          {isResetting ? copy.admin.resettingPassword : copy.admin.resetPassword}
        </button>
      </div>
      {error ? <p className="notice error compact-notice">{error}</p> : null}
      {temporaryPassword ? (
        <div className="admin-temp-password">
          <strong>{copy.admin.tempPasswordReady}</strong>
          <code>{temporaryPassword}</code>
          <p>{copy.admin.tempPasswordHelp}</p>
        </div>
      ) : null}
    </div>
  );
}
