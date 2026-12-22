import type { Metadata } from "next";
import { notFound } from "next/navigation";

import AgentPhoto from "@/components/Agents/AgentPhoto";
import JsonLd from "@/components/shared/JsonLd";
import PropertyGrid from "@/components/shared/PropertyGrid";
import { fill } from "@/i18n/config";
import { getI18n } from "@/i18n/server";
import { agentDescription, agentJsonLd, agentPath } from "@/lib/agent-share";
import { getAgent, getAgents } from "@/lib/agents";
import { getCompany } from "@/lib/company";
import { whatsappUrl } from "@/lib/contact";
import { getListings } from "@/lib/listings";
import { pageMetadata } from "@/lib/metadata";

type AgentProps = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return (await getAgents()).map(({ slug }) => ({ slug }));
}

export async function generateMetadata({
  params,
}: AgentProps): Promise<Metadata> {
  const agent = await getAgent((await params).slug);
  if (!agent) return {};
  const { locale, t } = await getI18n();
  return pageMetadata({
    locale,
    path: agentPath(agent),
    title: agent.name,
    description: agentDescription(locale, t, agent, await getCompany()),
  });
}

export default async function AgentPage({ params }: AgentProps) {
  const agent = await getAgent((await params).slug);
  if (!agent) notFound();

  const { locale, t } = await getI18n();
  const listings = (await getListings()).filter(
    ({ agentId }) => agentId === agent.id,
  );
  const company = await getCompany();
  const number = agent.whatsapp ?? company.whatsapp;
  const message = fill(t.agent.whatsappMessage, { name: agent.name });

  return (
    <main>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ProfilePage",
          mainEntity: agentJsonLd(locale, agent, company),
        }}
      />
      <section className="pt-44! pb-20!">
        <div className="max-w-8xl container mx-auto px-5 2xl:px-0">
          <div className="flex flex-col gap-8 sm:flex-row sm:items-start sm:gap-12">
            <AgentPhoto
              agent={agent}
              size={192}
              className="size-32 text-4xl sm:size-48 sm:text-5xl"
            />
            <div>
              <h1 className="text-dark text-4xl font-medium tracking-tight text-balance md:text-5xl dark:text-white">
                {agent.name}
              </h1>
              <p className="text-muted mt-4 max-w-2xl text-lg whitespace-pre-line">
                {agentDescription(locale, t, agent, company)}
              </p>
              <div className="mt-8 flex flex-wrap gap-4">
                <a
                  href={`tel:${agent.phone}`}
                  className="button-primary rounded-full px-8 py-4 text-base tabular-nums"
                >
                  {agent.phone}
                </a>
                {number && (
                  <a
                    href={whatsappUrl(number, message)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="button-outline rounded-full px-8 py-4 text-base"
                  >
                    {t.property.whatsapp}
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
      {listings.length > 0 && (
        <section className="pt-0!">
          <div className="max-w-8xl container mx-auto px-5 2xl:px-0">
            <h2 className="text-dark mb-10 text-3xl font-medium text-balance dark:text-white">
              {fill(t.agent.listings, { name: agent.name })}
            </h2>
            <PropertyGrid properties={listings} />
          </div>
        </section>
      )}
    </main>
  );
}
