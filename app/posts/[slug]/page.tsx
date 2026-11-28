import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getAllPosts, getPostBySlug, getPostSlugs } from "../../../lib/posts";
import { siteConfig } from "../../../lib/site";
import { formatMonthDay } from "../../../types/post";
import TableOfContents from "../../../components/TableOfContents";
import ReadingProgress from "../../../components/ReadingProgress";
import CodeBlockTools from "../../../components/CodeBlockTools";

// 仅允许构建期已知的 slug：generateStaticParams 已枚举全部合法文章，
// 任何未预渲染的路径直接 404，阻断 URL 注入 ../ 等逃逸 content/posts 的路径穿越。
export const dynamicParams = false;

// 静态生成所有文章详情页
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
    // Open Graph：文章类型，社交平台展示完整预览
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
    // Twitter Card
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: post.excerpt,
      images: [ogImage],
    },
  };
}

// 文章详情页：单栏阅读布局（居中、无面板）。
// 头部 = 大号标题 + 日期/阅读时长；正文由构建时预编译的 HTML 直接渲染。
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
          <header>
            <h1 className="post__title">{post.title}</h1>
            <p className="post__meta">
              <time dateTime={post.date}>{formatMonthDay(post.date)}</time>
              <span className="post__meta-sep" aria-hidden="true">
                ·
              </span>
              <span>{post.readingTime} min</span>
            </p>
          </header>

          <TableOfContents headings={post.headings} />

          <div
            className="post__body"
            dangerouslySetInnerHTML={{ __html: post.html }}
          />

          {(prevPost || nextPost) && (
            <nav className="post__nav" aria-label="文章导航">
              {prevPost && (
                <Link href={`/posts/${prevPost.slug}`} className="post__nav-item">
                  <span className="post__nav-label">← 上一篇</span>
                  <span className="post__nav-title">{prevPost.title}</span>
                </Link>
              )}
              {nextPost && (
                <Link
                  href={`/posts/${nextPost.slug}`}
                  className="post__nav-item post__nav-item--next"
                >
                  <span className="post__nav-label">下一篇 →</span>
                  <span className="post__nav-title">{nextPost.title}</span>
                </Link>
              )}
            </nav>
          )}

          <Link href="/posts" className="post__back">
            ← Back
          </Link>
        </article>
      </main>
    </>
  );
}
