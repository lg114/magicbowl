import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getAllPostsFull, getPostBySlug, getPostSlugs } from "../../../lib/posts";
import { buildPageMetadata, siteConfig } from "../../../lib/site";
import { formatFullDate } from "../../../types/post";
import { LocaleText } from "../../../components/LocaleText";
import PostEnhancements from "../../../components/PostEnhancements";
import TableOfContents from "../../../components/TableOfContents";

export const dynamicParams = false;
export function generateStaticParams() { return getPostSlugs().map((slug) => ({ slug })); }

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const post = getPostBySlug(slug);
  if (!post) return {};
  const base = buildPageMetadata({ title: post.title, description: post.excerpt, path: `/posts/${slug}`, ogImage: `/og/${encodeURIComponent(slug)}.png`, type: "article" });
  return {
    ...base,
    authors: [{ name: siteConfig.author, url: siteConfig.social.github }],
    openGraph: { ...base.openGraph, type: "article", publishedTime: post.date, authors: [siteConfig.author], tags: post.tags, section: post.category },
  };
}

export default async function PostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const allPosts = getAllPostsFull();
  const idx = allPosts.findIndex((p) => p.slug === slug);
  const post = idx >= 0 ? allPosts[idx] : null;
  if (!post) notFound();

  const prevPost = allPosts[idx + 1] ?? null;
  const nextPost = idx > 0 ? allPosts[idx - 1] ?? null : null;

  return (
    <>
      <PostEnhancements />
      <main className="post-wrap">
        <article className="post">
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify({
                "@context": "https://schema.org",
                "@type": "Article",
                headline: post.title,
                datePublished: post.date,
                author: { "@type": "Person", name: siteConfig.author },
                description: post.excerpt,
                url: `${siteConfig.url}/posts/${slug}`,
                image: `${siteConfig.url}/og/${encodeURIComponent(slug)}.png`,
              }).replace(/</g, "\\u003c"),
            }}
          />
          <header className="post__header">
            <h1 className="post__title" lang="zh-CN">{post.title}</h1>
            <p className="post__meta">
              <time dateTime={post.date || undefined}>{formatFullDate(post.date)}</time>
              <span className="post__meta-sep" aria-hidden="true">·</span>
              <span>{post.readingTime} <LocaleText zh="分钟" en="min" /></span>
            </p>
          </header>
          <TableOfContents headings={post.headings} />
          <div className="post__body" lang="zh-CN" dangerouslySetInnerHTML={{ __html: post.html }} />
          {(prevPost || nextPost) && (
            <nav className="post__nav" aria-labelledby="post-nav-label">
              <span id="post-nav-label" className="sr-only"><LocaleText zh="相邻文章" en="Adjacent posts" /></span>
              {prevPost && (
                <Link href={`/posts/${prevPost.slug}`} className="post__nav-item">
                  <span className="post__nav-label"><LocaleText zh="← 上一篇" en="← Previous" /></span>
                  <span className="post__nav-title" lang="zh-CN">{prevPost.title}</span>
                </Link>
              )}
              {nextPost && (
                <Link href={`/posts/${nextPost.slug}`} className="post__nav-item post__nav-item--next">
                  <span className="post__nav-label"><LocaleText zh="下一篇 →" en="Next →" /></span>
                  <span className="post__nav-title" lang="zh-CN">{nextPost.title}</span>
                </Link>
              )}
            </nav>
          )}
          <Link href="/posts" className="post__back"><LocaleText zh="← 返回文章列表" en="← Back to blog" /></Link>
        </article>
      </main>
    </>
  );
}
