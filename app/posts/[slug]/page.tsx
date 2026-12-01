import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getAllPosts, getPostBySlug, getPostSlugs } from "../../../lib/posts";
import { siteConfig } from "../../../lib/site";
import { formatFullDate } from "../../../types/post";
import TableOfContents from "../../../components/TableOfContents";
import ReadingProgress from "../../../components/ReadingProgress";
import CodeBlockTools from "../../../components/CodeBlockTools";
import ImageLightbox from "../../../components/ImageLightbox";
import BackToTop from "../../../components/BackToTop";
import { LocaleText } from "../../../components/LocaleProvider";

export const dynamicParams = false;

export function generateStaticParams() {
  return getPostSlugs().map((slug) => ({ slug: slug.replace(/\.md$/, "") }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = getPostBySlug(slug);
  if (!post) return {};
  const postUrl = `${siteConfig.url}/posts/${slug}`;
  const ogImage = `/api/og?slug=${encodeURIComponent(slug)}`;
  return {
    title: post.title,
    description: post.excerpt,
    authors: [{ name: siteConfig.author, url: siteConfig.social.github }],
    alternates: { canonical: postUrl },
    openGraph: {
      type: "article",
      url: postUrl,
      title: post.title,
      description: post.excerpt,
      publishedTime: post.date,
      authors: [siteConfig.author],
      tags: post.tags,
      section: post.category,
      images: [{ url: ogImage, width: 1200, height: 630, alt: post.title }],
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: post.excerpt,
      images: [ogImage],
    },
  };
}

export default async function PostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = getPostBySlug(slug);
  if (!post) notFound();
  const postUrl = `${siteConfig.url}/posts/${slug}`;
  const ogImage = `/api/og?slug=${encodeURIComponent(slug)}`;
  const allPosts = getAllPosts();
  const idx = allPosts.findIndex((p) => p.slug === slug);
  // 列表按时间倒序：idx + 1 是更早的上一篇，idx - 1 是更新的下一篇
  const prevPost = idx >= 0 ? allPosts[idx + 1] ?? null : null;
  const nextPost = idx > 0 ? allPosts[idx - 1] ?? null : null;

  return (
    <>
      <ReadingProgress />
      <CodeBlockTools />
      <ImageLightbox />
      <BackToTop />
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
                url: postUrl,
                image: `${siteConfig.url}${ogImage}`,
              }).replace(/</g, "\\u003c"),
            }}
          />
          <header className="post__header">
            <h1 className="post__title" lang="zh-CN">{post.title}</h1>
            <p className="post__meta">
              <time dateTime={post.date}>{formatFullDate(post.date)}</time>
              <span className="post__meta-sep" aria-hidden="true">
                ·
              </span>
              <span>
                {post.readingTime} <LocaleText zh="分钟" en="min" />
              </span>
            </p>
          </header>

          <TableOfContents headings={post.headings} />

          <div
            className="post__body"
            lang="zh-CN"
            dangerouslySetInnerHTML={{ __html: post.html }}
          />

          {(prevPost || nextPost) && (
            <nav className="post__nav" aria-label="相邻文章">
              {prevPost && (
                <Link href={`/posts/${prevPost.slug}`} className="post__nav-item">
                  <span className="post__nav-label">
                    <LocaleText zh="← 上一篇" en="← Previous" />
                  </span>
                  <span className="post__nav-title" lang="zh-CN">{prevPost.title}</span>
                </Link>
              )}
              {nextPost && (
                <Link
                  href={`/posts/${nextPost.slug}`}
                  className="post__nav-item post__nav-item--next"
                >
                  <span className="post__nav-label">
                    <LocaleText zh="下一篇 →" en="Next →" />
                  </span>
                  <span className="post__nav-title" lang="zh-CN">{nextPost.title}</span>
                </Link>
              )}
            </nav>
          )}

          <Link href="/posts" className="post__back">
            <LocaleText zh="← 返回文章列表" en="← Back to blog" />
          </Link>
        </article>
      </main>
    </>
  );
}
