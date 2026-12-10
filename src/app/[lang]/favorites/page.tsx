import type { Metadata } from "next";

import FavoriteList from "@/components/Favorites/FavoriteList";
import HeroSub from "@/components/shared/HeroSub";
import PropertyCard from "@/components/shared/PropertyCard";
import { localePath } from "@/i18n/config";
import { getI18n } from "@/i18n/server";
import { getListings } from "@/lib/listings";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  // Each visitor sees their own list, so there is nothing to index.
  return { title: t.nav.favorites, robots: { index: false } };
}

export default async function FavoritesPage() {
  const { locale, t } = await getI18n();
  const items = (await getListings()).map((property) => ({
    id: property.slug,
    card: <PropertyCard property={property} locale={locale} t={t} />,
  }));

  return (
    <main>
      <HeroSub
        title={t.nav.favorites}
        description={t.favorites.description}
        badge={t.common.properties}
      />
      <section className="pt-0!">
        <div className="max-w-8xl container mx-auto px-5 2xl:px-0">
          <FavoriteList
            items={items}
            empty={t.favorites.empty}
            browse={t.home.viewProperties}
            browseHref={localePath(locale, "/properties")}
          />
        </div>
      </section>
    </main>
  );
}
