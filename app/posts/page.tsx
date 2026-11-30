import type { Metadata } from "next";
import { getAllPosts } from "../../lib/posts";
import { siteConfig } from "../../lib/site";
import PostsArchive from "../../components/PostsArchive";

export const metadata: Metadata = {
  title: "文章",
  description: "所有文章归档，按年份书目时间线浏览。",
  alternates: { canonical: `${siteConfig.url}/posts` },
  openGraph: {
    title: "文章 - MagicBowl",
    description: "所有文章归档，按年份书目时间线浏览。",
    type: "website",
    images: [{ url: "/api/og?title=%E6%96%87%E7%AB%A0", width: 1200, height: 630, alt: "文章 - MagicBowl" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "文章 - MagicBowl",
    description: "所有文章归档，按年份书目时间线浏览。",
    images: ["/api/og?title=%E6%96%87%E7%AB%A0"],
  },
};

export default function PostsPage() {
  const posts = getAllPosts();
  return (
    <main className="blog">
      <div className="blog__inner">
        <PostsArchive posts={posts} />
      </div>
    </main>
  );
}
