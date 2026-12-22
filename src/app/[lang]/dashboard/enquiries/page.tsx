import type { Metadata } from "next";

import { fill } from "@/i18n/config";
import { getI18n } from "@/i18n/server";
import { requireStaff } from "@/lib/dal";
import { listEnquiries } from "@/lib/enquiries";
import { site } from "@/site.config";

import { deleteEnquiryAction } from "./actions";
import DeleteButton from "./DeleteButton";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t.dashboard.enquiries };
}

const linkClass = "text-link underline-offset-4 hover:underline";

export default async function EnquiriesPage() {
  const { user } = await requireStaff();
  const { locale, t } = await getI18n();
  const enquiries = await listEnquiries();
  const received = new Intl.DateTimeFormat(site.intlLocale[locale], {
    dateStyle: "medium",
    timeStyle: "short",
  });
  // A day with no time reads as midnight UTC.
  const visit = new Intl.DateTimeFormat(site.intlLocale[locale], {
    dateStyle: "full",
    timeZone: "UTC",
  });

  return (
    <div className="text-dark dark:text-white">
      <h1 className="mb-8 text-4xl font-semibold">{t.dashboard.enquiries}</h1>
      {enquiries.length === 0 && <p>{t.enquiries.empty}</p>}
      <ul className="flex flex-col gap-4">
        {enquiries.map((enquiry) => {
          const request = enquiry.visitDate
            ? fill(t.enquiries.visit, {
                date: visit.format(new Date(enquiry.visitDate)),
              })
            : enquiry.kind === "valuation" && t.enquiries.valuation;
          return (
            <li
              key={enquiry.id}
              className="rounded-2xl border border-black/10 p-6 dark:border-white/20"
            >
              <p className="text-muted text-sm">
                <time dateTime={enquiry.createdAt.toISOString()}>
                  {received.format(enquiry.createdAt)}
                </time>
                {enquiry.reference && ` · ${enquiry.reference}`}
                {request && (
                  <span className="bg-primary text-dark ml-3 inline-block rounded-full px-3 py-1 font-medium">
                    {request}
                  </span>
                )}
              </p>
              <h2 className="text-xl font-medium">{enquiry.name}</h2>
              <p className="flex flex-wrap gap-x-6">
                {enquiry.email && (
                  <a className={linkClass} href={`mailto:${enquiry.email}`}>
                    {enquiry.email}
                  </a>
                )}
                <a className={linkClass} href={`tel:${enquiry.phone}`}>
                  {enquiry.phone}
                </a>
              </p>
              {enquiry.address && (
                <p className="mt-3">
                  {[
                    enquiry.propertyType &&
                      t.valuation.types[enquiry.propertyType],
                    enquiry.address,
                    enquiry.area && `${enquiry.area} m²`,
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
              )}
              {enquiry.message && (
                <p className="mt-3 max-w-[65ch] whitespace-pre-line">
                  {enquiry.message}
                </p>
              )}
              {user.role === "admin" && (
                <form action={deleteEnquiryAction} className="mt-3">
                  <input type="hidden" name="id" value={enquiry.id} />
                  <DeleteButton
                    label={t.enquiries.delete}
                    name={enquiry.name}
                    prompt={fill(t.enquiries.deletePrompt, {
                      name: enquiry.name,
                    })}
                  />
                </form>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
