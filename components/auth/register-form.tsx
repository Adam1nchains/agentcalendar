"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import { type Locale, getDictionary } from "@/lib/i18n";

type RegisterFormProps = {
  locale: Locale;
};

export function RegisterForm({ locale }: RegisterFormProps) {
  const router = useRouter();
  const [timezone, setTimezone] = useState("Asia/Singapore");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const copy = getDictionary(locale);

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

    const response = await fetch("/api/register", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        email,
        password,
        timezone
      })
    });

    const payload = (await response.json().catch(() => null)) as
      | { error?: string }
      | null;

    if (!response.ok) {
      setIsSubmitting(false);
      setError(payload?.error ?? copy.register.createError);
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
