import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { getAllPosts, getPostBySlug } from "../../../lib/posts";
import { BRAND_PATH, siteConfig } from "../../../lib/site";

export const dynamic = "force-static";
export const dynamicParams = false;

const BG = "#0c0b0a", INK = "#ece7df", TEXT = "#aba49a", META = "#868076", LINE = "#262421";
const FONT_SPECS = [
  { name: "Inter", file: "inter-400.ttf", weight: 400 as const },
  { name: "Inter", file: "inter-700.ttf", weight: 700 as const },
  { name: "Noto Sans SC", file: "noto-sc-400.ttf", weight: 400 as const },
  { name: "Noto Sans SC", file: "noto-sc-700.ttf", weight: 700 as const },
];

type OgFont = { name: string; data: ArrayBuffer; weight: 400 | 700; style: "normal" };
let fontsPromise: Promise<OgFont[]> | null = null;

function loadFonts(): Promise<OgFont[]> {
  if (!fontsPromise) {
    const dir = join(process.cwd(), "assets", "fonts");
    fontsPromise = Promise.all(
      FONT_SPECS.map(async (s) => {
        const buf = await readFile(join(dir, s.file));
        const copy = new Uint8Array(buf.byteLength);
        copy.set(buf);
        return { name: s.name, data: copy.buffer, weight: s.weight, style: "normal" as const };
      }),
    ).catch((err) => {
      fontsPromise = null;
      throw err;
    });
  }
  return fontsPromise;
}

export function generateStaticParams() {
  return [{ key: "site.png" }, { key: "posts.png" }, { key: "projects.png" }, ...getAllPosts().map((p) => ({ key: `${p.slug}.png` }))];
}

const clamp = (v: string, max: number) => (v.trim().length <= max ? v.trim() : `${v.trim().slice(0, max - 1)}…`);

export async function GET(_req: Request, { params }: { params: Promise<{ key: string }> }) {
  const slug = (await params).key.replace(/\.png$/, "");
  let title = siteConfig.title;
  let subtitle = siteConfig.description;
  let date = "";

  if (slug === "posts") {
    title = "文章";
    subtitle = "所有文章归档，按年份书目时间线浏览。";
  } else if (slug === "projects") {
    title = "项目";
    subtitle = "Gc 做过和正在折腾的项目作品集。";
  } else if (slug !== "site") {
    const post = getPostBySlug(slug);
    if (post) {
      title = post.title;
      subtitle = post.excerpt || subtitle;
      date = post.date;
    }
  }

  title = clamp(title, 120);
  subtitle = clamp(subtitle, 180);

  const image = new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", background: BG, display: "flex", flexDirection: "column", justifyContent: "center", padding: "80px 72px", fontFamily: '"Inter", "Noto Sans SC", sans-serif' }}>
        <div style={{ display: "flex", alignItems: "center", gap: "16px", marginBottom: "36px" }}>
          <svg width="28" height="40" viewBox="0 0 250 360">
            <path d={BRAND_PATH} fill="none" stroke={INK} strokeWidth="12" strokeLinecap="butt" strokeLinejoin="round" />
          </svg>
          <span style={{ color: META, fontSize: "22px" }}>{siteConfig.name}</span>
        </div>
        <div style={{ color: INK, fontSize: title.length > 30 ? "52px" : "64px", fontWeight: 700, lineHeight: 1.24, letterSpacing: "-0.5px", marginBottom: "24px", display: "-webkit-box", WebkitLineClamp: 3, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
          {title}
        </div>
        {subtitle && (
          <div style={{ color: TEXT, fontSize: "24px", lineHeight: 1.55, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
            {subtitle}
          </div>
        )}
        <div style={{ position: "absolute", bottom: "56px", left: "72px", right: "72px", paddingTop: "20px", borderTop: `1px solid ${LINE}`, display: "flex", alignItems: "center", justifyContent: "space-between", color: META, fontSize: "19px" }}>
          <span>{siteConfig.url.replace("https://", "")}</span>
          <span>{date}</span>
        </div>
      </div>
    ),
    { width: 1200, height: 630, fonts: await loadFonts() },
  );

  return new Response(await image.arrayBuffer(), {
    headers: { "content-type": "image/png", "cache-control": "public, max-age=31536000, immutable" },
  });
}
