import type { Metadata } from "next";
import { getCurrentLocale } from "@/lib/i18n-server";
import { LanguageSwitcher } from "@/components/shared/language-switcher";
import "./globals.css";

export const metadata: Metadata = {
  title: "AgentCalendar",
  description: "Agent-first calendar for humans supervising AI agents."
};

export default async function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  const locale = await getCurrentLocale();

  return (
    <html lang={locale === "zh" ? "zh-CN" : "en"}>
      <body>
        <LanguageSwitcher locale={locale} />
        {children}
      </body>
    </html>
  );
}
