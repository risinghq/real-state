import { ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import SectionHeading from "@/components/shared/SectionHeading";
import { localePath } from "@/i18n/config";
import { getI18n } from "@/i18n/server";
import { cn } from "@/lib/utils";

const wide = {
  span: "col-span-12 lg:col-span-6",
  width: 680,
  sizes: "(max-width: 1024px) 100vw, 50vw",
};
const narrow = {
  span: "col-span-6 lg:col-span-3",
  width: 320,
  sizes: "(max-width: 1024px) 50vw, 25vw",
};

const tiles = [
  {
    category: "residential",
    title: "residential",
    path: "/residential-homes",
    image: "/images/categories/villas.jpg",
    size: wide,
  },
  {
    category: "luxury",
    title: "luxury",
    path: "/luxury-villa",
    image: "/images/categories/luxury-villa.jpg",
    size: wide,
  },
  {
    category: "apartment",
    title: "apartments",
    path: "/apartments",
    image: "/images/categories/appartment.jpg",
    size: narrow,
  },
  {
    category: "office",
    title: "offices",
    path: "/office-spaces",
    image: "/images/categories/office.jpg",
    size: narrow,
  },
] as const;

export default async function Categories() {
  const { locale, t } = await getI18n();

  return (
    <section className="relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full">
        <Image
          src="/images/categories/Vector.svg"
          alt=""
          width={800}
          height={1050}
          className="h-auto w-full dark:hidden"
        />
        <Image
          src="/images/categories/Vector-dark.svg"
          alt=""
          width={800}
          height={1050}
          className="hidden h-auto w-full dark:block"
        />
      </div>
      <div className="max-w-8xl relative z-10 container mx-auto px-5 2xl:px-0">
        <div className="grid grid-cols-12 items-center gap-4 lg:gap-10">
          <div className="col-span-12 lg:col-span-6">
            <SectionHeading
              badge={t.home.categoriesBadge}
              title={t.home.categoriesTitle}
              text={t.home.categoriesText}
            />
            <Link
              href={localePath(locale, "/properties")}
              className="bg-primary hover:bg-dark mt-8 block w-fit rounded-full px-8 py-4 text-base leading-4 font-semibold text-white duration-300"
            >
              {t.home.viewProperties}
            </Link>
          </div>
          {tiles.map(({ category, title, path, image, size }) => (
            <Link
              key={category}
              href={localePath(locale, path)}
              className={cn(
                "group relative overflow-hidden rounded-2xl",
                size.span,
              )}
            >
              <Image
                src={image}
                alt=""
                width={size.width}
                height={386}
                sizes={size.sizes}
                className="h-auto w-full duration-300 motion-safe:transition-transform motion-safe:group-hover:scale-105"
              />
              <div className="absolute inset-0 flex flex-col justify-between bg-linear-to-b from-black/0 to-black/80 p-4 sm:p-8">
                <span className="text-dark self-end rounded-full bg-white p-3">
                  <ArrowRight size={20} aria-hidden="true" />
                </span>
                <div className="flex flex-col gap-2">
                  <h3 className="text-lg text-white sm:text-2xl">
                    {t.nav[title]}
                  </h3>
                  <p className="hidden text-base leading-6 text-white/80 sm:block">
                    {t.home.categoryText[category]}
                  </p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
