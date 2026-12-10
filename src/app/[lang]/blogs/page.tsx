import type { Metadata } from "next";

import BlogCard from "@/components/shared/Blog/blogCard";
import HeroSub from "@/components/shared/HeroSub";
import { getBlogs } from "@/components/utils/markdown";
import { getI18n } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t.nav.blog, description: t.home.blogText };
}

export default async function BlogsPage() {
  const { locale, t } = await getI18n();

  return (
    <main>
      <HeroSub
        title={t.blog.heading}
        description={t.home.blogText}
        badge={t.common.blog}
      />
      <section className="pt-0!">
        <div className="max-w-8xl container mx-auto grid grid-cols-1 gap-12 px-5 sm:grid-cols-2 lg:grid-cols-3 2xl:px-0">
          {getBlogs(locale).map((blog, index) => (
            <BlogCard
              key={blog.slug}
              blog={blog}
              locale={locale}
              eager={index < 3}
            />
          ))}
        </div>
      </section>
    </main>
  );
}
