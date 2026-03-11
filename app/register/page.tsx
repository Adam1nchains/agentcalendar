import Link from "next/link";
import { RegisterForm } from "@/components/auth/register-form";
import { isPublicRegistrationEnabled } from "@/lib/config";
import { getCurrentLocale } from "@/lib/i18n-server";
import { getDictionary } from "@/lib/i18n";

export default async function RegisterPage() {
  const registrationEnabled = isPublicRegistrationEnabled();
  const locale = await getCurrentLocale();
  const copy = getDictionary(locale);

  return (
    <main className="auth-shell">
      <section className="auth-card">
        <p className="eyebrow">{copy.register.eyebrow}</p>
        <h1>{registrationEnabled ? copy.register.titleOpen : copy.register.titleClosed}</h1>
        {registrationEnabled ? (
          <RegisterForm locale={locale} />
        ) : (
          <>
            <p className="notice">{copy.register.closedNote}</p>
            <p className="switch-link">
              {copy.register.alreadyHaveTestAccount}{" "}
              <Link href="/login" className="text-link inline">
                {copy.register.signIn}
              </Link>
            </p>
          </>
        )}
        <Link href="/" className="text-link">
          {copy.common.backToHome}
        </Link>
      </section>
    </main>
  );
}
