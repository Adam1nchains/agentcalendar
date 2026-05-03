import Link from "next/link";
import { type Locale, getDictionary } from "@/lib/i18n";

type LoginFormProps = {
  locale: Locale;
  error?: string;
  registered?: boolean;
};

export function LoginForm({
  locale,
  error,
  registered = false
}: LoginFormProps) {
  const copy = getDictionary(locale);
  const errorMessages: Record<string, string> = {
    CredentialsSignin: copy.login.errorCredentials,
    rate_limited: copy.login.errorRateLimited,
    account_disabled: copy.login.errorAccountDisabled,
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
        {copy.login.registrationPrompt}{" "}
        <Link href="/register" className="text-link inline">
          {copy.login.createOne}
        </Link>
      </p>
    </>
  );
}
