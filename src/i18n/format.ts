import { site } from "@/site.config";

import type { Locale } from "./config";

export function formatPrice(
  locale: Locale,
  amount: number,
  currency: string = site.currency,
): string {
  return new Intl.NumberFormat(site.intlLocale[locale], {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDate(locale: Locale, isoDate: string): string {
  return new Intl.DateTimeFormat(site.intlLocale[locale], {
    dateStyle: "medium",
    timeZone: "UTC",
  }).format(new Date(isoDate));
}
