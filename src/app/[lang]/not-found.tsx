import { House } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { localePath } from "@/i18n/config";
import { getI18n } from "@/i18n/server";

export default async function NotFound() {
  const { locale, t } = await getI18n();

  return (
    <>
      <section className="flex justify-center px-5 pb-0!">
        <Image
          src="/images/404.png"
          alt=""
          width={490}
          height={450}
          className="h-auto"
        />
      </section>
      <section className="px-5 text-center">
        <p className="text-dark/75 flex items-center justify-center gap-2.5 text-base font-semibold dark:text-white/75">
          <House size={20} className="text-primary" aria-hidden="true" />
          {t.notFound.badge}
        </p>
        <h1 className="text-dark text-40 lg:text-52 font-bold text-balance dark:text-white">
          {t.notFound.title}
        </h1>
        <p className="text-dark/50 text-lg text-pretty dark:text-white/50">
          {t.notFound.text}
        </p>
        <Link
          href={localePath(locale, "/")}
          className="bg-primary hover:bg-dark mt-8 inline-block rounded-full px-8 py-4 font-semibold text-white transition-colors"
        >
          {t.notFound.home}
        </Link>
      </section>
    </>
  );
}
