import fs from "fs";
import { join } from "path";

import matter from "gray-matter";

import type { Locale } from "@/i18n/config";
import type { Blog } from "@/types/blog";

export type Post = {
  slug: string;
  content: string;
  title: string;
  excerpt: string;
  date: Date;
  coverImage: string;
  author: string;
  authorImage: string;
  detail: string;
  tag: string;
};

const directory = (locale: Locale) =>
  join(process.cwd(), "markdown/blogs", locale);

export function getPostSlugs(locale: Locale): string[] {
  return fs
    .readdirSync(directory(locale))
    .map((file) => file.replace(/\.mdx$/, ""));
}

// A slug comes from the URL, so only a listed file is read.
export function getPost(locale: Locale, slug: string): Post | null {
  if (!getPostSlugs(locale).includes(slug)) return null;

  const source = fs.readFileSync(
    join(directory(locale), `${slug}.mdx`),
    "utf8",
  );
  const { data, content } = matter(source);
  const field = (name: string) => String(data[name] ?? "");
  return {
    slug,
    content,
    title: field("title"),
    excerpt: field("excerpt"),
    date: data.date instanceof Date ? data.date : new Date(field("date")),
    coverImage: field("coverImage"),
    author: field("author"),
    authorImage: field("authorImage"),
    detail: field("detail"),
    tag: field("tag"),
  };
}

export function getBlogs(locale: Locale): Blog[] {
  return getPostSlugs(locale)
    .map((slug) => getPost(locale, slug))
    .filter((post) => post !== null)
    .toSorted((firstPost, secondPost) =>
      firstPost.date > secondPost.date ? -1 : 1,
    )
    .map((post) => ({
      title: post.title,
      date: post.date.toISOString(),
      excerpt: post.excerpt,
      coverImage: post.coverImage,
      slug: post.slug,
      detail: post.detail,
      tag: post.tag,
    }));
}
