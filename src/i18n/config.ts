import { site } from "@/site.config";

// Every language with a translation. `locales` holds the enabled ones.
export type Locale = keyof typeof site.intlLocale;

export const locales: readonly Locale[] = site.locales;
export const defaultLocale: Locale = site.locales[0];
export const LOCALE_COOKIE = "locale";

export function isLocale(value: unknown): value is Locale {
  return locales.some((locale) => locale === value);
}

// Has a translation, whether or not it is enabled.
export function isTranslated(value: unknown): value is Locale {
  return typeof value === "string" && Object.hasOwn(site.intlLocale, value);
}

// A site with one language has no language in its URLs.
export function localePath(locale: Locale, path: string): string {
  if (locales.length === 1) return path;
  return path === "/" ? `/${locale}` : `/${locale}${path}`;
}

// The path without its language. The server renders a one-language site under
// the internal prefixed path while the browser shows the unprefixed one.
export function stripLocale(pathname: string): string {
  const [, first, ...rest] = pathname.split("/");
  return isLocale(first) ? `/${rest.join("/")}` : pathname;
}

// The saved choice wins over the browser's languages, in their listed order.
export function preferredLocale(
  saved: string | undefined,
  acceptLanguage: string | null,
): Locale {
  if (isLocale(saved)) return saved;

  const accepted = (acceptLanguage ?? "")
    .split(",")
    .map((part) => {
      const [tag = "", ...params] = part.trim().split(";");
      const quality = params.find((param) => param.trim().startsWith("q="));
      return {
        language: tag.split("-")[0]?.toLowerCase(),
        quality: quality ? Number(quality.trim().slice(2)) : 1,
      };
    })
    .filter(({ quality }) => quality > 0)
    .toSorted((a, b) => b.quality - a.quality);

  for (const { language } of accepted) {
    if (isLocale(language)) return language;
  }
  return defaultLocale;
}

export function fill(
  template: string,
  values: Record<string, string | number>,
): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) =>
    key in values ? String(values[key]) : match,
  );
}
