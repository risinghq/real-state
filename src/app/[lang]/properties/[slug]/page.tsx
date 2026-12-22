import {
  AirVent,
  ArrowUpDown,
  Car,
  ExternalLink,
  MapPin,
  Play,
  ShieldCheck,
  Sofa,
  Sun,
  Trees,
  Waves,
} from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import AgentPhoto from "@/components/Agents/AgentPhoto";
import ContactForm from "@/components/Contact/ContactForm";
import FavoriteButton from "@/components/Favorites/FavoriteButton";
import LazyPlaceMap from "@/components/Listings/LazyPlaceMap";
import PhotoGallery from "@/components/Listings/PhotoGallery";
import EmbedOnRequest from "@/components/shared/EmbedOnRequest";
import EnergyRating from "@/components/shared/EnergyRating";
import JsonLd from "@/components/shared/JsonLd";
import PropertyGrid from "@/components/shared/PropertyGrid";
import { fill, localePath } from "@/i18n/config";
import { formatPrice } from "@/i18n/format";
import { getI18n } from "@/i18n/server";
import { agentPath } from "@/lib/agent-share";
import { getAgentById } from "@/lib/agents";
import { getCompany } from "@/lib/company";
import { whatsappUrl } from "@/lib/contact";
import {
  listingBadge,
  listingLocation,
  listingPrice,
  pricePerArea,
  similarListings,
} from "@/lib/listing";
import { listingMedia } from "@/lib/listing-media";
import {
  listingDescription,
  listingImageUrl,
  listingJsonLd,
} from "@/lib/listing-share";
import { getListing, getListings } from "@/lib/listings";
import { googleMapEmbed, mapLinks } from "@/lib/map-links";
import { pageMetadata } from "@/lib/metadata";

type PropertyProps = { params: Promise<{ slug: string }> };

const featureIcons = {
  pool: Waves,
  parking: Car,
  garden: Trees,
  terrace: Sun,
  security: ShieldCheck,
  elevator: ArrowUpDown,
  furnished: Sofa,
  airConditioning: AirVent,
};

export async function generateStaticParams() {
  return (await getListings()).map(({ slug }) => ({ slug }));
}

export async function generateMetadata({
  params,
}: PropertyProps): Promise<Metadata> {
  const property = await getListing((await params).slug);
  if (!property) return {};
  const { locale, t } = await getI18n();
  return pageMetadata({
    locale,
    path: `/properties/${property.slug}`,
    title: property.name,
    description: listingDescription(locale, t, property),
    image: {
      url: listingImageUrl(locale, t, property, await getCompany()),
      alt: `${property.name}, ${listingLocation(property)}`,
    },
  });
}

