import type { Metadata } from "next";

import TextPage from "@/components/shared/TextPage";
import { locales } from "@/i18n/config";
import { getI18n } from "@/i18n/server";
import { pageMetadata } from "@/lib/metadata";

export async function generateMetadata(): Promise<Metadata> {
  const { locale, t } = await getI18n();
  return pageMetadata({
    locale,
    path: "/cookies",
    title: t.cookies.title,
    description: t.cookies.intro,
  });
}

export default async function CookiesPage() {
  const { t } = await getI18n();
  const { intro, title, language, theme, favorites, signIn, analytics, map } =
    t.cookies;
  // A site with one language sets no language cookie.
  const sections = [
    ...(locales.length > 1 ? [language] : []),
    theme,
    favorites,
    signIn,
    analytics,
    map,
  ];

  return (
    <TextPage
      title={title}
      intro={intro}
      badge={t.footer.legalBadge}
      sections={sections}
    />
  );
}
