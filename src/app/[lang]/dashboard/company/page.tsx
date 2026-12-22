import type { Metadata } from "next";

import { getI18n } from "@/i18n/server";
import { getSavedCompany } from "@/lib/company";
import { requireAdmin } from "@/lib/dal";
import { photoUploadsEnabled } from "@/lib/photo-storage";

import CompanyForm from "./CompanyForm";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t.dashboard.company };
}

export default async function CompanyPage() {
  await requireAdmin();
  const { locale, t } = await getI18n();

  return (
    <>
      <h1 className="text-dark mb-2 text-4xl font-semibold dark:text-white">
        {t.dashboard.company}
      </h1>
      <p className="text-muted mb-10 max-w-2xl text-base">{t.company.intro}</p>
      <CompanyForm
        company={await getSavedCompany()}
        locale={locale}
        canUpload={photoUploadsEnabled()}
        t={t.company}
        errors={t.errors}
      />
    </>
  );
}
