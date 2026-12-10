import type { Metadata } from "next";
import Link from "next/link";

import { localePath } from "@/i18n/config";
import { getI18n } from "@/i18n/server";
import { requireStaff } from "@/lib/dal";
import { listingPrice } from "@/lib/listing";
import { getListings } from "@/lib/listings";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t.dashboard.listings };
}

const linkClass = "text-primary underline-offset-4 hover:underline";

export default async function ListingsDashboardPage() {
  await requireStaff();
  const { locale, t } = await getI18n();
  const listings = await getListings();

  return (
    <div>
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-dark text-4xl font-semibold dark:text-white">
          {t.dashboard.listings}
        </h1>
        <Link
          className={linkClass}
          href={localePath(locale, "/dashboard/listings/new")}
        >
          {t.editor.add}
        </Link>
      </div>
      <div className="overflow-x-auto">
        <table className="text-dark w-full text-left text-base dark:text-white">
          <thead>
            <tr className="border-b border-black/10 dark:border-white/20">
              <th className="py-3 pr-4">{t.editor.reference}</th>
              <th className="py-3 pr-4">{t.editor.name}</th>
              <th className="py-3 pr-4">{t.editor.operation}</th>
              <th className="py-3 pr-4">{t.editor.status}</th>
              <th className="py-3 pr-4">{t.editor.price}</th>
              <th className="py-3">{t.editor.actions}</th>
            </tr>
          </thead>
          <tbody>
            {listings.map((listing) => (
              <tr
                key={listing.id}
                className="border-b border-black/10 dark:border-white/20"
              >
                <td className="py-3 pr-4">{listing.reference}</td>
                <td className="py-3 pr-4">{listing.name}</td>
                <td className="py-3 pr-4">
                  {t.property.operation[listing.operation]}
                </td>
                <td className="py-3 pr-4">
                  {t.editor.statuses[listing.status]}
                </td>
                <td className="py-3 pr-4">
                  {listingPrice(locale, t, listing)}
                </td>
                <td className="py-3">
                  <Link
                    className={linkClass}
                    href={localePath(
                      locale,
                      `/dashboard/listings/${listing.id}`,
                    )}
                    aria-label={`${t.editor.edit} ${listing.reference}`}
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
