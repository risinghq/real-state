import type { Metadata } from "next";

import ValuationForm from "@/components/Contact/ValuationForm";
import HeroSub from "@/components/shared/HeroSub";
import { localePath } from "@/i18n/config";
import { getI18n } from "@/i18n/server";
import { pageMetadata } from "@/lib/metadata";

export async function generateMetadata(): Promise<Metadata> {
  const { locale, t } = await getI18n();
  return pageMetadata({
    locale,
    path: "/sell",
    title: t.nav.sell,
    description: t.valuation.text,
  });
}

export default async function SellPage() {
  const { locale, t } = await getI18n();

  return (
    <main>
      <HeroSub
        title={t.valuation.title}
        description={t.valuation.text}
        badge={t.valuation.badge}
      />
      <div className="container mx-auto flex max-w-5xl flex-col gap-12 px-5 pb-14 md:pb-28 lg:flex-row lg:gap-20 2xl:px-0">
        <div className="lg:w-72 lg:shrink-0">
          <h2 className="text-dark mb-6 text-2xl font-medium dark:text-white">
            {t.valuation.stepsTitle}
          </h2>
          <ol className="text-muted flex list-decimal flex-col gap-4 pl-5">
            {t.valuation.steps.map((step) => (
              <li key={step} className="pl-2">
                {step}
              </li>
            ))}
          </ol>
        </div>
        <div className="flex-1">
          <ValuationForm
            t={t.valuation}
            contact={t.contact}
            errors={t.errors}
            privacyHref={localePath(locale, "/privacy")}
          />
        </div>
      </div>
    </main>
  );
}
