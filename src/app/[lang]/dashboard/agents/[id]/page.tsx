import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { getI18n } from "@/i18n/server";
import { getAgentById } from "@/lib/agents";
import { requireAdmin } from "@/lib/dal";
import { photoUploadsEnabled } from "@/lib/photo-storage";

import AgentForm from "../AgentForm";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t.editor.edit };
}

export default async function EditAgentPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin();
  const { locale, t } = await getI18n();
  const agent = await getAgentById((await params).id);
  if (!agent) notFound();

  return (
    <div>
      <h1 className="text-dark mb-8 text-4xl font-semibold dark:text-white">
        {agent.name}
      </h1>
      <AgentForm
        key={agent.id}
        agent={agent}
        locale={locale}
        canUpload={photoUploadsEnabled()}
        t={t.agentEditor}
        editor={t.editor}
        errors={t.errors}
      />
    </div>
  );
}
