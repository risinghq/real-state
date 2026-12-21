import type { Metadata } from "next";
import Link from "next/link";

import { localePath } from "@/i18n/config";
import { getI18n } from "@/i18n/server";
import { getAgents } from "@/lib/agents";
import { requireAdmin } from "@/lib/dal";
import { getListings } from "@/lib/listings";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t.dashboard.agents };
}

const linkClass = "text-link underline-offset-4 hover:underline";

export default async function AgentsDashboardPage() {
  await requireAdmin();
  const { locale, t } = await getI18n();
  const [agents, listings] = await Promise.all([getAgents(), getListings()]);

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-dark text-4xl font-semibold dark:text-white">
          {t.dashboard.agents}
        </h1>
        <Link
          className={linkClass}
          href={localePath(locale, "/dashboard/agents/new")}
        >
          {t.agentEditor.add}
        </Link>
      </div>
      <p className="text-muted mb-8 max-w-2xl text-base">
        {t.agentEditor.intro}
      </p>
      <div className="overflow-x-auto">
        <table className="text-dark w-full text-left text-base dark:text-white">
          <thead>
            <tr className="border-b border-black/10 dark:border-white/20">
              <th className="py-3 pr-4">{t.editor.name}</th>
              <th className="py-3 pr-4">{t.agentEditor.phone}</th>
              <th className="py-3 pr-4">{t.dashboard.listings}</th>
              <th className="py-3">{t.editor.actions}</th>
            </tr>
          </thead>
          <tbody>
            {agents.map((agent) => (
              <tr
                key={agent.id}
                className="border-b border-black/10 dark:border-white/20"
              >
                <td className="py-3 pr-4">{agent.name}</td>
                <td className="py-3 pr-4 whitespace-nowrap">{agent.phone}</td>
                <td className="py-3 pr-4 tabular-nums">
                  {
                    listings.filter(({ agentId }) => agentId === agent.id)
                      .length
                  }
                </td>
                <td className="py-3">
                  <Link
                    className={linkClass}
                    href={localePath(locale, `/dashboard/agents/${agent.id}`)}
                    aria-label={`${t.editor.edit} ${agent.name}`}
                  >
                    {t.editor.edit}
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
