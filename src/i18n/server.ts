import "server-only";
import { notFound } from "next/navigation";
import { lang } from "next/root-params";

import { isLocale } from "./config";
import { getDictionary } from "./dictionaries";

// For Server Components under app/[lang].
export async function getI18n() {
  const locale = await lang();
  if (!isLocale(locale)) notFound();
  return { locale, t: getDictionary(locale) };
}
