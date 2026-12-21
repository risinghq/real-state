import { Bath, BedDouble, MapPin, Maximize } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import DotCarousel from "@/components/shared/DotCarousel";
import SectionHeading from "@/components/shared/SectionHeading";
import { fill, localePath } from "@/i18n/config";
import { getI18n } from "@/i18n/server";
import { homeListings, listingLocation, listingPrice } from "@/lib/listing";
import { getListings } from "@/lib/listings";

export default async function FeaturedProperty() {
  const { locale, t } = await getI18n();
  const { featured: property } = homeListings(await getListings());
  if (!property) return null;

  const { name, beds, baths, area, images, description, operation } = property;
  const location = listingLocation(property);
  const facts = [
    { icon: BedDouble, text: `${beds} ${t.common.bedrooms}` },
    { icon: Bath, text: `${baths} ${t.common.bathrooms}` },
    { icon: Maximize, text: `${area} m²` },
  ];

  return (
    <section>
      <div className="max-w-8xl container mx-auto grid gap-10 px-5 lg:grid-cols-2 2xl:px-0">
        <div className="relative">
          <DotCarousel
            label={t.home.featuredCarousel}
            slideLabel={t.home.slide}
            dotsClassName="bg-dark/50 absolute bottom-6 left-1/2 -translate-x-1/2"
            slides={images.map((image, index) => ({
              key: image,
              content: (
                <div className="relative aspect-[4/3] overflow-hidden rounded-2xl">
                  <Image
                    src={image}
                    alt={fill(t.property.gallery.photo, {
                      number: index + 1,
                      name,
                    })}
                    fill
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    className="object-cover"
                  />
                </div>
              ),
            }))}
          />
        </div>
        <div className="flex flex-col gap-10">
          <div>
            <SectionHeading badge={t.home.featuredBadge} title={name} />
            <p className="text-dark/50 flex items-center gap-2.5 text-base dark:text-white/50">
              <MapPin size={24} aria-hidden="true" />
              {location}
            </p>
          </div>
          <p className="text-dark/50 text-base text-pretty dark:text-white/50">
            {description[locale] ??
              fill(t.property.defaultDescription, {
                name,
                location,
                beds,
                baths,
                area,
              })}
          </p>
          <ul className="grid grid-cols-2 gap-10">
            {facts.map(({ icon: Icon, text }) => (
              <li
                key={text}
                className="text-dark flex items-center gap-4 dark:text-white"
              >
                <span className="bg-dark/5 rounded-md p-2.5 dark:bg-white/5">
                  <Icon size={24} aria-hidden="true" />
                </span>
                {text}
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap items-center gap-10">
            <Link
              href={localePath(locale, "/contactus")}
              className="bg-primary hover:bg-dark rounded-full px-8 py-4 text-white duration-300"
            >
              {t.common.getInTouch}
            </Link>
            <div>
              <p className="text-dark text-3xl font-medium tabular-nums dark:text-white">
                {listingPrice(locale, t, property)}
              </p>
              <p className="text-dark/50 text-base dark:text-white/50">
                {t.property.priceLabel[operation]}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
