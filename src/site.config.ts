// Settings that need a deploy to change. An admin edits the company at
// /dashboard/company.

import type { Company } from "@/db/schema";

// Shown until an admin saves the company at /setup.
const sampleCompany: Company = {
  name: "Homely",
  logo: "/images/header/dark-logo.svg",
  logoDark: "/images/header/logo.svg",
  phone: "+1-212-456-7890",
  email: "hello@homely.com",
  whatsapp: "12124567890",
  address: "20 S Aurora Ave, Miami",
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
  intlLocale: { es: "es-US", en: "en-US" },
  currency: "USD",
} as const;
