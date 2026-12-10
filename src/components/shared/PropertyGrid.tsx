import type { Listing } from "@/db/schema";
import { getI18n } from "@/i18n/server";

import CardGrid from "./CardGrid";
import PropertyCard from "./PropertyCard";

export default async function PropertyGrid({
  properties,
  aboveFold = false,
}: {
  properties: Listing[];
  aboveFold?: boolean;
}) {
  const { locale, t } = await getI18n();

  if (properties.length === 0) {
    return <p className="text-center dark:text-white">{t.listing.empty}</p>;
  }

  return (
    <CardGrid>
      {properties.map((property, index) => (
        <PropertyCard
          key={property.slug}
          property={property}
          locale={locale}
          t={t}
          eager={aboveFold && index < 3}
        />
      ))}
    </CardGrid>
  );
}
