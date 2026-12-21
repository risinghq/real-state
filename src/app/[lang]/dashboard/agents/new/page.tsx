import type { Metadata } from "next";

import { getI18n } from "@/i18n/server";
import { requireAdmin } from "@/lib/dal";
import { photoUploadsEnabled } from "@/lib/photo-storage";

import AgentForm from "../AgentForm";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t.agentEditor.add };
}

export default async function NewAgentPage() {
  await requireAdmin();
  const { locale, t } = await getI18n();

  return (
    <div>
      <h1 className="text-dark mb-8 text-4xl font-semibold dark:text-white">
        {t.agentEditor.add}
      </h1>
      <AgentForm
        locale={locale}
        canUpload={photoUploadsEnabled()}
        t={t.agentEditor}
        editor={t.editor}
        errors={t.errors}
      />
    </div>
  );
}
