import Link from "next/link";
import { type Locale, getDictionary } from "@/lib/i18n";

type LoginFormProps = {
  locale: Locale;
  error?: string;
  registered?: boolean;
  registrationMode?: "open" | "preview";
};

export function LoginForm({
  locale,
  error,
  registered = false,
  registrationMode = "preview"
}: LoginFormProps) {
  const copy = getDictionary(locale);
  const registrationIsOpen = registrationMode === "open";
  const errorMessages: Record<string, string> = {
    CredentialsSignin: copy.login.errorCredentials,
    default: copy.login.errorDefault
  };

  return (
    <>
      {registered ? (
        <p className="notice success">{copy.login.registrationSuccess}</p>
      ) : null}
      {error ? (
        <p className="notice error">
          {errorMessages[error] ?? errorMessages.default}
        </p>
      ) : null}
      <form className="auth-form" method="post" action="/api/login">
        <input type="hidden" name="callbackUrl" value="/dashboard" />
        <label>
          {copy.login.email}
          <input
            type="email"
            name="email"
            placeholder={copy.login.emailPlaceholder}
            autoComplete="email"
            required
          />
        </label>
        <label>
          {copy.login.password}
          <input
            type="password"
            name="password"
            placeholder={copy.login.passwordPlaceholder}
            autoComplete="current-password"
            minLength={12}
            required
          />
        </label>
        <button type="submit" className="button primary">
          {copy.login.submit}
        </button>
      </form>
      <p className="inline-note">{copy.login.googleNote}</p>
      <p className="switch-link">
        {registrationIsOpen
          ? copy.login.registrationEnabledPrompt
          : copy.login.registrationPreviewPrompt}{" "}
        <Link href="/register" className="text-link inline">
          {registrationIsOpen ? copy.login.createOne : copy.login.previewRegistration}
        </Link>
      </p>
      {!registrationIsOpen ? (
        <p className="inline-note">{copy.login.closedBetaPrompt}</p>
      ) : null}
    </>
  );
}
