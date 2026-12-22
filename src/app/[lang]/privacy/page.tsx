import type { Metadata } from "next";
import Link from "next/link";
import { Fragment } from "react";

import LegalPage from "@/components/shared/LegalPage";
import { fill, localePath } from "@/i18n/config";
import { getI18n } from "@/i18n/server";
import { getCompany } from "@/lib/company";
import { accountsEnabled } from "@/lib/mail";
import { pageMetadata } from "@/lib/metadata";

// Change it with the text of the page.
const UPDATED = "2026-12-22";

export async function generateMetadata(): Promise<Metadata> {
  const { locale, t } = await getI18n();
  return pageMetadata({
    locale,
    path: "/privacy",
    title: t.privacy.title,
    description: t.privacy.intro,
  });
}

function EmailLinks({ text, email }: { text: string; email: string }) {
  return text.split("{email}").map((part, index) => (
    // oxlint-disable-next-line react/no-array-index-key -- the parts never move
    <Fragment key={index}>
      {index > 0 && (
        <a
          href={`mailto:${email}`}
          className="text-link wrap-anywhere underline underline-offset-4"
        >
          {email}
        </a>
      )}
      {part}
    </Fragment>
  ));
}

export default async function PrivacyPage() {
  const { locale, t } = await getI18n();
  const company = await getCompany();
  const { email } = company;
  const { controller, data, account, use, sharing, rights } =
    t.privacy.sections;
  const sections: Record<
    string,
    { heading: string; text: string; items?: string[] }
  > = {
    controller: {
      ...controller,
      text: fill(controller.text, {
        owner: company.owner ?? company.name,
        address: company.address,
      }),
    },
    data,
    // A site without visitor accounts keeps nothing about them.
    ...(accountsEnabled() ? { account } : {}),
    use,
    sharing,
    rights,
  };

  return (
    <LegalPage
      title={t.privacy.title}
      intro={t.privacy.intro}
      updated={UPDATED}
      sections={[
        ...Object.entries(sections).map(([id, { heading, text, items }]) => ({
          id,
          heading,
          content: (
            <>
              <p>
                <EmailLinks text={text} email={email} />
              </p>
              {items && (
                <ul className="mt-3 list-disc space-y-2 pl-5">
                  {items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              )}
            </>
          ),
        })),
        {
          id: "cookies",
          heading: t.cookies.title,
          content: (
            <p>
              {t.privacy.cookies}{" "}
              <Link
                href={localePath(locale, "/cookies")}
                className="text-link underline underline-offset-4"
              >
                {t.privacy.cookiesLink}
              </Link>
            </p>
          ),
        },
      ]}
    />
  );
}
