import Link from "next/link";
import { AuthModeTabs } from "@/components/auth/auth-mode-tabs";
import { LoginForm } from "@/components/auth/login-form";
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
  const locale = await getCurrentLocale();
  const copy = getDictionary(locale);

  return (
    <main className="auth-shell">
      <section className="auth-card">
        <AuthModeTabs locale={locale} active="login" />
        <p className="eyebrow">{copy.login.eyebrow}</p>
        <h1>{copy.login.title}</h1>
        <LoginForm
          locale={locale}
          error={params?.error}
          registered={params?.registered === "1"}
        />
        <Link href="/" className="text-link">
          {copy.common.backToHome}
        </Link>
      </section>
    </main>
  );
}
