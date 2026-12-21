// What a company edits to make this template its own.

type Legal = Record<
  "owner" | "taxId" | "agentRegistration" | "complaintsBookUrl",
  string
>;

// The footer and the privacy notice show these. A blank value is left out.
const legal: Legal = {
  // Company or person responsible. Blank means `name`.
  owner: "",
  taxId: "",
  // Number in the official registry of real estate agents, where one exists.
  agentRegistration: "",
  // Address of the company's complaints book, where the law asks for one.
  complaintsBookUrl: "",
};

export const site = {
  legal,
  name: "Homely",
  // Public address, used in the sitemap, link previews and structured data.
  url: "https://tucasapropia-hazel.vercel.app",
  // The first language is the default. With only one, URLs have no prefix.
  locales: ["es", "en"],
  // Number and date formatting for each language.
  intlLocale: { es: "es-US", en: "en-US" },
  currency: "USD",
  phone: "+1-212-456-7890",
  email: "hello@homely.com",
  // Country code and number, digits only. Blank hides the WhatsApp button.
  whatsapp: "12124567890",
  address: "20 S Aurora Ave, Miami",
  // Only the networks with a URL are shown.
  socials: {
    Facebook: "",
    Instagram: "",
    X: "",
  },
} as const;
