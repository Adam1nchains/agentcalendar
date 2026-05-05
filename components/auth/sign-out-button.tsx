import { type Locale, getDictionary } from "@/lib/i18n";

type SignOutButtonProps = {
  locale: Locale;
  compact?: boolean;
  iconOnly?: boolean;
};

export function SignOutButton({
  locale,
  compact = false,
  iconOnly = false
}: SignOutButtonProps) {
  const copy = getDictionary(locale);

  return (
    <form action="/api/logout" method="post">
      <button
        type="submit"
        className={[
          compact ? "button secondary button-compact" : "button secondary",
          iconOnly ? "topbar-icon-button" : ""
        ]
          .filter(Boolean)
          .join(" ")}
        aria-label={iconOnly ? copy.common.signOut : undefined}
        title={iconOnly ? copy.common.signOut : undefined}
      >
        {iconOnly ? (
          <>
            <svg aria-hidden="true" viewBox="0 0 24 24">
              <path d="M10 4H6.5A2.5 2.5 0 0 0 4 6.5v11A2.5 2.5 0 0 0 6.5 20H10" />
              <path d="M15 7l5 5-5 5" />
              <path d="M20 12H9" />
            </svg>
            <span className="sr-only">{copy.common.signOut}</span>
          </>
        ) : (
          copy.common.signOut
        )}
      </button>
    </form>
  );
}
