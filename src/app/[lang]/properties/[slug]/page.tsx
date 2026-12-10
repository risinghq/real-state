import {
  Aperture,
  Cctv,
  ChartPie,
  CloudSun,
  MapPin,
  Sun,
  Tv,
} from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import { findProperty, properties } from "@/content/properties";
import { fill, localePath } from "@/i18n/config";
import { formatPrice } from "@/i18n/format";
import { getI18n } from "@/i18n/server";

type PropertyProps = { params: Promise<{ slug: string }> };

// Order matches t.property.highlights and t.property.offers.
const highlightIcons = [
  "property-details",
  "smart-home-access",
  "energyefficient",
];
const offerIcons = [Aperture, ChartPie, Tv, Sun, Cctv, CloudSun];

export function generateStaticParams() {
  return properties.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({
  params,
}: PropertyProps): Promise<Metadata> {
  const property = findProperty((await params).slug);
  if (!property) return {};
  return {
    title: property.name,
    description: `${property.address}, ${property.city}`,
  };
}

export default async function PropertyPage({ params }: PropertyProps) {
  const property = findProperty((await params).slug);
  if (!property) notFound();

  const { locale, t } = await getI18n();
  const { name, address, city, price, beds, baths, area, images } = property;
  const location = `${address}, ${city}`;
  const description =
    property.description?.[locale] ??
    fill(t.property.defaultDescription, {
      name,
      address,
      city,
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
              <h1 className="lg:text-52 text-40 text-dark font-semibold text-balance dark:text-white">
                {name}
              </h1>
              <p className="text-dark/50 text-xm flex items-center gap-2.5 dark:text-white/50">
                <MapPin size={24} aria-hidden="true" />
                {location}
              </p>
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
          <div className="mt-10 grid grid-cols-12 gap-8">
            <div className="col-span-12 lg:col-span-8">
              <h2 className="text-dark text-xl font-medium dark:text-white">
                {t.property.detailsTitle}
              </h2>
              <ul className="border-dark/10 my-8 flex flex-col gap-8 border-y py-8 dark:border-white/20">
                {t.property.highlights.map(({ title, text }, index) => (
                  <li key={title} className="flex items-center gap-6">
                    <Image
                      src={`/images/SVGs/${highlightIcons[index]}.svg`}
                      alt=""
                      width={32}
                      height={32}
                      className="size-8 dark:hidden"
                    />
                    <Image
                      src={`/images/SVGs/${highlightIcons[index]}-white.svg`}
                      alt=""
                      width={32}
                      height={32}
                      className="hidden size-8 dark:block"
                    />
                    <div>
                      <h3 className="text-dark text-xm dark:text-white">
                        {title}
                      </h3>
                      <p className="text-dark/50 text-base dark:text-white/50">
                        {text}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
              <p className="text-dark text-xm max-w-[65ch] text-pretty dark:text-white">
                {description}
              </p>
              <div className="border-dark/5 mt-8 border-t py-8 dark:border-white/15">
                <h2 className="text-dark text-xl font-medium dark:text-white">
                  {t.property.offersTitle}
                </h2>
                <ul className="mt-5 grid grid-cols-2 gap-6 sm:grid-cols-3">
                  {t.property.offers.map((offer, index) => {
                    const Icon = offerIcons[index] ?? Aperture;
                    return (
                      <li
                        key={offer}
                        className="text-dark flex items-center gap-2.5 text-base dark:text-white"
                      >
                        <Icon
                          size={24}
                          className="shrink-0"
                          aria-hidden="true"
                        />
                        {offer}
                      </li>
                    );
                  })}
                </ul>
              </div>
              <iframe
                src={`https://www.google.com/maps?q=${encodeURIComponent(location)}&output=embed`}
                width="1114"
                height="400"
                title={fill(t.property.map, { address: location })}
                // Google Maps requires scripts and same-origin access in this
                // embedded document, so the sandbox must allow both tokens.
                // oxlint-disable-next-line react/iframe-missing-sandbox
                sandbox="allow-scripts allow-same-origin allow-popups"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="w-full rounded-2xl"
              />
            </div>
            <div className="col-span-12 lg:col-span-4">
              <div className="bg-primary/10 relative isolate overflow-hidden rounded-2xl p-8">
                <p className="text-dark text-3xl font-medium tabular-nums dark:text-white">
                  {formatPrice(locale, price)}
                </p>
                <p className="text-dark/50 text-sm dark:text-white/50">
                  {t.property.discounted}
                </p>
                <Link
                  href={localePath(locale, "/contactus")}
                  className="bg-primary hover:bg-dark mt-8 block w-full rounded-full px-8 py-4 text-center text-base text-white duration-300"
                >
                  {t.common.getInTouch}
                </Link>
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
