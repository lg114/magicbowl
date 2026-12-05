import { NextRequest, NextResponse } from "next/server";
import { getPostBySlug } from "../../../lib/posts";

// 向后兼容旧 /api/og?slug=... / ?title=... 链接，直接永久重定向到构建期静态 OG PNG
export function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const slug = searchParams.get("slug");
  const title = searchParams.get("title");

  let target = "/og/site.png";
  if (slug) {
    const post = getPostBySlug(slug);
    if (post) target = `/og/${post.slug}.png`;
  } else if (title === "文章") {
    target = "/og/posts.png";
  } else if (title === "项目") {
    target = "/og/projects.png";
  }

  return NextResponse.redirect(new URL(target, req.url), 308);
}
