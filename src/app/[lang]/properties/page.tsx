import type { Metadata } from "next";
import { Suspense } from "react";

import ListingSearch from "@/components/Listings/ListingSearch";
import SearchResults from "@/components/Listings/SearchResults";
import HeroSub from "@/components/shared/HeroSub";
import PropertyCard from "@/components/shared/PropertyCard";
import { getI18n } from "@/i18n/server";
import { EMPTY_SEARCH, searchFacts } from "@/lib/listing-search";
import { getListings } from "@/lib/listings";
import { site } from "@/site.config";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t.nav.properties, description: t.listing.description };
}

export default async function PropertiesPage() {
  const { locale, t } = await getI18n();
  const items = (await getListings()).map((property, index) => ({
    id: property.slug,
    facts: searchFacts(property, site.currency),
    card: (
      <PropertyCard
        property={property}
        locale={locale}
        t={t}
        eager={index < 3}
      />
    ),
  }));
  const labels = {
    ...t.search,
    operations: t.property.operation,
    categories: {
      residential: t.nav.residential,
      luxury: t.nav.luxury,
      apartment: t.nav.apartments,
      office: t.nav.offices,
    },
  };

  return (
    <main>
      <HeroSub
        title={t.home.listingTitle}
        description={t.listing.description}
        badge={t.common.properties}
      />
      <section className="pt-0!">
        <div className="max-w-8xl container mx-auto px-5 2xl:px-0">
          {items.length === 0 ? (
            <p className="text-center dark:text-white">{t.listing.empty}</p>
          ) : (
            // The prerendered page holds every listing, unfiltered.
            <Suspense
              fallback={
                <SearchResults items={items} t={labels} search={EMPTY_SEARCH} />
              }
            >
              <ListingSearch items={items} t={labels} />
            </Suspense>
          )}
        </div>
      </section>
    </main>
  );
}
