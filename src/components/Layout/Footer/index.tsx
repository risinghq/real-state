import Link from "next/link";

import { fill, localePath } from "@/i18n/config";
import { getI18n } from "@/i18n/server";
import { getCompany } from "@/lib/company";
import { whatsappUrl } from "@/lib/contact";

const linkClass =
  "inline-flex min-h-11 items-center text-white/70 underline-offset-4 transition-colors duration-150 hover:text-white hover:underline md:min-h-10";

function Column({
  title,
  className,
  children,
}: {
  title: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={className}>
      <h2 className="mb-2 font-semibold text-white">{title}</h2>
      {children}
    </div>
  );
}

export default async function Footer() {
  const { locale, t } = await getI18n();
  const company = await getCompany();
  const columns = [
    {
      title: t.footer.browse,
      links: [
        { path: "/properties", label: t.nav.properties },
        { path: "/residential-homes", label: t.nav.residential },
        { path: "/luxury-villa", label: t.nav.luxury },
        { path: "/apartments", label: t.nav.apartments },
        { path: "/office-spaces", label: t.nav.offices },
      ],
    },
    {
      title: t.footer.services,
      links: [
        { path: "/sell", label: t.nav.sell },
        { path: "/favorites", label: t.nav.favorites },
        { path: "/blogs", label: t.nav.blog },
      ],
    },
  ];
  const { owner, taxId, agentRegistration, complaintsBookUrl } = company;
  const legalDetails = [
    owner,
    taxId && fill(t.footer.taxId, { value: taxId }),
    agentRegistration &&
      fill(t.footer.agentRegistration, { value: agentRegistration }),
  ]
    .filter(Boolean)
    .join(" · ");
  const externalLinks = [
    ...(complaintsBookUrl
      ? [{ label: t.footer.complaintsBook, url: complaintsBookUrl }]
      : []),
    ...Object.entries(company.socials).map(([label, url]) => ({ label, url })),
  ];

  return (
    <footer className="bg-dark relative z-10 pb-[env(safe-area-inset-bottom)]">
      <div className="max-w-8xl container mx-auto px-5 2xl:px-0">
        <div className="grid grid-cols-2 gap-x-8 gap-y-10 py-12 md:grid-cols-4 md:py-16 lg:grid-cols-[2fr_1fr_1fr_1fr]">
          <div className="col-span-full lg:col-span-1">
            <p className="mb-5 max-w-xs text-2xl leading-tight font-medium text-balance text-white">
              {t.footer.heading}
            </p>
            <Link
              href={localePath(locale, "/contactus")}
              className="bg-primary text-dark inline-flex min-h-11 items-center rounded-full px-6 font-semibold transition-[background-color,scale] duration-150 hover:bg-white active:scale-[0.97]"
            >
              {t.footer.cta}
            </Link>
          </div>
          {columns.map(({ title, links }) => (
            <Column key={title} title={title}>
              <ul>
                {links.map(({ path, label }) => (
                  <li key={path}>
                    <Link href={localePath(locale, path)} className={linkClass}>
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </Column>
          ))}
          <Column title={t.nav.contact} className="col-span-2 lg:col-span-1">
            <address className="flex flex-col items-start not-italic">
              <a href={`tel:${company.phone}`} className={linkClass}>
                {company.phone}
              </a>
              {company.whatsapp && (
                <a
                  href={whatsappUrl(
                    company.whatsapp,
                    t.contact.whatsappMessage,
                  )}
                  className={linkClass}
                >
                  WhatsApp
                </a>
              )}
              <a
                href={`mailto:${company.email}`}
                className={`${linkClass} wrap-anywhere`}
              >
                {company.email}
              </a>
              <span className="mt-2 text-pretty text-white/70">
                {company.address}
              </span>
            </address>
          </Column>
        </div>
        <div className="flex flex-col gap-x-10 gap-y-2 border-t border-white/10 py-5 text-sm md:flex-row md:items-center md:justify-between">
          <p className="text-white/70">
            {fill(t.footer.rights, {
              year: new Date().getFullYear(),
              name: company.name,
            })}
            {legalDetails && ` · ${legalDetails}`}
          </p>
          <ul className="flex flex-wrap gap-x-6">
            <li>
              <Link href={localePath(locale, "/privacy")} className={linkClass}>
                {t.footer.privacy}
              </Link>
            </li>
            <li>
              <Link href={localePath(locale, "/cookies")} className={linkClass}>
                {t.footer.cookies}
              </Link>
            </li>
            {externalLinks.map(({ label, url }) => (
              <li key={label}>
                <a
                  href={url}
                  target="_blank"
                  rel="noreferrer"
                  className={linkClass}
                >
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}
