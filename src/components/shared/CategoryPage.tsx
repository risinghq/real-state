import { getI18n } from "@/i18n/server";
import type { Category } from "@/lib/listing";
import { getListings } from "@/lib/listings";
import { pageMetadata } from "@/lib/metadata";

import HeroSub from "./HeroSub";
import PropertyGrid from "./PropertyGrid";

const titles = {
  residential: "residential",
  luxury: "luxury",
  apartment: "apartments",
  office: "offices",
} as const;

const paths = {
  residential: "/residential-homes",
  luxury: "/luxury-villa",
  apartment: "/apartments",
  office: "/office-spaces",
} as const;

export async function categoryMetadata(category: Category) {
  const { locale, t } = await getI18n();
  return pageMetadata({
    locale,
    path: paths[category],
    title: t.nav[titles[category]],
    description: t.listing.description,
  });
}

export default async function CategoryPage({
  category,
}: {
  category: Category;
}) {
  const { t } = await getI18n();
  const listings = await getListings();

  return (
    <main>
      <HeroSub
        title={t.nav[titles[category]]}
        description={t.listing.description}
        badge={t.common.properties}
      />
      <section className="pt-0!">
        <div className="max-w-8xl container mx-auto px-5 2xl:px-0">
          <PropertyGrid
            aboveFold
            properties={listings.filter((property) =>
              property.categories.includes(category),
            )}
          />
        </div>
      </section>
    </main>
  );
}
