import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import type { Metadata } from "next";

import ContactForm from "@/components/Contact/ContactForm";
import HeroSub from "@/components/shared/HeroSub";
import { localePath } from "@/i18n/config";
import { getI18n } from "@/i18n/server";
import { getCompany } from "@/lib/company";
import { whatsappUrl } from "@/lib/contact";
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
  const channels = [
    { icon: Phone, text: company.phone, href: `tel:${company.phone}` },
    ...(company.whatsapp
      ? [
          {
            icon: MessageCircle,
            text: t.property.whatsapp,
            href: whatsappUrl(company.whatsapp, t.contact.whatsappMessage),
          },
        ]
      : []),
    { icon: Mail, text: company.email, href: `mailto:${company.email}` },
  ];

  return (
    <main>
      <HeroSub title={t.contact.title} description={t.contact.text} />
      <div className="max-w-8xl container mx-auto grid gap-12 px-5 pb-14 md:pb-28 lg:grid-cols-2 lg:gap-20 2xl:px-0">
        <section className="max-w-md py-0!">
          <h2 className="mb-4 text-2xl font-medium">{t.contact.directTitle}</h2>
          <address className="flex flex-col not-italic">
            {channels.map(({ icon: Icon, text, href }) => (
              <a
                key={href}
                href={href}
                className="hover:text-link flex min-h-14 items-center gap-4 border-b border-black/10 font-medium dark:border-white/15"
              >
                <Icon aria-hidden className="size-5 shrink-0" />
                <span className="min-w-0 break-words">{text}</span>
              </a>
            ))}
            <p className="text-muted flex min-h-14 items-center gap-4">
              <MapPin aria-hidden className="size-5 shrink-0" />
              {company.address}
            </p>
          </address>
        </section>
        <section className="py-0!">
          <h2 className="mb-6 text-2xl font-medium">{t.contact.formTitle}</h2>
          <ContactForm
            t={t.contact}
            errors={t.errors}
            privacyHref={localePath(locale, "/privacy")}
          />
        </section>
      </div>
    </main>
  );
}
