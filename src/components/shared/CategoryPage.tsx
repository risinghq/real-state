import { properties, type Category } from "@/content/properties";
import { getI18n } from "@/i18n/server";

import HeroSub from "./HeroSub";
import PropertyGrid from "./PropertyGrid";

const titles = {
  residential: "residential",
  luxury: "luxury",
  apartment: "apartments",
  office: "offices",
} as const;

export async function categoryMetadata(category: Category) {
  const { t } = await getI18n();
  return { title: t.nav[titles[category]] };
}

export default async function CategoryPage({
  category,
}: {
  category: Category;
}) {
  const { t } = await getI18n();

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
            properties={properties.filter((property) =>
              property.categories.includes(category),
            )}
          />
        </div>
      </section>
    </main>
  );
}
