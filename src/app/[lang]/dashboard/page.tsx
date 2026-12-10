import type { Metadata } from "next";

import { fill } from "@/i18n/config";
import { getI18n } from "@/i18n/server";
import { requireStaff } from "@/lib/dal";
import { isRole } from "@/lib/roles";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t.dashboard.title };
}

export default async function DashboardPage() {
  const { user } = await requireStaff();
  const { t } = await getI18n();

  return (
    <div>
      <h1 className="text-dark text-4xl font-semibold dark:text-white">
        {fill(t.dashboard.hello, { name: user.name })}
      </h1>
      <p className="text-dark/70 mt-3 text-lg dark:text-white/70">
        {fill(t.dashboard.signedInAs, {
          role: isRole(user.role) ? t.roles[user.role] : "",
        })}
      </p>
    </div>
  );
}
