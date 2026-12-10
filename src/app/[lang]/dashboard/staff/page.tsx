import type { Metadata } from "next";
import Link from "next/link";

import { fill, localePath } from "@/i18n/config";
import { getI18n } from "@/i18n/server";
import { requireAdmin } from "@/lib/dal";
import { listStaffPage } from "@/lib/staff-list";

import { PAGE_SIZE, pageHref, parsePage, type SearchParams } from "./paging";
import StaffManager, { type StaffRow } from "./StaffManager";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t.dashboard.staff };
}

const linkClass = "text-primary underline-offset-4 hover:underline";

export default async function StaffPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const session = await requireAdmin();
  const { locale, t } = await getI18n();
  const params = await searchParams;
  const page = parsePage(params.page);

  const { users, total } = await listStaffPage(
    PAGE_SIZE,
    (page - 1) * PAGE_SIZE,
  );
  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const href = (target: number) => localePath(locale, pageHref(params, target));

  const staff: StaffRow[] = users.map((user) => ({
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role ?? "",
    banned: Boolean(user.banned),
    banReason: user.banReason,
    mustChangePassword: user.mustChangePassword,
  }));

  return (
    <div>
      <h1 className="text-dark mb-8 text-4xl font-semibold dark:text-white">
        {t.dashboard.staff}
      </h1>
      <StaffManager
        staff={staff}
        currentUserId={session.user.id}
        t={t.staff}
        errors={t.errors}
        roles={t.roles}
      />
      {page > pageCount ? (
        <p className="text-dark mt-8 dark:text-white">
          {fill(t.staff.noPage, { page })}{" "}
          <Link className={linkClass} href={href(1)}>
            {t.staff.firstPage}
          </Link>
        </p>
      ) : (
        <nav
          aria-label={t.staff.pages}
          className="text-dark mt-8 flex items-center gap-6 dark:text-white"
        >
          {page > 1 && (
            <Link className={linkClass} rel="prev" href={href(page - 1)}>
              {t.staff.previous}
            </Link>
          )}
          <span>{fill(t.staff.summary, { page, pageCount, total })}</span>
          {page < pageCount && (
            <Link className={linkClass} rel="next" href={href(page + 1)}>
              {t.staff.next}
            </Link>
          )}
        </nav>
      )}
    </div>
  );
}
