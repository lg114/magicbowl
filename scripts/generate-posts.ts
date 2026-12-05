import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { Marked, type Token } from "marked";
import { createHighlighter } from "shiki";
import sharp from "sharp";
import type { Post, PostHeading } from "../types/post";

const POSTS_DIR = path.join(process.cwd(), "content", "posts");
const OUT_FILE = path.join(process.cwd(), "lib", "posts-data.json");
const HIGHLIGHT_LANGS = [
  "typescript", "javascript", "tsx", "jsx", "json", "jsonc", "bash", "shell", "shellscript",
  "python", "go", "rust", "sql", "css", "html", "xml", "yaml", "toml", "markdown", "diff",
  "dockerfile", "plaintext", "text", "c", "cpp", "java", "kotlin", "swift", "lua",
];
const UNSAFE_URI = /^(?:javascript|vbscript|data):/i;
const imageMetaCache = new Map<string, { width: number; height: number } | null>();

const escAttr = (s: string) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const unescText = (s: string) => s.replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
const isLocalRaster = (src: string) => src.startsWith("/") && !src.startsWith("//") && !src.startsWith("/_next/image") && !src.split(/[?#]/)[0].toLowerCase().endsWith(".svg");

function toISODate(d: unknown): string {
  if (!d) return "";
  if (typeof d === "string" && /^\d{4}-\d{2}-\d{2}$/.test(d.trim())) return d.trim();
  const parsed = d instanceof Date ? d : new Date(String(d));
  if (Number.isNaN(parsed.getTime())) return typeof d === "string" ? d : "";
  return `${parsed.getUTCFullYear()}-${String(parsed.getUTCMonth() + 1).padStart(2, "0")}-${String(parsed.getUTCDate()).padStart(2, "0")}`;
}

function estimateReadingTime(md: string): number {
  const clean = md.replace(/```[\s\S]*?```/g, " ").replace(/`[^`]*`/g, " ").replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1").replace(/[#>*_~|]/g, " ");
  const cjk = (clean.match(/[\u3400-\u9fff]/g) ?? []).length;
  const latin = (clean.replace(/[\u3400-\u9fff]/g, " ").match(/[A-Za-z0-9'’]+/g) ?? []).length;
  return Math.max(1, Math.round(cjk / 400 + latin / 220));
}

function uniqueId(text: string, seen: Map<string, number>): string {
  const base = text.toLowerCase().replace(/[^\w\s\u4e00-\u9fff-]/g, "").trim().replace(/\s+/g, "-").replace(/-+/g, "-").replace(/^-|-$/g, "") || "section";
  const count = (seen.get(base) ?? 0) + 1;
  seen.set(base, count);
  return count === 1 ? base : `${base}-${count}`;
}

async function probeImage(src: string) {
  const clean = src.split(/[?#]/)[0];
  if (imageMetaCache.has(clean)) return imageMetaCache.get(clean) ?? null;
  let size: { width: number; height: number } | null = null;
  try {
    const m = await sharp(path.join(process.cwd(), "public", clean)).metadata();
    if (m.width && m.height) size = { width: m.width, height: m.height };
  } catch (err) {
    console.warn(`Image size probe failed for ${src}:`, err);
  }
  imageMetaCache.set(clean, size);
  return size;
}

type Highlighter = Awaited<ReturnType<typeof createHighlighter>>;

async function compilePost(md: string, highlighter: Highlighter | null): Promise<{ html: string; headings: PostHeading[] }> {
  const headings: PostHeading[] = [];
  const seenIds = new Map<string, number>();
  const parser = new Marked({ gfm: true, breaks: false, async: true });

  parser.use({
    async walkTokens(token: Token) {
      if (token.type === "image" && typeof token.href === "string" && isLocalRaster(token.href)) await probeImage(token.href);
    },
    renderer: {
      heading({ tokens, depth }) {
        const inner = this.parser.parseInline(tokens);
        if (depth !== 2 && depth !== 3) return `<h${depth}>${inner}</h${depth}>\n`;
        const plain = unescText(inner.replace(/<[^>]+>/g, "").trim());
        const id = uniqueId(plain, seenIds);
        if (plain) headings.push({ id, text: plain, level: depth });
        return `<h${depth} id="${id}"><a class="post__heading-anchor" href="#${id}" aria-label="复制本节链接">#</a>${inner}</h${depth}>\n`;
      },
      blockquote({ tokens }) {
        return `<blockquote class="post__quote">\n${this.parser.parse(tokens)}</blockquote>\n`;
      },
      link({ href, title, tokens }) {
        const inner = this.parser.parseInline(tokens);
        if (!href || UNSAFE_URI.test(href.trim())) return inner;
        const ext = /^https?:\/\//i.test(href) ? ' target="_blank" rel="noopener noreferrer"' : "";
        return `<a href="${escAttr(href)}"${title ? ` title="${escAttr(title)}"` : ""}${ext}>${inner}</a>`;
      },
      image({ href, title, text }) {
        if (!href || UNSAFE_URI.test(href.trim())) return escAttr(text);
        const tail = `alt="${escAttr(text)}"${title ? ` title="${escAttr(title)}"` : ""}`;
        if (!isLocalRaster(href)) return `<img loading="lazy" decoding="async" src="${escAttr(href)}" ${tail}>`;
        const enc = encodeURIComponent(href);
        const size = imageMetaCache.get(href.split(/[?#]/)[0]);
        const dim = size ? ` width="${size.width}" height="${size.height}"` : "";
        return `<img${dim} loading="lazy" decoding="async" src="/_next/image?url=${enc}&w=1280&q=75" srcset="/_next/image?url=${enc}&w=640&q=75 640w, /_next/image?url=${enc}&w=1280&q=75 1280w" sizes="(max-width: 768px) 100vw, 720px" ${tail}>`;
      },
      code({ text, lang }) {
        const cleanLang = (lang ?? "plaintext").trim().toLowerCase() || "plaintext";
        let pre = `<pre class="post__codeblock" data-language="${escAttr(cleanLang)}"><code>${escAttr(text)}</code></pre>`;
        if (highlighter) {
          try {
            pre = highlighter
              .codeToHtml(text, { lang: cleanLang, theme: "github-dark" })
              .replace('<pre class="shiki github-dark"', `<pre class="shiki github-dark post__codeblock" data-language="${escAttr(cleanLang)}"`)
              .replace(/style="background-color:[^;"]+;?/, 'style="');
          } catch {}
        }
        const tag = cleanLang !== "plaintext" ? `<span class="codeblock__lang">${escAttr(cleanLang)}</span>` : "";
        return `<div class="codeblock">${pre}<div class="codeblock__bar">${tag}<button type="button" class="codeblock__copy"><span class="i18n-zh">复制</span><span class="i18n-en">Copy</span></button><span class="sr-only" role="status"></span></div></div>\n`;
      },
      html({ text }) {
        return text.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "").replace(/\son\w+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "").replace(/javascript\s*:/gi, "");
      },
    },
  });

  return { html: await parser.parse(md), headings };
}

