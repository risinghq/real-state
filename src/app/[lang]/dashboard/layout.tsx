import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import SignOutButton from "@/components/Auth/SignOutButton";
import Toaster from "@/components/shared/Toaster";
import { localePath } from "@/i18n/config";
import { getI18n } from "@/i18n/server";
import { getSavedCompany } from "@/lib/company";
import { requireStaff } from "@/lib/dal";

export const metadata: Metadata = { robots: { index: false } };

const linkClass = "text-dark hover:text-link text-base dark:text-white";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await requireStaff();
  const { locale, t } = await getI18n();
  if (session.user.role === "admin" && !(await getSavedCompany())) {
    redirect(localePath(locale, "/setup"));
  }

  return (
    <main className="pt-44 pb-20">
      <div className="max-w-8xl container mx-auto px-4">
        <nav className="mb-10 flex flex-wrap items-center gap-x-6 gap-y-3 border-b border-black/10 pb-4 dark:border-white/20">
          <Link href={localePath(locale, "/dashboard")} className={linkClass}>
            {t.dashboard.overview}
          </Link>
          <Link
            href={localePath(locale, "/dashboard/listings")}
            className={linkClass}
          >
            {t.dashboard.listings}
          </Link>
          <Link
            href={localePath(locale, "/dashboard/enquiries")}
            className={linkClass}
          >
            {t.dashboard.enquiries}
          </Link>
          {session.user.role === "admin" && (
            <>
              <Link
                href={localePath(locale, "/dashboard/agents")}
                className={linkClass}
              >
                {t.dashboard.agents}
              </Link>
              <Link
                href={localePath(locale, "/dashboard/staff")}
                className={linkClass}
              >
                {t.dashboard.staff}
              </Link>
              <Link
                href={localePath(locale, "/dashboard/company")}
                className={linkClass}
              >
                {t.dashboard.company}
              </Link>
            </>
          )}
          <SignOutButton
            locale={locale}
            label={t.dashboard.signOut}
            className={`${linkClass} ml-auto cursor-pointer`}
          />
        </nav>
        {children}
      </div>
      <Toaster />
    </main>
  );
}
