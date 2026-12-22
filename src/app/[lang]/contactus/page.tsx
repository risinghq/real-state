import { Mail, MapPin, Phone } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";

import ContactForm from "@/components/Contact/ContactForm";
import HeroSub from "@/components/shared/HeroSub";
import { localePath } from "@/i18n/config";
import { getI18n } from "@/i18n/server";
import { getCompany } from "@/lib/company";
import { pageMetadata } from "@/lib/metadata";

export async function generateMetadata(): Promise<Metadata> {
  const { locale, t } = await getI18n();
  return pageMetadata({
    locale,
    path: "/contactus",
    title: t.nav.contact,
    description: t.contact.text,
  });
}

export default async function ContactPage() {
  const { locale, t } = await getI18n();
  const company = await getCompany();

  return (
    <main>
      <HeroSub
        title={t.contact.title}
        description={t.contact.text}
        badge={t.contact.badge}
      />
      <div className="max-w-8xl container mx-auto px-5 pb-14 md:pb-28 2xl:px-0">
        <div className="rounded-2xl border border-black/10 p-4 shadow-xl dark:border-white/10 dark:shadow-white/10">
          <div className="flex flex-col gap-12 lg:flex-row lg:items-center">
            <div className="relative w-full max-w-[498px] shrink-0">
              <Image
                src="/images/contactUs/contactUs.jpg"
                alt=""
                width={498}
                height={535}
                sizes="(min-width: 540px) 498px, 100vw"
                preload
                className="h-auto w-full rounded-2xl brightness-50"
              />
              <div className="absolute inset-0 flex flex-col justify-between p-6 text-white lg:p-12">
                <div className="flex flex-col gap-2">
                  <h2 className="xs:text-2xl mobile:text-3xl text-xl font-medium tracking-tight">
                    {t.contact.infoTitle}
                  </h2>
                  <p className="xs:text-base text-sm text-white/80">
                    {t.contact.infoText}
                  </p>
                </div>
                <address className="xs:text-base flex flex-col gap-4 text-sm not-italic">
                  <a
                    href={`tel:${company.phone}`}
                    className="hover:text-primary flex w-fit items-center gap-4"
                  >
                    <Phone aria-hidden className="size-6" />
                    {company.phone}
                  </a>
                  <a
                    href={`mailto:${company.email}`}
                    className="hover:text-primary flex w-fit items-center gap-4"
                  >
                    <Mail aria-hidden className="size-6" />
                    {company.email}
                  </a>
                  <p className="flex items-center gap-4">
                    <MapPin aria-hidden className="size-6" />
                    {company.address}
                  </p>
                </address>
              </div>
            </div>
            <div className="flex-1">
              <ContactForm
                t={t.contact}
                errors={t.errors}
                privacyHref={localePath(locale, "/privacy")}
              />
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
