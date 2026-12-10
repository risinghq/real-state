import { Bath, BedDouble, Maximize } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { localePath } from "@/i18n/config";
import { getI18n } from "@/i18n/server";
import { homeListings, listingBadge, listingPrice } from "@/lib/listing";
import { getListings } from "@/lib/listings";

export default async function Hero() {
  const { locale, t } = await getI18n();
  const { hero: property } = homeListings(await getListings());
  const facts = property
    ? [
        { icon: BedDouble, text: `${property.beds} ${t.common.bedrooms}` },
        { icon: Bath, text: `${property.baths} ${t.common.bathrooms}` },
        { icon: Maximize, text: `${property.area} m²` },
      ]
    : [];

  return (
    <section className="py-0!">
      <div className="from-skyblue via-lightskyblue relative overflow-hidden bg-linear-to-b/oklch to-white/10 dark:via-[#4298b0] dark:to-black/10">
        <div className="max-w-8xl container mx-auto px-5 pt-32 md:pt-60 md:pb-68 2xl:px-0">
          <div className="dark:text-dark relative z-10 text-center text-white md:text-start">
            <p className="text-xm font-medium">{property?.city}</p>
            <h1 className="md:max-w-45p mt-4 mb-6 text-5xl font-semibold tracking-tighter text-balance sm:text-7xl lg:text-8xl">
              {t.home.heroTitle}
            </h1>
            <div className="xs:flex-row flex flex-col justify-center gap-4 md:justify-start">
              <Link
                href={localePath(locale, "/contactus")}
                className="dark:border-dark dark:bg-dark text-dark dark:hover:text-dark rounded-full border border-white bg-white px-8 py-4 text-base font-semibold duration-300 hover:bg-transparent hover:text-white dark:text-white"
              >
                {t.common.getInTouch}
              </Link>
              {property && (
                <Link
                  href={localePath(locale, `/properties/${property.slug}`)}
                  className="dark:border-dark dark:text-dark dark:hover:bg-dark hover:text-dark rounded-full border border-white px-8 py-4 text-base font-semibold text-white duration-300 hover:bg-white dark:hover:text-white"
                >
                  {t.common.viewDetails}
                </Link>
              )}
            </div>
          </div>
          <div className="absolute -top-2 -right-68 not-md:hidden">
            <Image
              src="/images/hero/heroBanner.png"
              alt=""
              width={1082}
              height={1016}
              sizes="(max-width: 768px) 1px, 75vw"
              preload
              className="h-auto w-full"
            />
          </div>
        </div>
        {property && (
          <div className="mobile:px-16 bottom-0 mt-24 rounded-2xl bg-white px-8 py-12 md:absolute md:-right-68 md:rounded-none md:rounded-tl-2xl md:pr-73.75 md:pl-16 xl:right-0 dark:bg-black">
            <ul className="grid grid-cols-2 gap-16 text-black sm:grid-cols-4 sm:text-center md:flex md:gap-24 dark:text-white">
              {facts.map(({ icon: Icon, text }) => (
                <li key={text} className="flex flex-col gap-3 sm:items-center">
                  <Icon size={32} aria-hidden="true" />
                  <span className="text-sm sm:text-base">{text}</span>
                </li>
              ))}
              <li className="flex flex-col gap-3 sm:items-center">
                <span className="text-2xl font-medium tabular-nums sm:text-3xl">
                  {listingPrice(locale, t, property)}
                </span>
                <span className="text-sm text-black/50 sm:text-base dark:text-white/50">
                  {listingBadge(t, property)}
                </span>
              </li>
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}
