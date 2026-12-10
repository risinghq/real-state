import { House } from "lucide-react";
import Image from "next/image";

import DotCarousel from "@/components/shared/DotCarousel";
import { testimonials } from "@/content/testimonials";
import { getI18n } from "@/i18n/server";

export default async function Testimonial() {
  const { locale, t } = await getI18n();

  return (
    <section className="bg-dark relative overflow-hidden" id="testimonial">
      <div className="absolute top-0 right-0">
        <Image
          src="/images/testimonial/Vector.png"
          alt=""
          width={700}
          height={1039}
          sizes="50vw"
          className="h-auto w-full"
        />
      </div>
      <div className="max-w-8xl relative container mx-auto px-5 2xl:px-0">
        <p className="flex items-center gap-2.5 text-base font-semibold text-white">
          <House size={20} className="text-primary" aria-hidden="true" />
          {t.home.testimonialsBadge}
        </p>
        <h2 className="lg:text-52 text-40 font-medium text-balance text-white">
          {t.home.testimonialsTitle}
        </h2>
        <DotCarousel
          label={t.home.testimonialsCarousel}
          slideLabel={t.home.slide}
          itemClassName="mt-9"
          dotsClassName="mx-auto mt-10 w-fit bg-white/20"
          slides={testimonials.map(({ name, image, review }) => ({
            key: name,
            content: (
              <figure className="items-center gap-11 lg:flex">
                <div className="flex items-start gap-4 sm:gap-11 lg:pr-20">
                  <House
                    size={32}
                    className="text-primary shrink-0"
                    aria-hidden="true"
                  />
                  <div>
                    <blockquote className="text-2xl text-pretty text-white lg:text-3xl">
                      {review[locale]}
                    </blockquote>
                    <figcaption className="mt-8 flex items-center gap-6">
                      <Image
                        src={image}
                        alt=""
                        width={80}
                        height={80}
                        className="size-20 rounded-full object-cover lg:hidden"
                      />
                      <div>
                        <p className="text-xm font-medium text-white">{name}</p>
                        <p className="text-white/40">{t.home.buyer}</p>
                      </div>
                    </figcaption>
                  </div>
                </div>
                <div className="w-full overflow-hidden rounded-2xl not-lg:hidden">
                  <Image
                    src={image}
                    alt=""
                    width={440}
                    height={440}
                    sizes="440px"
                  />
                </div>
              </figure>
            ),
          }))}
        />
      </div>
    </section>
  );
}
