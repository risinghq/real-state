// Settings that need a deploy to change. An admin edits the company at
// /dashboard/company.

import type { Company } from "@/db/schema";

// Shown until an admin saves the company at /setup. Peru assigns no number that
// starts with 0, so these reach nobody.
const sampleCompany: Company = {
  name: "Homely",
  logo: "/images/header/dark-logo.svg",
  logoDark: "/images/header/logo.svg",
  phone: "+51 000 000 100",
  email: "hello@homely.com",
  whatsapp: "51000000100",
  address: "Avenida José Larco, Miraflores, Lima",
  owner: null,
  taxId: null,
  agentRegistration: null,
  complaintsBookUrl: null,
  socials: {},
};

export const site = {
  sampleCompany,
  // Public address, used in the sitemap, link previews and structured data.
  url: "https://tucasapropia-hazel.vercel.app",
  // The first language is the default. With only one, URLs have no prefix.
  locales: ["es", "en"],
  // Number and date formatting for each language.
  intlLocale: { es: "es-PE", en: "en-US" },
  currency: "USD",
} as const;
