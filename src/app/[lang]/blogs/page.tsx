import type { Metadata } from "next";

import BlogCard, { FeaturedBlogCard } from "@/components/shared/Blog/blogCard";
import HeroSub from "@/components/shared/HeroSub";
import { getBlogs } from "@/components/utils/markdown";
import { getI18n } from "@/i18n/server";
import { pageMetadata } from "@/lib/metadata";

export async function generateMetadata(): Promise<Metadata> {
  const { locale, t } = await getI18n();
  return pageMetadata({
    locale,
    path: "/blogs",
    title: t.nav.blog,
    description: t.home.blogText,
  });
}

export default async function BlogsPage() {
  const { locale, t } = await getI18n();
  const [latest, ...older] = getBlogs(locale);

  return (
    <main>
      <HeroSub
        title={t.blog.heading}
        description={t.home.blogText}
        badge={t.common.blog}
      />
      <section className="pt-0!">
        <div className="max-w-8xl container mx-auto flex flex-col gap-16 px-5 2xl:px-0">
          {latest ? <FeaturedBlogCard blog={latest} locale={locale} /> : null}
          <div className="grid grid-cols-1 gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {older.map((blog) => (
              <BlogCard key={blog.slug} blog={blog} locale={locale} />
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
