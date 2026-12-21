import type { MetadataRoute } from "next";

import { getPostSlugs } from "@/components/utils/markdown";
import { defaultLocale, locales } from "@/i18n/config";
import { getListings } from "@/lib/listings";
import { languageUrls, pageUrl } from "@/lib/metadata";

const pages = [
  "/",
  "/properties",
  "/residential-homes",
  "/luxury-villa",
  "/apartments",
  "/office-spaces",
  "/blogs",
  "/contactus",
  "/sell",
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
    const languages = languageUrls(path);
    return locales.map((locale) => ({
      url: pageUrl(locale, path),
      alternates: { languages },
    }));
  });
}
