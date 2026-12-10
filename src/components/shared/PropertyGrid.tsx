import type { Property } from "@/content/properties";
import { getI18n } from "@/i18n/server";

import PropertyCard from "./PropertyCard";

export default async function PropertyGrid({
  properties,
}: {
  properties: Property[];
}) {
  const { locale, t } = await getI18n();

  if (properties.length === 0) {
    return <p className="text-center dark:text-white">{t.listing.empty}</p>;
  }

  return (
    <div className="@container">
      <div className="grid grid-cols-1 gap-10 @2xl:grid-cols-2 @5xl:grid-cols-3">
        {properties.map((property) => (
          <PropertyCard
            key={property.slug}
            property={property}
            locale={locale}
            t={t}
          />
        ))}
      </div>
    </div>
  );
}
