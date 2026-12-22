import { Bath, BedDouble, Maximize } from "lucide-react";
import Form from "next/form";
import Image from "next/image";
import Link from "next/link";

import { localePath } from "@/i18n/config";
import { getI18n } from "@/i18n/server";
import {
  homeListings,
  listingBadge,
  listingPrice,
  OPERATIONS,
} from "@/lib/listing";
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
      <div className="from-skyblue via-lightskyblue relative overflow-hidden bg-linear-to-b/oklch to-white/10 dark:via-[#4298b0] dark:via-70% dark:to-black/10">
        <div className="max-w-8xl container mx-auto px-5 pt-32 md:pt-40 md:pb-56 2xl:px-0">
          <div className="text-dark relative z-10 flex flex-col items-center text-center md:items-start md:text-start">
            <h1 className="md:max-w-45p mb-8 text-5xl font-semibold tracking-tighter text-balance sm:text-7xl">
              {t.home.heroTitle}
            </h1>
            <Form
              action={localePath(locale, "/properties")}
              className="dark:bg-dark flex w-full max-w-xl flex-col gap-4 rounded-2xl bg-white p-4 text-start shadow-xl sm:p-5 dark:text-white"
            >
              <fieldset className="flex gap-1 self-start rounded-full bg-black/5 p-1 dark:bg-white/10">
                <legend className="sr-only">{t.search.operation}</legend>
                {OPERATIONS.map((operation) => (
                  <label
                    key={operation}
                    className="has-checked:bg-dark outline-link dark:has-checked:text-dark flex min-h-11 cursor-pointer items-center rounded-full px-5 font-medium outline-offset-2 has-checked:text-white has-focus-visible:outline-2 dark:has-checked:bg-white"
                  >
                    <input
                      type="radio"
                      name="operation"
                      value={operation}
                      defaultChecked={operation === "sale"}
                      className="sr-only"
                    />
                    {t.home.heroOperation[operation]}
                  </label>
                ))}
              </fieldset>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
                <label className="flex flex-1 flex-col gap-2 font-medium">
                  {t.home.heroWhere}
                  <input
                    type="search"
                    name="q"
                    autoComplete="off"
                    placeholder={t.search.placeholder}
                    className="field font-normal"
                  />
                </label>
                <button
                  type="submit"
                  className="button-primary min-h-12 rounded-xl px-7"
                >
                  {t.home.heroSearch}
                </button>
              </div>
            </Form>
            <Link
              href={localePath(locale, "/sell")}
              className="mt-2 inline-flex min-h-11 items-center font-medium underline underline-offset-4"
            >
              {t.home.heroSell}
            </Link>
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
          <div className="mobile:px-16 bottom-0 mt-12 rounded-2xl bg-white px-8 py-8 md:absolute md:-right-68 md:rounded-none md:rounded-tl-2xl md:pr-73.75 md:pl-16 xl:right-0 dark:bg-black">
            <div className="flex flex-col gap-6 text-black md:flex-row md:items-center md:gap-14 dark:text-white">
              <div>
                <p className="text-muted text-base">
                  {listingBadge(t, property)} · {property.city}
                </p>
                <p className="mt-1 text-xl font-medium">{property.name}</p>
              </div>
              <ul className="flex flex-wrap gap-x-6 gap-y-2">
                {facts.map(({ icon: Icon, text }) => (
                  <li key={text} className="flex items-center gap-2">
                    <Icon size={20} aria-hidden="true" />
                    {text}
                  </li>
                ))}
              </ul>
              <p className="text-2xl font-medium tabular-nums">
                {listingPrice(locale, t, property)}
              </p>
              <Link
                href={localePath(locale, `/properties/${property.slug}`)}
                className="button-outline flex min-h-12 items-center justify-center rounded-full px-6"
              >
                {t.common.viewDetails}
              </Link>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
