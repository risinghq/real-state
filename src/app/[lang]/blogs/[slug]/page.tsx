import { ArrowLeft, Clock } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import { getPost, getPostSlugs } from "@/components/utils/markdown";
import markdownToHtml from "@/components/utils/markdownToHtml";
import { isLocale, localePath } from "@/i18n/config";
import { formatDate } from "@/i18n/format";
import { getI18n } from "@/i18n/server";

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
    title: post.title,
    description: post.excerpt,
    authors: [{ name: post.author }],
  };
}

export default async function PostPage({ params }: PostProps) {
  const { locale, t } = await getI18n();
  const post = getPost(locale, (await params).slug);
  if (!post) notFound();

  const content = await markdownToHtml(post.content);

  return (
    <main>
      <article>
        <section className="pt-44! pb-0!">
          <div className="max-w-8xl container mx-auto px-5 2xl:px-0">
            <Link
              href={localePath(locale, "/blogs")}
              className="bg-primary hover:bg-dark flex w-fit items-center gap-3 rounded-full px-4 py-3 text-white duration-300"
            >
              <ArrowLeft size={20} aria-hidden="true" />
              {t.blog.back}
            </Link>
            <h1 className="text-dark md:text-52 text-40 pt-7 leading-[1.2] font-semibold text-balance dark:text-white">
              {post.title}
            </h1>
            <p className="text-xm text-dark mt-5 dark:text-white">
              {post.detail}
            </p>
            <div className="mt-12 flex flex-wrap items-center justify-between gap-6">
              <div className="flex items-center gap-4">
                <Image
                  src={post.authorImage}
                  alt=""
                  width={48}
                  height={48}
                  className="size-12 rounded-full object-cover"
                />
                <span className="text-xm text-dark dark:text-white">
                  {post.author}
                </span>
              </div>
              <div className="flex items-center gap-7">
                <div className="text-dark flex items-center gap-4 dark:text-white">
                  <Clock size={20} aria-hidden="true" />
                  <time
                    dateTime={post.date.toISOString()}
                    className="text-base font-medium"
                  >
                    {formatDate(locale, post.date.toISOString())}
                  </time>
                </div>
                <p className="bg-dark/5 text-dark rounded-full px-5 py-2.5 text-sm font-semibold dark:bg-white/15 dark:text-white">
                  {post.tag}
                </p>
              </div>
            </div>
            <Image
              src={post.coverImage}
              alt=""
              width={1170}
              height={766}
              sizes="(max-width: 1400px) 100vw, 1400px"
              preload
              className="mt-12 h-auto w-full rounded-3xl object-cover"
            />
          </div>
        </section>
        <section className="pt-12!">
          <div className="max-w-8xl container mx-auto flex justify-center px-5">
            <div
              className="blog-details markdown xl:pr-10"
              dangerouslySetInnerHTML={{ __html: content }}
            />
          </div>
        </section>
      </article>
    </main>
  );
}
