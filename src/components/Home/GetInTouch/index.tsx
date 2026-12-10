import Image from "next/image";
import Link from "next/link";

import { localePath } from "@/i18n/config";
import { getI18n } from "@/i18n/server";

export default async function GetInTouch() {
  const { locale, t } = await getI18n();

  return (
    <section>
      <div className="max-w-8xl container mx-auto px-5 2xl:px-0">
        <div className="relative isolate overflow-hidden rounded-t-2xl">
          <Image
            src="/images/properties/property1/property1.jpg"
            alt=""
            fill
            sizes="(max-width: 1400px) 100vw, 1400px"
            className="-z-10 object-cover"
          />
          <div className="flex flex-col items-center gap-8 bg-black/50 px-5 py-10 md:py-28 lg:py-48">
            <h2 className="lg:text-52 md:text-40 max-w-3xl text-center text-3xl font-medium text-balance text-white">
              {t.home.valuationTitle}
            </h2>
            <Link
              href={localePath(locale, "/contactus")}
              className="text-dark hover:bg-dark rounded-full bg-white px-8 py-4 duration-300 hover:text-white"
            >
              {t.common.getInTouch}
            </Link>
          </div>
        </div>
        <div className="bg-primary w-full overflow-hidden rounded-b-2xl py-5">
          <div className="motion-safe:animate-slide flex items-center gap-40">
            {/* Repeated so the moving strip has no gap. */}
            {[0, 1].flatMap((copy) =>
              t.home.banner.map((line) => (
                <p
                  key={`${copy}-${line}`}
                  aria-hidden={copy > 0}
                  className="relative whitespace-nowrap text-white uppercase after:absolute after:top-3 after:-right-32 after:h-px after:w-20 after:bg-white"
                >
                  {line}
                </p>
              )),
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
