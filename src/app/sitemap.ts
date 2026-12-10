import type { MetadataRoute } from "next";

import { getPostSlugs } from "@/components/utils/markdown";
import { defaultLocale, localePath, locales } from "@/i18n/config";
import { getListings } from "@/lib/listings";
import { site } from "@/site.config";

const pages = [
  "/",
  "/properties",
  "/residential-homes",
  "/luxury-villa",
  "/apartments",
  "/office-spaces",
  "/blogs",
  "/contactus",
  "/privacy",
  "/cookies",
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const paths = [
    ...pages,
    ...(await getListings()).map(({ slug }) => `/properties/${slug}`),
    // Every language has the same posts.
    ...getPostSlugs(defaultLocale).map((slug) => `/blogs/${slug}`),
  ];

  return paths.flatMap((path) => {
    const url = (locale: (typeof locales)[number]) =>
      new URL(localePath(locale, path), site.url).href;
    const languages = Object.fromEntries(
      locales.map((locale) => [locale, url(locale)]),
    );
    return locales.map((locale) => ({
      url: url(locale),
      alternates: { languages },
    }));
  });
}
