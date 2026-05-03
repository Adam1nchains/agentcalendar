import Link from "next/link";
import { LoginForm } from "@/components/auth/login-form";
import { isPublicRegistrationEnabled } from "@/lib/config";
import { getCurrentLocale } from "@/lib/i18n-server";
import { getDictionary } from "@/lib/i18n";

type LoginPageProps = {
  searchParams?: Promise<{
    registered?: string;
    error?: string;
  }>;
};

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const params = await searchParams;
  const registrationEnabled = isPublicRegistrationEnabled();
  const locale = await getCurrentLocale();
  const copy = getDictionary(locale);

  return (
    <main className="auth-shell">
      <section className="auth-card">
        <p className="eyebrow">{copy.login.eyebrow}</p>
        <h1>{copy.login.title}</h1>
        <LoginForm
          locale={locale}
          error={params?.error}
          registered={params?.registered === "1"}
          registrationMode={registrationEnabled ? "open" : "preview"}
        />
        <Link href="/" className="text-link">
          {copy.common.backToHome}
        </Link>
      </section>
    </main>
  );
}
