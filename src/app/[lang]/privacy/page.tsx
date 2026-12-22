import type { Metadata } from "next";

import TextPage from "@/components/shared/TextPage";
import { fill } from "@/i18n/config";
import { getI18n } from "@/i18n/server";
import { getCompany } from "@/lib/company";
import { accountsEnabled } from "@/lib/mail";
import { pageMetadata } from "@/lib/metadata";

export async function generateMetadata(): Promise<Metadata> {
  const { locale, t } = await getI18n();
  return pageMetadata({
    locale,
    path: "/privacy",
    title: t.privacy.title,
    description: t.privacy.intro,
  });
}

export default async function PrivacyPage() {
  const { t } = await getI18n();
  const company = await getCompany();
  const { intro, title } = t.privacy;
  // A site without visitor accounts keeps nothing about them.
  const { account, ...common } = t.privacy.sections;
  const sections = accountsEnabled() ? { ...common, account } : common;
  const values = {
    owner: company.owner ?? company.name,
    address: company.address,
    email: company.email,
  };

  return (
    <TextPage
      title={title}
      intro={intro}
      badge={t.footer.legalBadge}
      sections={Object.values(sections).map(({ heading, text }) => ({
        heading,
        text: fill(text, values),
      }))}
    />
  );
}
