"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { type Locale, getDictionary } from "@/lib/i18n";

type TimezoneFormProps = {
  locale: Locale;
  currentTimezone: string;
  timezones: string[];
};

export function TimezoneForm({
  locale,
  currentTimezone,
  timezones
}: TimezoneFormProps) {
  const copy = getDictionary(locale);
  const router = useRouter();
  const [timezone, setTimezone] = useState(currentTimezone);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage(null);
    setError(null);
    setIsSubmitting(true);

    const response = await fetch("/api/settings/timezone", {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ timezone })
    });

    setIsSubmitting(false);

    if (!response.ok) {
      setError(copy.settings.timezoneError);
      return;
    }

    setMessage(copy.settings.timezoneUpdated);
    router.refresh();
  }

  return (
    <form className="stack-form" onSubmit={handleSubmit}>
      <label>
        {copy.settings.timezone}
        <select
          name="timezone"
          value={timezone}
          onChange={(event) => setTimezone(event.target.value)}
        >
          {timezones.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
      </label>
      <p className="field-help">{copy.settings.timezoneHelp}</p>
      {message ? <p className="notice success compact-notice">{message}</p> : null}
      {error ? <p className="notice error compact-notice">{error}</p> : null}
      <button type="submit" className="button secondary" disabled={isSubmitting}>
        {isSubmitting ? copy.settings.updatingTimezone : copy.settings.updateTimezone}
      </button>
    </form>
  );
}
