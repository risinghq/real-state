import type { Property } from "@/content/properties";
import { getI18n } from "@/i18n/server";

import PropertyCard from "./PropertyCard";

export default async function PropertyGrid({
  properties,
  aboveFold = false,
}: {
  properties: Property[];
  aboveFold?: boolean;
}) {
  const { locale, t } = await getI18n();

  if (properties.length === 0) {
    return <p className="text-center dark:text-white">{t.listing.empty}</p>;
  }

  return (
    <div className="@container">
      <div className="grid grid-cols-1 gap-10 @2xl:grid-cols-2 @5xl:grid-cols-3">
        {properties.map((property, index) => (
          <PropertyCard
            key={property.slug}
            property={property}
            locale={locale}
            t={t}
            eager={aboveFold && index < 3}
          />
        ))}
      </div>
    </div>
  );
}
