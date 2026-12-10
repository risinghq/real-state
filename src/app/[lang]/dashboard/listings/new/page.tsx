import type { Metadata } from "next";

import { getI18n } from "@/i18n/server";
import { requireStaff } from "@/lib/dal";
import { photoUploadsEnabled } from "@/lib/photo-storage";

import ListingForm from "../ListingForm";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t.editor.add };
}

export default async function NewListingPage() {
  await requireStaff();
  const { locale, t } = await getI18n();

  return (
    <div>
      <h1 className="text-dark mb-8 text-4xl font-semibold dark:text-white">
        {t.editor.add}
      </h1>
      <ListingForm
        locale={locale}
        canDelete={false}
        canUpload={photoUploadsEnabled()}
        t={t.editor}
        property={t.property}
        errors={t.errors}
      />
    </div>
  );
}
