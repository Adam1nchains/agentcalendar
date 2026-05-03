"use client";

import { FormEvent, useState } from "react";
import { type Locale, getDictionary } from "@/lib/i18n";
import { type PasswordPolicyViolation } from "@/lib/password-policy";

type PasswordFormProps = {
  locale: Locale;
};

type PasswordErrorPayload = {
  code?:
    | "rate_limited"
    | "invalid_fields"
    | "password_unavailable"
    | "invalid_current_password"
    | "weak_password";
  error?: string;
  violations?: PasswordPolicyViolation[];
};

export function PasswordForm({ locale }: PasswordFormProps) {
  const copy = getDictionary(locale);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  function getErrorMessage(payload: PasswordErrorPayload | null) {
    if (payload?.code === "invalid_current_password") {
      return copy.settings.invalidCurrentPassword;
    }

    if (payload?.code === "weak_password") {
      const details = (payload.violations ?? [])
        .map((violation) => copy.register.passwordViolations[violation])
        .filter(Boolean);

      return details.length
        ? `${copy.register.passwordPolicyError} ${details.join(" ")}`
        : copy.register.passwordPolicyError;
    }

    return payload?.error ?? copy.settings.passwordError;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage(null);
    setError(null);

    const form = event.currentTarget;
    const formData = new FormData(form);
    const currentPassword = String(formData.get("currentPassword") ?? "");
    const newPassword = String(formData.get("newPassword") ?? "");
    const confirmPassword = String(formData.get("confirmPassword") ?? "");

    if (newPassword !== confirmPassword) {
      setError(copy.settings.passwordMismatch);
      return;
    }

    setIsSubmitting(true);

    const response = await fetch("/api/settings/password", {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ currentPassword, newPassword })
    });
    const payload = (await response.json().catch(() => null)) as
      | PasswordErrorPayload
      | null;

    setIsSubmitting(false);

    if (!response.ok) {
      setError(getErrorMessage(payload));
      return;
    }

    form.reset();
    setMessage(copy.settings.passwordUpdated);
  }

  return (
    <form className="stack-form" onSubmit={handleSubmit}>
      <label>
        {copy.settings.currentPassword}
        <input
          type="password"
          name="currentPassword"
          placeholder={copy.settings.currentPasswordPlaceholder}
          autoComplete="current-password"
          required
        />
      </label>
      <label>
        {copy.settings.newPassword}
        <input
          type="password"
          name="newPassword"
          placeholder={copy.settings.newPasswordPlaceholder}
          autoComplete="new-password"
          minLength={14}
          required
        />
      </label>
      <label>
        {copy.settings.confirmPassword}
        <input
          type="password"
          name="confirmPassword"
          placeholder={copy.settings.confirmPasswordPlaceholder}
          autoComplete="new-password"
          minLength={14}
          required
        />
      </label>
      {message ? <p className="notice success compact-notice">{message}</p> : null}
      {error ? <p className="notice error compact-notice">{error}</p> : null}
      <button type="submit" className="button secondary" disabled={isSubmitting}>
        {isSubmitting ? copy.settings.updatingPassword : copy.settings.updatePassword}
      </button>
    </form>
  );
}
