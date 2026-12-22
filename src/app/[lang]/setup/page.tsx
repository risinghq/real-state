import type { Metadata } from "next";
import { redirect } from "next/navigation";

import SignOutButton from "@/components/Auth/SignOutButton";
import Toaster from "@/components/shared/Toaster";
import { localePath } from "@/i18n/config";
import { getI18n } from "@/i18n/server";
import { getSavedCompany } from "@/lib/company";
import { requireAdmin } from "@/lib/dal";
import { photoUploadsEnabled } from "@/lib/photo-storage";

import CompanyForm from "../dashboard/company/CompanyForm";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t.company.setupTitle, robots: { index: false } };
}

// The dashboard sends an admin here until the company is saved.
export default async function SetupPage() {
  await requireAdmin();
  const { locale, t } = await getI18n();
  if (await getSavedCompany()) {
    redirect(localePath(locale, "/dashboard/company"));
  }

  return (
    <main className="px-4 pt-44 pb-20">
      <div className="mx-auto max-w-3xl">
        <h1 className="text-dark mb-2 text-4xl font-semibold dark:text-white">
          {t.company.setupTitle}
        </h1>
        <p className="text-muted mb-10 text-base">{t.company.setupIntro}</p>
        <CompanyForm
          locale={locale}
          canUpload={photoUploadsEnabled()}
          t={t.company}
          errors={t.errors}
        />
        <SignOutButton
          locale={locale}
          label={t.dashboard.signOut}
          className="text-muted hover:text-link mt-6 min-h-11 cursor-pointer"
        />
      </div>
      <Toaster />
    </main>
  );
}
