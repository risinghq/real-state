import Link from "next/link";

import { fill, localePath } from "@/i18n/config";
import { getI18n } from "@/i18n/server";
import { site } from "@/site.config";

export default async function Footer() {
  const { locale, t } = await getI18n();
  const columns = [
    [
      { path: "/residential-homes", label: t.nav.residential },
      { path: "/luxury-villa", label: t.nav.luxury },
      { path: "/apartments", label: t.nav.apartments },
      { path: "/office-spaces", label: t.nav.offices },
    ],
    [
      { path: "/properties", label: t.nav.properties },
      { path: "/sell", label: t.nav.sell },
      { path: "/blogs", label: t.nav.blog },
      { path: "/contactus", label: t.nav.contact },
    ],
  ];
  const socials = Object.entries(site.socials).filter(([, url]) => url);
  const { owner, taxId, agentRegistration, complaintsBookUrl } = site.legal;
  const legalDetails = [
    owner,
    taxId && fill(t.footer.taxId, { value: taxId }),
    agentRegistration &&
      fill(t.footer.agentRegistration, { value: agentRegistration }),
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <footer className="bg-dark relative z-10">
      <div className="max-w-8xl container mx-auto px-5 2xl:px-0">
        <div className="border-b border-white/10 py-16">
          <div className="grid grid-cols-12 gap-y-6 sm:gap-10">
            <div className="col-span-12 md:col-span-7">
              <h2 className="text-40 mb-6 leading-[1.2] font-medium text-white lg:max-w-3/4">
                {t.footer.heading}
              </h2>
              <Link
                href={localePath(locale, "/contactus")}
                className="bg-primary text-dark inline-block rounded-full px-8 py-4 font-semibold transition-colors hover:bg-white"
              >
                {t.footer.cta}
              </Link>
            </div>
            {columns.map((links, index) => (
              <ul
                key={links[0]?.path}
                className={`col-span-12 flex flex-col items-start gap-4 sm:col-span-6 ${index === 0 ? "md:col-span-3" : "md:col-span-2"}`}
              >
                {links.map((link) => (
                  <li key={link.path}>
                    <Link
                      href={localePath(locale, link.path)}
                      className="text-xm text-white/60 hover:text-white"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            ))}
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-6 py-6">
          <p className="text-sm text-white/60">
            {fill(t.footer.rights, {
              year: new Date().getFullYear(),
              name: site.name,
            })}
            {legalDetails && ` · ${legalDetails}`}
          </p>
          <Link
            href={localePath(locale, "/privacy")}
            className="hover:text-primary text-sm text-white/60"
          >
            {t.footer.privacy}
          </Link>
          <Link
            href={localePath(locale, "/cookies")}
            className="hover:text-primary text-sm text-white/60"
          >
            {t.footer.cookies}
          </Link>
          {complaintsBookUrl && (
            <a
              href={complaintsBookUrl}
              target="_blank"
              rel="noreferrer"
              className="hover:text-primary text-sm text-white/60"
            >
              {t.footer.complaintsBook}
            </a>
          )}
          {socials.map(([name, url]) => (
            <a
              key={name}
              href={url}
              target="_blank"
              rel="noreferrer"
              className="hover:text-primary text-sm text-white/60"
            >
              {name}
            </a>
          ))}
        </div>
      </div>
    </footer>
  );
}
