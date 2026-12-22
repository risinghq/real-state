// How an agent is described outside the site.
import type { Agent, Company } from "@/db/schema";
import { fill, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { pageUrl } from "@/lib/metadata";
import { site } from "@/site.config";

export const agentPath = ({ slug }: Agent) => `/agents/${slug}`;

export const agentDescription = (
  locale: Locale,
  t: Dictionary,
  agent: Agent,
  company: Company,
) =>
  agent.description[locale] ??
  fill(t.agent.defaultDescription, { name: agent.name, site: company.name });

// schema.org data of the person.
export function agentJsonLd(locale: Locale, agent: Agent, company: Company) {
  return {
    "@type": "Person",
    name: agent.name,
    telephone: agent.phone,
    url: pageUrl(locale, agentPath(agent)),
    ...(agent.photo && { image: new URL(agent.photo, site.url).href }),
    worksFor: {
      "@type": "RealEstateAgent",
      name: company.name,
      url: site.url,
    },
  };
}
