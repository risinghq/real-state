import Image from "next/image";
import Link from "next/link";

import { localePath, type Locale } from "@/i18n/config";
import { formatDate } from "@/i18n/format";
import type { Blog } from "@/types/blog";

export function getBlogHref(locale: Locale, slug: string) {
  return localePath(locale, `/blogs/${encodeURIComponent(slug)}`);
}

export function BlogMeta({ blog, locale }: { blog: Blog; locale: Locale }) {
  return (
    <p className="text-dark/60 flex items-center gap-2 text-sm dark:text-white/60">
      <span className="text-primary font-semibold">{blog.tag}</span>
      <span aria-hidden="true">·</span>
      <time dateTime={blog.date}>{formatDate(locale, blog.date)}</time>
    </p>
  );
}

const cover =
  "aspect-[3/2] w-full object-cover duration-300 motion-safe:transition-transform motion-safe:group-hover:scale-105";
const heading =
  "text-dark group-hover:text-primary font-semibold text-balance dark:text-white";
const summary = "text-dark/60 text-base text-pretty dark:text-white/60";

export default function BlogCard({
  blog,
  locale,
  eager = false,
}: {
  blog: Blog;
  locale: Locale;
  eager?: boolean;
}) {
  return (
    <Link href={getBlogHref(locale, blog.slug)} className="group block">
      <div className="overflow-hidden rounded-2xl">
        <Image
          src={blog.coverImage}
          alt=""
          width={440}
          height={293}
          loading={eager ? "eager" : "lazy"}
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className={cover}
        />
      </div>
      <div className="mt-4 flex flex-col gap-2">
        <BlogMeta blog={blog} locale={locale} />
        <h3 className={`${heading} text-xl leading-snug`}>{blog.title}</h3>
        <p className={`${summary} line-clamp-2`}>{blog.detail}</p>
      </div>
    </Link>
  );
}

// The newest post, shown wide at the top of the blog.
export function FeaturedBlogCard({
  blog,
  locale,
}: {
  blog: Blog;
  locale: Locale;
}) {
  return (
    <Link
      href={getBlogHref(locale, blog.slug)}
      className="group grid items-center gap-6 lg:grid-cols-5 lg:gap-12"
    >
      <div className="overflow-hidden rounded-2xl lg:col-span-3">
        <Image
          src={blog.coverImage}
          alt=""
          width={800}
          height={533}
          preload
          sizes="(max-width: 1024px) 100vw, 60vw"
          className={cover}
        />
      </div>
      <div className="flex flex-col gap-3 lg:col-span-2">
        <BlogMeta blog={blog} locale={locale} />
        <h2 className={`${heading} lg:text-40 text-2xl leading-tight`}>
          {blog.title}
        </h2>
        <p className={summary}>{blog.detail}</p>
      </div>
    </Link>
  );
}
