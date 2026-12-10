import {
  AirVent,
  ArrowUpDown,
  Car,
  MapPin,
  ShieldCheck,
  Sofa,
  Sun,
  Trees,
  Waves,
} from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";

import ContactForm from "@/components/Contact/ContactForm";
import FavoriteButton from "@/components/Favorites/FavoriteButton";
import EnergyRating from "@/components/shared/EnergyRating";
import MapEmbed from "@/components/shared/MapEmbed";
import { fill, localePath } from "@/i18n/config";
import { getI18n } from "@/i18n/server";
import { listingBadge, listingLocation, listingPrice } from "@/lib/listing";
import { getListing, getListings } from "@/lib/listings";
import { site } from "@/site.config";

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
  return {
    title: property.name,
    description: listingLocation(property),
  };
}

export default async function PropertyPage({ params }: PropertyProps) {
  const property = await getListing((await params).slug);
  if (!property) notFound();

  const { locale, t } = await getI18n();
  const { name, beds, baths, area, images, operation, reference } = property;
  const location = listingLocation(property);
  const description =
    property.description[locale] ??
    fill(t.property.defaultDescription, {
      name,
      location,
      beds,
      baths,
      area,
    });
  const facts = [
    { label: t.common.bedrooms, value: beds },
    { label: t.common.bathrooms, value: baths },
    { label: t.common.area, value: `${area} m²` },
  ];
  const photo = (index: number) =>
    fill(t.property.photo, { number: index + 1, name });

  return (
    <main>
      <section className="pt-44! pb-20">
        <div className="max-w-8xl container mx-auto px-5 2xl:px-0">
          <div className="grid grid-cols-12 items-end gap-6">
            <div className="col-span-12 lg:col-span-8">
              <p className="text-primary mb-2 text-base font-medium">
                {listingBadge(t, property)} ·{" "}
                {fill(t.property.reference, { reference })}
              </p>
              <h1 className="lg:text-52 text-40 text-dark font-semibold text-balance dark:text-white">
                {name}
              </h1>
              <p className="text-dark/50 text-xm flex items-center gap-2.5 dark:text-white/50">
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
                  <dt className="text-sm text-black/50 dark:text-white/50">
                    {label}
                  </dt>
                  <dd className="text-xm tabular-nums">{value}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="mt-8 grid grid-cols-12 gap-4 lg:gap-8">
            <div className="col-span-12 row-span-2 lg:col-span-8">
              <Image
                src={images[0]}
                alt={photo(0)}
                width={920}
                height={540}
                sizes="(max-width: 1024px) 100vw, 66vw"
                preload
                className="h-540 w-full rounded-2xl object-cover"
              />
            </div>
            {images[1] && (
              <div className="relative hidden lg:col-span-4 lg:block">
                <Image
                  src={images[1]}
                  alt={photo(1)}
                  width={460}
                  height={260}
                  sizes="33vw"
                  className="h-full w-full rounded-2xl object-cover"
                />
              </div>
            )}
            {images.slice(2, 4).map((image, index) => (
              <div key={image} className="col-span-6 lg:col-span-2">
                <Image
                  src={image}
                  alt={photo(index + 2)}
                  width={220}
                  height={260}
                  sizes="(max-width: 1024px) 50vw, 17vw"
                  className="h-full w-full rounded-2xl object-cover"
                />
              </div>
            ))}
          </div>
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
              <MapEmbed
                location={location}
                title={fill(t.property.map, { address: location })}
                show={t.property.showMap}
                notice={t.property.mapNotice}
              />
              <div id="enquire" className="mt-10 scroll-mt-32">
                <h2 className="text-dark mb-6 text-xl font-medium dark:text-white">
                  {t.property.enquireTitle}
                </h2>
                <ContactForm
                  privacyHref={localePath(locale, "/privacy")}
                  t={t.contact}
                  errors={t.errors}
                  reference={reference}
                />
              </div>
            </div>
            {/* On a phone the price and contact buttons come first. */}
            <div className="order-first col-span-12 lg:order-none lg:col-span-4">
              <div className="bg-primary/10 relative isolate overflow-hidden rounded-2xl p-8">
                <p className="text-dark text-3xl font-medium tabular-nums dark:text-white">
                  {listingPrice(locale, t, property)}
                </p>
                <p className="text-dark/50 text-sm dark:text-white/50">
                  {t.property.priceLabel[operation]}
                </p>
                <a
                  href="#enquire"
                  className="bg-primary hover:bg-dark mt-8 block w-full rounded-full px-8 py-4 text-center text-base text-white duration-300"
                >
                  {t.common.getInTouch}
                </a>
                {site.whatsapp && (
                  <a
                    href={`https://wa.me/${site.whatsapp}?text=${encodeURIComponent(fill(t.property.whatsappMessage, { name, reference }))}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="border-primary text-primary hover:bg-primary dark:bg-dark mt-4 block w-full rounded-full border bg-white px-8 py-4 text-center text-base duration-300 hover:text-white"
                  >
                    {t.property.whatsapp}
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
        </div>
      </section>
    </main>
  );
}
