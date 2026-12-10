import PropertyGrid from "@/components/shared/PropertyGrid";
import SectionHeading from "@/components/shared/SectionHeading";
import { properties } from "@/content/properties";
import { getI18n } from "@/i18n/server";

export default async function Properties() {
  const { t } = await getI18n();

  return (
    <section>
      <div className="max-w-8xl container mx-auto px-5 2xl:px-0">
        <SectionHeading
          badge={t.common.properties}
          title={t.home.listingTitle}
          text={t.home.listingText}
          className="mb-16 items-center text-center"
        />
        <PropertyGrid properties={properties.slice(0, 6)} />
      </div>
    </section>
  );
}
