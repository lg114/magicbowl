import { getAllPostsFull } from "../../lib/posts";
import { siteConfig } from "../../lib/site";

export const dynamic = "force-static";

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function toRfc822(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  if (!y || m < 1 || m > 12 || d < 1 || d > 31) return "";
  const dt = new Date(Date.UTC(y, m - 1, d));
  if (Number.isNaN(dt.getTime())) return "";
  return `${DAYS[dt.getUTCDay()]}, ${String(d).padStart(2, "0")} ${MONTHS[m - 1]} ${y} 00:00:00 +0000`;
}

function esc(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

// 净化 RSS 正文：移除交互按钮/锚点，还原 Next Image 为绝对路径，转义 CDATA 结束符
function toFeedHtml(html: string, baseUrl: string): string {
  return html
    .replace(/<div class="codeblock__bar">[\s\S]*?<\/div>/g, "")
    .replace(/<a class="post__heading-anchor"[^>]*>#<\/a>/g, "")
    .replace(/\s(?:srcset|sizes)="[^"]*"/g, "")
    .replace(/src="\/_next\/image\?url=([^"&]+)[^"]*"/g, (_, enc: string) => {
      try {
        const decoded = decodeURIComponent(enc);
        return `src="${decoded.startsWith("/") ? `${baseUrl}${decoded}` : decoded}"`;
      } catch {
        return `src="${baseUrl}"`;
      }
    })
    .replace(/(href|src)="\/(?!\/)([^"]*)"/g, `$1="${baseUrl}/$2"`)
    .replace(/\]\]>/g, "]]]]><![CDATA[>");
}

export async function GET() {
  const baseUrl = siteConfig.url.replace(/\/$/, "");
  const posts = getAllPostsFull();
  const items = posts
    .map(
      (p) => `    <item>
      <title>${esc(p.title)}</title>
      <link>${baseUrl}/posts/${p.slug}</link>
      <guid isPermaLink="true">${baseUrl}/posts/${p.slug}</guid>
      <pubDate>${toRfc822(p.date)}</pubDate>
      <description>${esc(p.excerpt)}</description>
      <content:encoded><![CDATA[${toFeedHtml(p.html, baseUrl)}]]></content:encoded>
      <category>${esc(p.category)}</category>
    </item>`,
    )
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:content="http://purl.org/rss/1.0/modules/content/">
  <channel>
    <title>${esc(siteConfig.name)}</title>
    <description>${esc(siteConfig.description)}</description>
    <link>${baseUrl}</link>
    <atom:link href="${baseUrl}/feed.xml" rel="self" type="application/rss+xml"/>
    <language>${siteConfig.locale}</language>
    <lastBuildDate>${posts.length ? toRfc822(posts[0].date) || new Date().toUTCString() : new Date().toUTCString()}</lastBuildDate>
${items}
  </channel>
</rss>`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