export default async function PropertyPage({ params }: PropertyProps) {
  const property = await getListing((await params).slug);
  if (!property) notFound();

  const { locale, t } = await getI18n();
  const { name, beds, baths, area, images, operation, reference } = property;
  const location = listingLocation(property);
  const agent = await getAgentById(property.agentId);
  const company = await getCompany();
  const number = agent?.whatsapp ?? company.whatsapp;
  const media = property.video ? listingMedia(property.video) : null;
  const message = fill(t.property.whatsappMessage, { name, reference });
  const description = listingDescription(locale, t, property);
  const perArea = pricePerArea(locale, t, property);
  const similar = similarListings(property, await getListings());
  const facts = [
    { label: t.common.bedrooms, value: beds },
    { label: t.common.bathrooms, value: baths },
    { label: t.common.area, value: `${area} m²` },
  ];

  return (
    <main>
      <JsonLd data={listingJsonLd(locale, t, property, company, agent)} />
      <section className="pt-44! pb-20">
        <div className="max-w-8xl container mx-auto px-5 2xl:px-0">
          <div className="grid grid-cols-12 items-end gap-6">
            <div className="col-span-12 lg:col-span-8">
              <p className="text-link mb-2 text-base font-medium">
                {listingBadge(t, property)} ·{" "}
                {fill(t.property.reference, { reference })}
              </p>
              <h1 className="lg:text-52 text-40 text-dark font-semibold text-balance dark:text-white">
                {name}
              </h1>
              <p className="text-muted text-xm flex items-center gap-2.5">
                <MapPin size={24} aria-hidden="true" />
                {location}
              </p>
              <EnergyRating
                listing={property}
                t={t.property}
                className="text-dark/70 mt-2 text-base dark:text-white/70"
              />
            </div>
            <dl className="col-span-12 flex divide-x divide-black/10 lg:col-span-4 lg:justify-end dark:divide-white/20">
              {facts.map(({ label, value }) => (
                <div
                  key={label}
                  className="mobile:px-8 flex flex-col-reverse px-3 text-black first:pl-0 dark:text-white"
                >
                  <dt className="text-muted text-sm">{label}</dt>
                  <dd className="text-xm tabular-nums">{value}</dd>
                </div>
              ))}
            </dl>
          </div>
          <PhotoGallery images={images} name={name} t={t.property.gallery} />
          <div className="mt-10 grid grid-cols-12 gap-y-8 lg:gap-x-8">
            <div className="col-span-12 lg:col-span-8">
              <h2 className="text-dark text-xl font-medium dark:text-white">
                {t.property.detailsTitle}
              </h2>
              <p className="text-dark text-xm my-8 max-w-[65ch] text-pretty dark:text-white">
                {description}
              </p>
              {property.features.length > 0 && (
                <div className="border-dark/5 mb-8 border-t pt-8 dark:border-white/15">
                  <h2 className="text-dark text-xl font-medium dark:text-white">
                    {t.property.offersTitle}
                  </h2>
                  <ul className="mt-5 grid grid-cols-2 gap-6 sm:grid-cols-3">
                    {property.features.map((feature) => {
                      const Icon = featureIcons[feature];
                      return (
                        <li
                          key={feature}
                          className="text-dark flex items-center gap-2.5 text-base dark:text-white"
                        >
                          <Icon
                            size={24}
                            className="shrink-0"
                            aria-hidden="true"
                          />
                          {t.property.features[feature]}
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}
              {property.floorPlan && (
                <div className="mb-8">
                  <h2 className="text-dark text-xl font-medium dark:text-white">
                    {t.property.floorPlan}
                  </h2>
                  {/* Plans are drawn in black, so they stay on white. */}
                  <a
                    href={property.floorPlan}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="relative mt-5 block aspect-4/3 overflow-hidden rounded-2xl border border-black/10 bg-white"
                  >
                    <Image
                      src={property.floorPlan}
                      alt={fill(t.property.floorPlanAlt, { name })}
                      fill
                      sizes="(min-width: 1024px) 66vw, 100vw"
                      className="object-contain p-4"
                    />
                  </a>
                </div>
              )}
              {media && (
                <div id="video" className="mb-8 scroll-mt-32">
                  <h2 className="text-dark mb-5 text-xl font-medium dark:text-white">
                    {t.property.media[media.kind].title}
                  </h2>
                  <EmbedOnRequest
                    src={media.src}
                    icon={<Play size={20} aria-hidden="true" />}
                    title={fill(t.property.media[media.kind].name, { name })}
                    show={t.property.media[media.kind].show}
                    notice={fill(t.property.media.notice, {
                      provider: media.provider,
                    })}
                  />
                </div>
              )}
              <h2 className="text-dark text-xl font-medium dark:text-white">
                {t.property.locationTitle}
              </h2>
              <p className="text-muted mt-2 mb-5 text-base">{location}</p>
              {property.position ? (
                <LazyPlaceMap
                  position={property.position}
                  title={fill(t.property.map, { address: location })}
                  failed={t.property.mapFailed}
                  t={t.map}
                />
              ) : (
                <EmbedOnRequest
                  src={googleMapEmbed(location)}
                  icon={<MapPin size={20} aria-hidden="true" />}
                  title={fill(t.property.map, { address: location })}
                  show={t.property.showMap}
                  notice={t.property.mapNotice}
                />
              )}
              <ul className="mt-4 flex flex-wrap gap-x-6">
                {mapLinks(location, property.position).map((link) => (
                  <li key={link.name}>
                    <a
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-dark flex items-center gap-2 py-3 text-base underline-offset-4 hover:underline dark:text-white"
                    >
                      <ExternalLink size={18} aria-hidden="true" />
                      {fill(t.property.openMap, { name: link.name })}
                    </a>
                  </li>
                ))}
              </ul>
              <div id="enquire" className="mt-10 scroll-mt-32">
                <h2 className="text-dark mb-6 text-xl font-medium dark:text-white">
                  {t.property.enquireTitle}
                </h2>
                <ContactForm
                  privacyHref={localePath(locale, "/privacy")}
                  t={t.contact}
                  errors={t.errors}
                  reference={reference}
                  visits={property.status !== "closed"}
                />
              </div>
            </div>
            {/* On a phone the price and contact buttons come first. */}
            <div className="order-first col-span-12 lg:order-none lg:col-span-4">
              <div className="bg-primary/10 relative isolate overflow-hidden rounded-2xl p-8">
                <p className="text-dark text-3xl font-medium tabular-nums dark:text-white">
                  {listingPrice(locale, t, property)}
                </p>
                <p className="text-muted text-sm">
                  {[t.property.priceLabel[operation], perArea]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
                {property.fees && (
                  <p className="text-dark mt-2 text-base tabular-nums dark:text-white">
                    {fill(t.property.fees, {
                      price: formatPrice(
                        locale,
                        property.fees,
                        property.currency ?? undefined,
                      ),
                    })}
                  </p>
                )}
                {agent && (
                  <div className="mt-8 flex items-center gap-4">
                    <AgentPhoto agent={agent} size={64} className="size-16" />
                    <div className="min-w-0">
                      <p className="text-muted text-sm">{t.agent.contact}</p>
                      <Link
                        href={localePath(locale, agentPath(agent))}
                        className="text-dark text-lg font-medium underline-offset-4 hover:underline dark:text-white"
                      >
                        {agent.name}
                      </Link>
                      <a
                        href={`tel:${agent.phone}`}
                        className="text-dark block text-base tabular-nums underline-offset-4 hover:underline dark:text-white"
                      >
                        {agent.phone}
                      </a>
                    </div>
                  </div>
                )}
                <a
                  href="#enquire"
                  className="button-primary mt-8 block w-full rounded-full px-8 py-4 text-center text-base"
                >
                  {t.common.getInTouch}
                </a>
                {number && (
                  <a
                    href={whatsappUrl(number, message)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="button-outline dark:bg-dark mt-4 block w-full rounded-full bg-white px-8 py-4 text-center text-base"
                  >
                    {t.property.whatsapp}
                  </a>
                )}
                {property.video && (
                  <a
                    {...(media
                      ? { href: "#video" }
                      : {
                          href: property.video,
                          target: "_blank",
                          rel: "noopener noreferrer",
                        })}
                    className="text-dark mt-4 flex items-center justify-center gap-2.5 px-8 py-3 text-base underline-offset-4 hover:underline dark:text-white"
                  >
                    <Play size={20} aria-hidden="true" />
                    {t.property.media[media?.kind ?? "video"].link}
                  </a>
                )}
                <FavoriteButton
                  slug={property.slug}
                  text={t.favorites.add}
                  className="text-dark mt-4 w-full px-8 py-3 text-base dark:text-white"
                />
                <Image
                  src="/images/properties/vector.svg"
                  width={200}
                  height={200}
                  alt=""
                  className="absolute top-4 right-0 -z-10 h-auto"
                />
              </div>
            </div>
          </div>
          {similar.length > 0 && (
            <div className="border-dark/5 mt-16 border-t pt-16 dark:border-white/15">
              <h2 className="text-dark mb-8 text-3xl font-medium dark:text-white">
                {t.property.similarTitle}
              </h2>
              <PropertyGrid properties={similar} />
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
