"use client";

import Link from "next/link";
import Script from "next/script";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import { type Locale, getDictionary } from "@/lib/i18n";
import { type PasswordPolicyViolation } from "@/lib/password-policy";

type RegisterFormProps = {
  locale: Locale;
  turnstileSiteKey?: string;
};

export function RegisterForm({
  locale,
  turnstileSiteKey = ""
}: RegisterFormProps) {
  const router = useRouter();
  const [timezone, setTimezone] = useState("Asia/Singapore");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const copy = getDictionary(locale);

  function getRegistrationErrorMessage(payload: RegisterErrorPayload | null) {
    if (!payload?.code) {
      return payload?.error ?? copy.register.createError;
    }

    if (payload.code === "weak_password") {
      const violations = payload.violations ?? [];
      const details = violations
        .map((violation) => copy.register.passwordViolations[violation])
        .filter(Boolean);

      return details.length
        ? `${copy.register.passwordPolicyError} ${details.join(" ")}`
        : copy.register.passwordPolicyError;
    }

    return copy.register.errors[payload.code] ?? copy.register.createError;
  }

  useEffect(() => {
    const detectedTimezone = Intl.DateTimeFormat().resolvedOptions().timeZone;

    if (detectedTimezone) {
      setTimezone(detectedTimezone);
    }
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setIsSubmitting(true);

    const formData = new FormData(event.currentTarget);
    const email = String(formData.get("email") ?? "");
    const password = String(formData.get("password") ?? "");
    const timezone = String(formData.get("timezone") ?? "Asia/Singapore");
    const turnstileToken = String(formData.get("cf-turnstile-response") ?? "");

    const response = await fetch("/api/register", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        email,
        password,
        timezone,
        turnstileToken
      })
    });

    const payload = (await response.json().catch(() => null)) as
      | RegisterErrorPayload
      | null;

    if (!response.ok) {
      setIsSubmitting(false);
      setError(getRegistrationErrorMessage(payload));
      return;
    }

    setIsSubmitting(false);
    router.push("/login?registered=1");
    router.refresh();
  }

  return (
    <>
      {error ? <p className="notice error">{error}</p> : null}
      <form className="auth-form" onSubmit={handleSubmit}>
        <label>
          {copy.register.email}
          <input
            type="email"
            name="email"
            placeholder={copy.register.emailPlaceholder}
            autoComplete="email"
            required
          />
        </label>
        <label>
          {copy.register.password}
          <input
            type="password"
            name="password"
            placeholder={copy.register.passwordPlaceholder}
            autoComplete="new-password"
            minLength={14}
            required
          />
          <span className="field-help">{copy.register.passwordHelp}</span>
        </label>
        <input type="hidden" name="timezone" value={timezone} />
        {turnstileSiteKey ? (
          <div className="turnstile-box">
            <Script
              src="https://challenges.cloudflare.com/turnstile/v0/api.js"
              strategy="afterInteractive"
              async
              defer
            />
            <div
              className="cf-turnstile"
              data-sitekey={turnstileSiteKey}
              data-theme="light"
              data-size="flexible"
            />
          </div>
        ) : null}
        <button type="submit" className="button primary" disabled={isSubmitting}>
          {isSubmitting ? copy.register.submitLoading : copy.register.submit}
        </button>
      </form>
      <p className="inline-note">{copy.register.note}</p>
      <p className="switch-link">
        {copy.register.alreadyRegistered}{" "}
        <Link href="/login" className="text-link inline">
          {copy.register.signIn}
        </Link>
      </p>
    </>
  );
}

type RegisterErrorCode =
  | "rate_limited"
  | "registration_unavailable"
  | "invalid_fields"
  | "weak_password"
  | "turnstile_failed"
  | "duplicate_email"
  | "create_failed";

type RegisterErrorPayload = {
  code?: RegisterErrorCode;
  error?: string;
  violations?: PasswordPolicyViolation[];
};
