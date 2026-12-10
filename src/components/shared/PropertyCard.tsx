import { ArrowRight, Bath, BedDouble, Maximize } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import FavoriteButton from "@/components/Favorites/FavoriteButton";
import EnergyRating from "@/components/shared/EnergyRating";
import type { Listing } from "@/db/schema";
import { fill, localePath, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { listingBadge, listingLocation, listingPrice } from "@/lib/listing";

export default function PropertyCard({
  property,
  locale,
  t,
  eager = false,
}: {
  property: Listing;
  locale: Locale;
  t: Dictionary;
  eager?: boolean;
}) {
  const { slug, name, beds, baths, area, images } = property;
  const href = localePath(locale, `/properties/${slug}`);
  const facts = [
    { icon: BedDouble, label: t.common.bedrooms, value: beds },
    { icon: Bath, label: t.common.bathrooms, value: baths },
    { icon: Maximize, label: t.common.area, value: `${area} m²` },
  ];

  return (
    <article className="border-dark/10 group hover:shadow-3xl relative rounded-2xl border transition-shadow duration-300 dark:border-white/10 dark:hover:shadow-white/20">
      <div className="overflow-hidden rounded-t-2xl">
        <p className="text-dark absolute top-6 left-6 z-10 rounded-full bg-white px-4 py-1.5 text-sm font-medium">
          {listingBadge(t, property)}
        </p>
        {/* The title below is the accessible link. */}
        <Link href={href} tabIndex={-1} aria-hidden="true" className="block">
          <Image
            src={images[0]}
            alt=""
            width={440}
            height={300}
            loading={eager ? "eager" : "lazy"}
            sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw"
            className="aspect-[22/15] w-full rounded-t-2xl object-cover duration-300 group-hover:brightness-75 motion-safe:transition-[scale,filter] motion-safe:group-hover:scale-105"
          />
        </Link>
        <div className="pointer-events-none absolute top-6 right-20 hidden rounded-full bg-white p-2.5 group-hover:block">
          <ArrowRight size={24} className="text-black" aria-hidden="true" />
        </div>
      </div>
      <FavoriteButton
        slug={slug}
        label={fill(t.favorites.save, { name })}
        className="text-dark absolute top-6 right-6 z-10 size-11 bg-white"
      />
      <div className="p-6">
        <div className="mobile:flex-row mobile:gap-0 mb-6 flex flex-col justify-between gap-5">
          <div>
            <h3 className="group-hover:text-primary text-xl font-medium text-black duration-300 dark:text-white">
              <Link href={href}>{name}</Link>
            </h3>
            <p className="text-base font-normal text-black/50 dark:text-white/50">
              {listingLocation(property)}
            </p>
            <EnergyRating
              listing={property}
              t={t.property}
              className="text-sm text-black/50 dark:text-white/50"
            />
          </div>
          <div>
            <span className="text-primary bg-primary/10 inline-block rounded-full px-5 py-2 text-base font-normal tabular-nums">
              {listingPrice(locale, t, property)}
            </span>
          </div>
        </div>
        <dl className="flex divide-x divide-black/10 dark:divide-white/20">
          {facts.map(({ icon: Icon, label, value }) => (
            <div
              key={label}
              className="mobile:px-6 flex flex-col gap-2 px-3 text-black first:pl-0 dark:text-white"
            >
              <Icon size={20} aria-hidden="true" />
              <dt className="mobile:text-sm text-xs text-black/50 dark:text-white/50">
                {label}
              </dt>
              <dd className="mobile:text-base text-sm">{value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </article>
  );
}
