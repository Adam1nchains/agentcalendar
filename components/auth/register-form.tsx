"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";

export function RegisterForm() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    setError(null);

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
      setError(payload?.error ?? "Unable to create account.");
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
          Email
          <input
            type="email"
            name="email"
            placeholder="owner@agentcalendar.net"
            autoComplete="email"
            required
          />
        </label>
        <label>
          Password
          <input
            type="password"
            name="password"
            placeholder="Use 12+ characters"
            autoComplete="new-password"
            minLength={12}
            required
          />
        </label>
        <label>
          Workspace timezone
          <input
            type="text"
            name="timezone"
            defaultValue="Asia/Singapore"
            autoComplete="off"
            required
          />
        </label>
        <button type="submit" className="button primary" disabled={isSubmitting}>
          {isSubmitting ? "Creating account..." : "Create account"}
        </button>
      </form>
      <p className="inline-note">
        Password accounts ship first. Google one-tap can be layered onto this
        user model later.
      </p>
      <p className="switch-link">
        Already registered?{" "}
        <Link href="/login" className="text-link inline">
          Sign in
        </Link>
      </p>
    </>
  );
}
