import Image from "next/image";
import Link from "next/link";

import { localePath, type Locale } from "@/i18n/config";
import { formatDate } from "@/i18n/format";
import type { Blog } from "@/types/blog";

export function getBlogHref(locale: Locale, slug: string | undefined) {
  return localePath(locale, `/blogs/${encodeURIComponent(slug ?? "")}`);
}

export default function BlogCard({
  blog,
  locale,
  eager = false,
}: {
  blog: Blog;
  locale: Locale;
  eager?: boolean;
}) {
  const { title, coverImage, date, slug, tag } = blog;
  return (
    <Link href={getBlogHref(locale, slug)} className="group block">
      <div className="overflow-hidden rounded-2xl">
        <Image
          src={coverImage ?? ""}
          alt=""
          width={440}
          height={380}
          loading={eager ? "eager" : "lazy"}
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className="aspect-[190/163] w-full object-cover duration-300 motion-safe:transition-transform motion-safe:group-hover:scale-105"
        />
      </div>
      <div className="flex items-center justify-between gap-4">
        <div>
          <h3 className="text-dark group-hover:text-primary mt-2 text-xl font-medium dark:text-white">
            {title}
          </h3>
          <time
            dateTime={date}
            className="text-dark/50 text-base leading-loose font-medium dark:text-white/50"
          >
            {formatDate(locale, date)}
          </time>
        </div>
        <p className="bg-dark/5 text-dark rounded-full px-5 py-2.5 text-sm font-semibold dark:bg-white/15 dark:text-white">
          {tag}
        </p>
      </div>
    </Link>
  );
}
