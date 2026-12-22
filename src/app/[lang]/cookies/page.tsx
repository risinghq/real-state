import type { Metadata } from "next";
import Link from "next/link";

import LegalPage from "@/components/shared/LegalPage";
import { locales, localePath } from "@/i18n/config";
import { getI18n } from "@/i18n/server";
import { pageMetadata } from "@/lib/metadata";
import { SIGNED_IN_COOKIE } from "@/lib/signed-in";

// Change it with the text of the page.
const UPDATED = "2026-12-22";

export async function generateMetadata(): Promise<Metadata> {
  const { locale, t } = await getI18n();
  return pageMetadata({
    locale,
    path: "/cookies",
    title: t.cookies.title,
    description: t.cookies.intro,
  });
}

export default async function CookiesPage() {
  const { locale, t } = await getI18n();
  const { columns, kinds, stored, analytics, media, remove } = t.cookies;
  const rows = [
    // A site with one language sets no language cookie.
    ...(locales.length > 1
      ? [{ name: "NEXT_LOCALE", kind: kinds.cookie, ...stored.language }]
      : []),
    { name: "theme", kind: kinds.storage, ...stored.theme },
    { name: "favorites", kind: kinds.storage, ...stored.favorites },
    { name: "favorites:synced", kind: kinds.storage, ...stored.synced },
    {
      // Better Auth adds the prefix on an https site.
      name: "__Secure-better-auth.session_token",
      kind: kinds.cookie,
      ...stored.session,
    },
    { name: SIGNED_IN_COOKIE, kind: kinds.cookie, ...stored.signedIn },
  ];

  return (
    <LegalPage
      title={t.cookies.title}
      intro={t.cookies.intro}
      updated={UPDATED}
      sections={[
        {
          id: "stored",
          heading: stored.heading,
          content: (
            <>
              <p>{stored.text}</p>
              <table className="mt-6 w-full table-fixed text-left text-sm leading-normal sm:text-base">
                <thead className="text-dark dark:text-white">
                  <tr className="border-b border-black/20 dark:border-white/30">
                    <th className="w-[34%] py-3 pr-4 font-semibold">
                      {columns.name}
                    </th>
                    <th className="py-3 pr-4 font-semibold">
                      {columns.purpose}
                    </th>
                    <th className="w-[26%] py-3 font-semibold">
                      {columns.expires}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map(({ name, kind, purpose, expires }) => (
                    <tr
                      key={name}
                      className="border-b border-black/10 align-top dark:border-white/15"
                    >
                      <th scope="row" className="py-4 pr-4 font-normal">
                        <code className="text-dark text-sm wrap-anywhere dark:text-white">
                          {name}
                        </code>
                        <span className="text-muted block text-sm">{kind}</span>
                      </th>
                      <td className="py-4 pr-4">{purpose}</td>
                      <td className="py-4">{expires}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </>
          ),
        },
        {
          id: "analytics",
          heading: analytics.heading,
          content: <p>{analytics.text}</p>,
        },
        { id: "media", heading: media.heading, content: <p>{media.text}</p> },
        {
          id: "remove",
          heading: remove.heading,
          content: (
            <p>
              {remove.text}{" "}
              <Link
                href={localePath(locale, "/privacy")}
                className="text-link underline underline-offset-4"
              >
                {remove.privacyLink}
              </Link>
            </p>
          ),
        },
      ]}
    />
  );
}
