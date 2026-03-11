"use client";

import { LOCALE_COOKIE, type Locale, getDictionary } from "@/lib/i18n";

type LanguageSwitcherProps = {
  locale: Locale;
};

export function LanguageSwitcher({ locale }: LanguageSwitcherProps) {
  const copy = getDictionary(locale).common;

  function setLocale(nextLocale: Locale) {
    document.cookie = `${LOCALE_COOKIE}=${nextLocale}; path=/; max-age=31536000; samesite=lax`;
    window.location.reload();
  }

  return (
    <div className="language-switcher" aria-label={copy.language}>
      <button
        type="button"
        className={locale === "en" ? "language-chip is-active" : "language-chip"}
        onClick={() => setLocale("en")}
      >
        {copy.english}
      </button>
      <button
        type="button"
        className={locale === "zh" ? "language-chip is-active" : "language-chip"}
        onClick={() => setLocale("zh")}
      >
        {copy.chinese}
      </button>
    </div>
  );
}
