import { type Locale, getDictionary } from "@/lib/i18n";

type SignOutButtonProps = {
  locale: Locale;
};

export function SignOutButton({ locale }: SignOutButtonProps) {
  const copy = getDictionary(locale);

  return (
    <form action="/api/logout" method="post">
      <button type="submit" className="button secondary">
        {copy.common.signOut}
      </button>
    </form>
  );
}
