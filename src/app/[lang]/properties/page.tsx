import type { Metadata } from "next";
import { Suspense } from "react";

import ListingSearch from "@/components/Listings/ListingSearch";
import SearchResults from "@/components/Listings/SearchResults";
import HeroSub from "@/components/shared/HeroSub";
import PropertyCard from "@/components/shared/PropertyCard";
import { formatPrice } from "@/i18n/format";
import { getI18n } from "@/i18n/server";
import { EMPTY_SEARCH, searchFacts } from "@/lib/listing-search";
import { getListings } from "@/lib/listings";
import { accountsEnabled } from "@/lib/mail";
import { pageMetadata } from "@/lib/metadata";
import { categoryLabels } from "@/lib/search-label";
import { site } from "@/site.config";

export async function generateMetadata(): Promise<Metadata> {
  const { locale, t } = await getI18n();
  return pageMetadata({
    locale,
    path: "/properties",
    title: t.nav.properties,
    description: t.listing.description,
  });
}

export default async function PropertiesPage() {
  const { locale, t } = await getI18n();
  const items = (await getListings()).map((property, index) => ({
    id: property.slug,
    facts: searchFacts(property, site.currency),
    place: property.position
      ? {
          ...property.position,
          name: property.name,
          price: formatPrice(
            locale,
            property.price,
            property.currency ?? undefined,
          ),
        }
      : undefined,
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
    controls: t.map,
    operations: t.property.operation,
    categories: categoryLabels(t),
  };
  const save = accountsEnabled()
    ? { locale, t: { account: t.account, errors: t.errors } }
    : undefined;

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
              <ListingSearch items={items} t={labels} save={save} />
            </Suspense>
          )}
        </div>
      </section>
    </main>
  );
}
