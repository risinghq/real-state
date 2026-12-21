// A saved search in words, for the account page and the alert email. Pure, so
// bun scripts can use it.
import { fill, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { parseSearch } from "@/lib/listing-search";

export const categoryLabels = (t: Dictionary) => ({
  residential: t.nav.residential,
  luxury: t.nav.luxury,
  apartment: t.nav.apartments,
  office: t.nav.offices,
});

export function describeSearch(
  query: string,
  locale: Locale,
  t: Dictionary,
): string {
  const search = parseSearch(new URLSearchParams(query));
  return [
    search.q && `“${search.q}”`,
    search.operation && t.property.operation[search.operation],
    search.category && categoryLabels(t)[search.category],
    search.district,
    search.beds && fill(t.account.searchBeds, { count: search.beds }),
    search.baths && fill(t.account.searchBaths, { count: search.baths }),
    search.area &&
      fill(t.account.searchArea, { area: search.area.toLocaleString(locale) }),
    search.min &&
      fill(t.account.searchMin, { price: search.min.toLocaleString(locale) }),
    search.max &&
      fill(t.account.searchMax, { price: search.max.toLocaleString(locale) }),
  ]
    .filter(Boolean)
    .join(" · ");
}
