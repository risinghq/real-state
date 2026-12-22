// What search engines and link previews read about a page.
import type { Metadata } from "next";

import { defaultLocale, localePath, locales, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { getCompany } from "@/lib/company";
import { site } from "@/site.config";

export const SHARE_IMAGE_SIZE = { width: 1200, height: 630 };

// Search results cut a longer description.
const MAX_DESCRIPTION = 160;

export function clip(text: string, max = MAX_DESCRIPTION): string {
  const line = text.replace(/\s+/g, " ").trim();
  if (line.length <= max) return line;
  const cut = line.slice(0, max);
  const words = cut.slice(0, cut.lastIndexOf(" ")) || cut.slice(0, -1);
  return `${words.replace(/[\s,;:.]+$/, "")}…`;
}

export const pageUrl = (locale: Locale, path: string) =>
  new URL(localePath(locale, path), site.url).href;

// The page's address in each language, and the one for every other language.
export function languageUrls(path: string): Record<string, string> {
  return {
    ...Object.fromEntries(
      locales.map((locale) => [locale, pageUrl(locale, path)]),
    ),
    "x-default": pageUrl(defaultLocale, path),
  };
}

type Page = {
  locale: Locale;
  // Without its language.
  path: string;
  title: string;
  description?: string;
  image?: { url: string; alt: string };
  article?: { publishedTime: string; authors: string[] };
};

// Next replaces the whole `openGraph` object of a layout with the page's, so
// each public page builds all of it here.
export async function pageMetadata({
  locale,
  path,
  title,
  description = getDictionary(locale).meta.description,
  image,
  article,
}: Page): Promise<Metadata> {
  const { name } = await getCompany();
  const shared = image ?? { url: `/share/${locale}/home.jpg`, alt: name };
  const summary = clip(description);
  return {
    title,
    description: summary,
    alternates: {
      canonical: pageUrl(locale, path),
      languages: languageUrls(path),
    },
    openGraph: {
      title,
      description: summary,
      url: pageUrl(locale, path),
      siteName: name,
      locale: site.intlLocale[locale].replace("-", "_"),
      images: [{ ...shared, ...SHARE_IMAGE_SIZE }],
      ...(article ? { type: "article", ...article } : { type: "website" }),
    },
    twitter: { card: "summary_large_image" },
  };
}