async function main() {
  let highlighter: Highlighter | null = null;
  try { highlighter = await createHighlighter({ themes: ["github-dark"], langs: HIGHLIGHT_LANGS }); } catch (err) {
    console.warn("Shiki highlighter failed to load:", err);
  }
  const posts: Post[] = [];
  for (const file of fs.readdirSync(POSTS_DIR).filter((f) => f.endsWith(".md"))) {
    const slug = file.replace(/\.md$/, "");
    const { data, content } = matter(fs.readFileSync(path.join(POSTS_DIR, file), "utf8"));
    const { html, headings } = await compilePost(content, highlighter);
    posts.push({
      slug,
      title: typeof data.title === "string" && data.title.trim() ? data.title.trim() : slug,
      date: toISODate(data.date),
      category: typeof data.category === "string" && data.category.trim() ? data.category.trim() : "未分类",
      tags: Array.isArray(data.tags) ? data.tags.map(String) : [],
      excerpt: typeof data.excerpt === "string" ? data.excerpt.trim() : "",
      readingTime: estimateReadingTime(content),
      html,
      headings,
    });
  }
  posts.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : a.slug.localeCompare(b.slug)));
  fs.writeFileSync(OUT_FILE, JSON.stringify(posts, null, 2));
  console.log(`✅ Generated ${posts.length} posts → ${OUT_FILE}`);
  highlighter?.dispose();
}

main().catch((err) => { console.error(err); process.exit(1); });
