import Link from "next/link";

const errorMessages: Record<string, string> = {
  CredentialsSignin: "Email or password is incorrect.",
  default: "Unable to sign in right now."
};

type LoginFormProps = {
  error?: string;
  registered?: boolean;
  allowRegistration?: boolean;
};

export function LoginForm({
  error,
  registered = false,
  allowRegistration = false
}: LoginFormProps) {
  return (
    <>
      {registered ? (
        <p className="notice success">
          Account created. Sign in with the credentials you just set.
        </p>
      ) : null}
      {error ? (
        <p className="notice error">
          {errorMessages[error] ?? errorMessages.default}
        </p>
      ) : null}
      <form className="auth-form" method="post" action="/api/login">
        <input type="hidden" name="callbackUrl" value="/dashboard" />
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
            placeholder="At least 12 characters"
            autoComplete="current-password"
            minLength={12}
            required
          />
        </label>
        <button type="submit" className="button primary">
          Sign in
        </button>
      </form>
      <p className="inline-note">
        Google sign-in will be added later without replacing this account model.
      </p>
      {allowRegistration ? (
        <p className="switch-link">
          Need an account?{" "}
          <Link href="/register" className="text-link inline">
            Create one
          </Link>
        </p>
      ) : (
        <p className="switch-link">
          Closed beta mode is enabled. Ask the owner for a pre-issued test
          account.
        </p>
      )}
    </>
  );
}
