import type { Metadata } from "next";

import HeroSub from "@/components/shared/HeroSub";
import PropertyGrid from "@/components/shared/PropertyGrid";
import { getI18n } from "@/i18n/server";
import { getListings } from "@/lib/listings";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t.nav.properties, description: t.listing.description };
}

export default async function PropertiesPage() {
  const { t } = await getI18n();

  return (
    <main>
      <HeroSub
        title={t.home.listingTitle}
        description={t.listing.description}
        badge={t.common.properties}
      />
      <section className="pt-0!">
        <div className="max-w-8xl container mx-auto px-5 2xl:px-0">
          <PropertyGrid properties={await getListings()} aboveFold />
        </div>
      </section>
    </main>
  );
}
