import type { MetadataRoute } from "next";
import { siteConfig } from "../lib/site";
import { getAllPosts } from "../lib/posts";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteConfig.url.replace(/\/$/, "");
  const staticHrefs = [...new Set(["/", ...siteConfig.nav.map((item) => item.href)])];

  const staticRoutes: MetadataRoute.Sitemap = staticHrefs.map((href) => ({
    url: `${base}${href}`,
    changeFrequency: "weekly",
    priority: href === "/" ? 1 : 0.8,
  }));

  const postRoutes: MetadataRoute.Sitemap = getAllPosts().map((post) => ({
    url: `${base}/posts/${post.slug}`,
    ...(post.date ? { lastModified: post.date } : {}),
    changeFrequency: "monthly",
    priority: 0.6,
  }));

  return [...staticRoutes, ...postRoutes];
}
