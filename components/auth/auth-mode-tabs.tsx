import Link from "next/link";
import { type Locale, getDictionary } from "@/lib/i18n";

type AuthModeTabsProps = {
  locale: Locale;
  active: "login" | "register";
};

export function AuthModeTabs({ locale, active }: AuthModeTabsProps) {
  const copy = getDictionary(locale);

  return (
    <nav className="auth-mode-tabs" aria-label={copy.authTabs.label}>
      <Link
        href="/login"
        className={active === "login" ? "is-active" : undefined}
        aria-current={active === "login" ? "page" : undefined}
      >
        {copy.authTabs.signIn}
      </Link>
      <Link
        href="/register"
        className={active === "register" ? "is-active" : undefined}
        aria-current={active === "register" ? "page" : undefined}
      >
        {copy.authTabs.createAccount}
      </Link>
    </nav>
  );
}
