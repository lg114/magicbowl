"use client";

import Link from "next/link";
import { formatNumericMonthDay, type PostMeta } from "../types/post";
import { useLocale } from "./LocaleProvider";

// 归档页：书目年表式两栏时间线（左栏年份，右栏文章列表）。
// 页头与阅读时长随站内语言切换，文章标题与摘要保持原文中文不动。
interface YearGroup {
  year: number;
  posts: PostMeta[];
}

function buildTimeline(posts: PostMeta[]): YearGroup[] {
  const byYear = new Map<number, PostMeta[]>();
  for (const p of posts) {
    const y = Number(p.date.slice(0, 4));
    const bucket = byYear.get(y);
    if (bucket) bucket.push(p);
    else byYear.set(y, [p]);
  }

  return [...byYear.entries()]
    .sort((a, b) => b[0] - a[0])
    .map(([year, list]) => ({ year, posts: list }));
}

export default function PostsArchive({ posts }: { posts: PostMeta[] }) {
  const { locale } = useLocale();
  const groups = buildTimeline(posts);

  return (
    <>
      <header className="archive-page-header">
        <h1 className="archive-page-header__title">
          {locale === "en" ? "Blog" : "文章"}
        </h1>
        <p className="archive-page-header__desc">
          {locale === "en"
            ? "Essays, reading notes, and everyday thoughts, written in Chinese."
            : "写给自己的随笔、读书笔记与日常思考。"}
        </p>
      </header>

      <div className="timeline">
        {groups.map(({ year, posts: list }) => (
          <section className="ygroup" key={year}>
            <h2 className="ygroup__year">{year}</h2>

            {list.length > 0 && (
              <ul className="ygroup__list" role="list">
                {list.map((post) => (
                  <li className="ygroup__item" key={post.slug}>
                    <Link className="ygroup__link" href={`/posts/${post.slug}`}>
                      <span className="ygroup__head">
                        <span className="ygroup__title" lang="zh-CN">
                          {post.title}
                        </span>
                        <span className="ygroup__meta">
                          <time dateTime={post.date}>{formatNumericMonthDay(post.date)}</time>
                          <span className="ygroup__sep" aria-hidden="true">
                            ·
                          </span>
                          <span>
                            {post.readingTime} {locale === "en" ? "min" : "分钟"}
                          </span>
                        </span>
                      </span>
                      {post.excerpt && (
                        <span className="ygroup__excerpt" lang="zh-CN">
                          {post.excerpt}
                        </span>
                      )}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>
        ))}
      </div>
    </>
  );
}
