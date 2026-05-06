import Link from "next/link";
import { AuthModeTabs } from "@/components/auth/auth-mode-tabs";
import { RegisterForm } from "@/components/auth/register-form";
import { getCurrentLocale } from "@/lib/i18n-server";
import { getDictionary } from "@/lib/i18n";

export const dynamic = "force-dynamic";

export default async function RegisterPage() {
  const locale = await getCurrentLocale();
  const copy = getDictionary(locale);
  const turnstileSiteKey =
    process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim() ?? "";

  return (
    <main className="auth-shell">
      <section className="auth-card">
        <AuthModeTabs locale={locale} active="register" />
        <p className="eyebrow">{copy.register.eyebrow}</p>
        <h1>{copy.register.title}</h1>
        <RegisterForm locale={locale} turnstileSiteKey={turnstileSiteKey} />
        <Link href="/" className="text-link">
          {copy.common.backToHome}
        </Link>
      </section>
    </main>
  );
}
