import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { getI18n } from "@/i18n/server";
import { getAgents } from "@/lib/agents";
import { requireStaff } from "@/lib/dal";
import { getListings } from "@/lib/listings";
import { photoUploadsEnabled } from "@/lib/photo-storage";

import ListingForm from "../ListingForm";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t.editor.edit };
}

export default async function EditListingPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await requireStaff();
  const { locale, t } = await getI18n();
  const { id } = await params;
  const listing = (await getListings()).find((item) => item.id === id);
  if (!listing) notFound();
  // The form is a client component: it receives only what it shows.
  const agents = (await getAgents()).map((agent) => ({
    id: agent.id,
    name: agent.name,
  }));

  return (
    <div>
      <h1 className="text-dark mb-8 text-4xl font-semibold dark:text-white">
        {listing.name}
      </h1>
      <ListingForm
        key={listing.id}
        listing={listing}
        agents={agents}
        locale={locale}
        canDelete={session.user.role === "admin"}
        canUpload={photoUploadsEnabled()}
        t={t.editor}
        property={t.property}
        errors={t.errors}
      />
    </div>
  );
}
