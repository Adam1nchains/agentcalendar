import type { Locale } from "@/lib/i18n";

export async function getCurrentLocale(): Promise<Locale> {
  // Demo mode is intentionally English-only until bilingual QA is prioritized.
  return "en";
}
