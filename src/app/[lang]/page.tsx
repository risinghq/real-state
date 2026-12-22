import type { Metadata } from "next";

import FAQ from "@/components/Home/FAQs";
import FeaturedProperty from "@/components/Home/FeaturedProperty";
import GetInTouch from "@/components/Home/GetInTouch";
import Hero from "@/components/Home/Hero";
import Properties from "@/components/Home/Properties";
import Services from "@/components/Home/Services";
import Testimonial from "@/components/Home/Testimonial";
import BlogSmall from "@/components/shared/Blog";
import { fill } from "@/i18n/config";
import { getI18n } from "@/i18n/server";
import { getCompany } from "@/lib/company";
import { pageMetadata } from "@/lib/metadata";

export async function generateMetadata(): Promise<Metadata> {
  const { locale, t } = await getI18n();
  const { name } = await getCompany();
  return pageMetadata({
    locale,
    path: "/",
    title: fill(t.meta.title, { name }),
  });
}

export default function Home() {
  return (
    <main>
      <Hero />
      <Services />
      <Properties />
      <FeaturedProperty />
      <Testimonial />
      <BlogSmall />
      <GetInTouch />
      <FAQ />
    </main>
  );
}
