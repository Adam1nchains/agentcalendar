import Link from "next/link";
import { RegisterForm } from "@/components/auth/register-form";
import { isPublicRegistrationEnabled } from "@/lib/config";

export default function RegisterPage() {
  const registrationEnabled = isPublicRegistrationEnabled();

  return (
    <main className="auth-shell">
      <section className="auth-card">
        <p className="eyebrow">Human onboarding</p>
        <h1>{registrationEnabled ? "Create your workspace" : "Closed beta access"}</h1>
        {registrationEnabled ? (
          <RegisterForm />
        ) : (
          <>
            <p className="notice">
              Public registration is disabled right now. Use a pre-issued owner
              account for closed testing.
            </p>
            <p className="switch-link">
              Already have a test account?{" "}
              <Link href="/login" className="text-link inline">
                Sign in
              </Link>
            </p>
          </>
        )}
        <Link href="/" className="text-link">
          Back to home
        </Link>
      </section>
    </main>
  );
}
