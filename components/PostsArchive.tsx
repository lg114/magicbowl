import Link from "next/link";
import { formatNumericMonthDay, type PostMeta } from "../types/post";
import { LocaleText } from "./LocaleText";
import TimelineGlide from "./TimelineGlide";

function buildTimeline(posts: PostMeta[]) {
  const byYear = new Map<string, PostMeta[]>();
  for (const p of posts) {
    const y = /^\d{4}/.test(p.date) ? p.date.slice(0, 4) : "其他";
    const list = byYear.get(y);
    if (list) list.push(p); else byYear.set(y, [p]);
  }
  return [...byYear.entries()].sort((a, b) => b[0].localeCompare(a[0])).map(([year, list]) => ({ year, posts: list }));
}

export default function PostsArchive({ posts }: { posts: PostMeta[] }) {
  const groups = buildTimeline(posts);
  return (
    <>
      <header className="archive-page-header">
        <h1 className="archive-page-header__title"><LocaleText zh="文章" en="Blog" /></h1>
        <p className="archive-page-header__desc">
          <LocaleText zh="写给自己的随笔、读书笔记与日常思考。" en="Essays, reading notes, and everyday thoughts, written in Chinese." />
        </p>
      </header>
      <TimelineGlide>
        {groups.map(({ year, posts: list }) => (
          <section className="ygroup" key={year}>
            <svg className="ygroup__watermark" viewBox="0 0 340 152" aria-hidden="true" focusable="false"><text x="2" y="118">{year}</text></svg>
            <h2 className="sr-only">{year}</h2>
            <ul className="ygroup__list" role="list">
              {list.map((post) => (
                <li className="ygroup__item" key={post.slug}>
                  <Link className="ygroup__link" href={`/posts/${post.slug}`}>
                    <span className="ygroup__head">
                      <span className="ygroup__title" lang="zh-CN">{post.title}</span>
                      <span className="ygroup__meta">
                        <time dateTime={post.date || undefined}>{formatNumericMonthDay(post.date)}</time>
                        <span className="ygroup__sep" aria-hidden="true">·</span>
                        <span>{post.readingTime} <LocaleText zh="分钟" en="min" /></span>
                      </span>
                    </span>
                    {post.excerpt && <span className="ygroup__excerpt" lang="zh-CN">{post.excerpt}</span>}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </TimelineGlide>
    </>
  );
}
