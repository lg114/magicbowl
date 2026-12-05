import { getAllPosts } from "../../lib/posts";
import { buildPageMetadata } from "../../lib/site";
import PostsArchive from "../../components/PostsArchive";

export const metadata = buildPageMetadata({
  title: "文章",
  description: "所有文章归档，按年份书目时间线浏览。",
  path: "/posts",
  ogImage: "/og/posts.png",
});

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
