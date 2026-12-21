import type { Metadata } from "next";

import { getI18n } from "@/i18n/server";
import { getAgents } from "@/lib/agents";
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
  // The form is a client component: it receives only what it shows.
  const agents = (await getAgents()).map(({ id, name }) => ({ id, name }));

  return (
    <div>
      <h1 className="text-dark mb-8 text-4xl font-semibold dark:text-white">
        {t.editor.add}
      </h1>
      <ListingForm
        agents={agents}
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
