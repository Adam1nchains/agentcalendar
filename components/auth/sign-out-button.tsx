import { type Locale, getDictionary } from "@/lib/i18n";

type SignOutButtonProps = {
  locale: Locale;
  compact?: boolean;
};

export function SignOutButton({ locale, compact = false }: SignOutButtonProps) {
  const copy = getDictionary(locale);

  return (
    <form action="/api/logout" method="post">
      <button
        type="submit"
        className={compact ? "button secondary button-compact" : "button secondary"}
      >
        {copy.common.signOut}
      </button>
    </form>
  );
}
