"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { type Locale, getDictionary } from "@/lib/i18n";

type ProfileFormProps = {
  locale: Locale;
  currentName: string;
};

export function ProfileForm({ locale, currentName }: ProfileFormProps) {
  const copy = getDictionary(locale);
  const router = useRouter();
  const [name, setName] = useState(currentName);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage(null);
    setError(null);
    setIsSubmitting(true);

    const response = await fetch("/api/settings/profile", {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ name })
    });

    setIsSubmitting(false);

    if (!response.ok) {
      setError(copy.settings.displayNameError);
      return;
    }

    setMessage(copy.settings.displayNameUpdated);
    router.refresh();
  }

  return (
    <form className="stack-form compact-settings-form" onSubmit={handleSubmit}>
      <label>
        {copy.settings.displayName}
        <input
          type="text"
          name="name"
          value={name}
          placeholder="User"
          maxLength={50}
          autoComplete="name"
          onChange={(event) => setName(event.target.value)}
          required
        />
      </label>
      <p className="field-help">{copy.settings.displayNameHelp}</p>
      {message ? <p className="notice success compact-notice">{message}</p> : null}
      {error ? <p className="notice error compact-notice">{error}</p> : null}
      <button type="submit" className="button secondary" disabled={isSubmitting}>
        {isSubmitting ? copy.settings.updatingDisplayName : copy.settings.updateDisplayName}
      </button>
    </form>
  );
}
