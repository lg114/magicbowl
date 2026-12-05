import postsData from "./posts-data.json";
import type { Post, PostMeta } from "../types/post";

export type { Post, PostHeading, PostMeta } from "../types/post";

export function getPostSlugs(): string[] {
  return postsData.map((p) => p.slug);
}

export function getPostBySlug(slug: string): Post | null {
  const realSlug = slug.replace(/\.md$/, "");
  return (postsData.find((p) => p.slug === realSlug) as Post | undefined) ?? null;
}

export function getAllPosts(): PostMeta[] {
  return postsData.map(({ html: _h, headings: _hd, ...meta }) => meta);
}

export function getAllPostsFull(): Post[] {
  return postsData as Post[];
}
