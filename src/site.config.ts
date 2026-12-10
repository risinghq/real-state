// What a company edits to make this template its own.
export const site = {
  name: "Homely",
  // Public address, used in the sitemap.
  url: "https://example.com",
  // The first language is the default. With only one, URLs have no prefix.
  locales: ["es", "en"],
  // Number and date formatting for each language.
  intlLocale: { es: "es-US", en: "en-US" },
  currency: "USD",
  phone: "+1-212-456-7890",
  email: "hello@homely.com",
  address: "20 S Aurora Ave, Miami",
  // Only the networks with a URL are shown.
  socials: {
    Facebook: "",
    Instagram: "",
    X: "",
  },
  // Property slugs from src/content/properties.ts.
  heroProperty: "royal-orchid-villas",
  featuredProperty: "modern-luxe-villa",
} as const;
