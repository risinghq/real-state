import Link from "next/link";

import BlogCard from "@/components/shared/Blog/blogCard";
import SectionHeading from "@/components/shared/SectionHeading";
import { getBlogs } from "@/components/utils/markdown";
import { localePath } from "@/i18n/config";
import { getI18n } from "@/i18n/server";

export default async function BlogSmall() {
  const { locale, t } = await getI18n();

  return (
    <section>
      <div className="max-w-8xl container mx-auto px-5 2xl:px-0">
        <div className="mb-10 flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
          <SectionHeading
            badge={t.common.blog}
            title={t.home.blogTitle}
            text={t.home.blogText}
          />
          <Link
            href={localePath(locale, "/blogs")}
            className="bg-dark dark:text-dark hover:bg-primary hover:text-dark rounded-full px-8 py-4 text-white duration-300 dark:bg-white"
          >
            {t.home.readAll}
          </Link>
        </div>
        <div className="grid grid-cols-1 gap-12 sm:grid-cols-2 lg:grid-cols-3">
          {getBlogs(locale)
            .slice(0, 3)
            .map((blog) => (
              <BlogCard key={blog.slug} blog={blog} locale={locale} />
            ))}
        </div>
      </div>
    </section>
  );
}
