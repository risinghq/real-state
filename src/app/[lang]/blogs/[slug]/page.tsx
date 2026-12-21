import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import BlogCard from "@/components/shared/Blog/blogCard";
import {
  getPost,
  getPostSlugs,
  getReadingMinutes,
  getRelatedBlogs,
} from "@/components/utils/markdown";
import markdownToHtml from "@/components/utils/markdownToHtml";
import { fill, isLocale, localePath } from "@/i18n/config";
import { formatDate } from "@/i18n/format";
import { getI18n } from "@/i18n/server";
import { pageMetadata } from "@/lib/metadata";

type PostProps = { params: Promise<{ slug: string }> };

export function generateStaticParams({ params }: { params: { lang: string } }) {
  return isLocale(params.lang)
    ? getPostSlugs(params.lang).map((slug) => ({ slug }))
    : [];
}

export async function generateMetadata({
  params,
}: PostProps): Promise<Metadata> {
  const { locale } = await getI18n();
  const post = getPost(locale, (await params).slug);
  if (!post) return {};
  return {
    ...pageMetadata({
      locale,
      path: `/blogs/${post.slug}`,
      title: post.title,
      description: post.detail,
      article: {
        publishedTime: post.date.toISOString(),
        authors: [post.author],
      },
    }),
    authors: [{ name: post.author }],
  };
}

export default async function PostPage({ params }: PostProps) {
  const { locale, t } = await getI18n();
  const post = getPost(locale, (await params).slug);
  if (!post) notFound();

  const content = await markdownToHtml(post.content);
  const date = post.date.toISOString();

  return (
    <main>
      <article>
        <header className="mx-auto max-w-2xl px-5 pt-36 sm:pt-44">
          <Link
            href={localePath(locale, "/blogs")}
            className="text-dark/60 hover:text-primary -my-2 flex w-fit items-center gap-2 py-2 text-sm font-semibold duration-300 dark:text-white/60"
          >
            <ArrowLeft size={16} aria-hidden="true" />
            {t.blog.back}
          </Link>
          <p className="text-primary mt-8 text-sm font-semibold">{post.tag}</p>
          <h1 className="text-dark mt-2 text-3xl leading-tight font-semibold text-balance sm:text-5xl dark:text-white">
            {post.title}
          </h1>
          <p className="text-dark/60 mt-4 text-lg text-pretty dark:text-white/60">
            {post.detail}
          </p>
          <div className="mt-8 flex items-center gap-3">
            <Image
              src={post.authorImage}
              alt=""
              width={44}
              height={44}
              className="size-11 rounded-full object-cover"
            />
            <div className="text-sm">
              <p className="text-dark font-semibold dark:text-white">
                {post.author}
              </p>
              <p className="text-dark/60 dark:text-white/60">
                <time dateTime={date}>{formatDate(locale, date)}</time>
                {" · "}
                {fill(t.blog.readingTime, {
                  minutes: String(getReadingMinutes(post.content)),
                })}
              </p>
            </div>
          </div>
        </header>
        <div className="mx-auto mt-10 max-w-5xl px-5">
          <Image
            src={post.coverImage}
            alt=""
            width={984}
            height={554}
            sizes="(max-width: 1024px) 100vw, 984px"
            preload
            className="aspect-[3/2] w-full rounded-2xl object-cover sm:aspect-video"
          />
        </div>
        <div
          className="blog-details mx-auto mt-10 max-w-2xl px-5 sm:mt-14"
          dangerouslySetInnerHTML={{ __html: content }}
        />
      </article>
      <section className="pb-24">
        <div className="max-w-8xl container mx-auto px-5 2xl:px-0">
          <h2 className="text-dark border-dark/10 mb-8 border-t pt-12 text-2xl font-semibold dark:border-white/15 dark:text-white">
            {t.blog.related}
          </h2>
          <div className="grid grid-cols-1 gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {getRelatedBlogs(locale, post).map((blog) => (
              <BlogCard key={blog.slug} blog={blog} locale={locale} />
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
