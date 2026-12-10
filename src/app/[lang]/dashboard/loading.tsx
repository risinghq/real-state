import { getI18n } from "@/i18n/server";

export default async function DashboardLoading() {
  const { t } = await getI18n();

  return (
    <output className="text-dark/70 block text-lg dark:text-white/70">
      {t.dashboard.loading}
    </output>
  );
}
