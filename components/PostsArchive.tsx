"use client";

import { useCallback, useRef } from "react";
import Link from "next/link";
import { formatNumericMonthDay, type PostMeta } from "../types/post";
import { useLocale } from "./LocaleProvider";

// 归档页：大号描边年份水印 + 跨年份丝滑磁吸滑行高亮条。
// 指针或键盘焦点在文章间移动时，柔和的暗面底条带弹簧阻尼滑向当前条目，零 React 重渲染。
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
  const timelineRef = useRef<HTMLDivElement>(null);
  const glideRef = useRef<HTMLDivElement>(null);

  const moveGlideTo = useCallback((el: HTMLElement) => {
    const timeline = timelineRef.current;
    const glide = glideRef.current;
    if (!timeline || !glide) return;

    const tlRect = timeline.getBoundingClientRect();
    const elRect = el.getBoundingClientRect();
    const top = elRect.top - tlRect.top;

    // 首次出现直接定位，之后在条目间滑行过渡（避免从顶部 0 飞下来）
    if (glide.dataset.visible !== "true") {
      glide.dataset.ready = "false";
      glide.style.transform = `translate3d(0, ${top}px, 0)`;
      glide.style.height = `${elRect.height}px`;
      void glide.offsetHeight;
      glide.dataset.ready = "true";
      glide.dataset.visible = "true";
      return;
    }

    glide.style.transform = `translate3d(0, ${top}px, 0)`;
    glide.style.height = `${elRect.height}px`;
  }, []);

  const hideGlide = useCallback(() => {
    const glide = glideRef.current;
    if (!glide) return;
    glide.dataset.visible = "false";
  }, []);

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

      <div
        className="timeline"
        ref={timelineRef}
        onPointerLeave={hideGlide}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
            hideGlide();
          }
        }}
      >
        <div
          ref={glideRef}
          className="timeline__glide"
          data-visible="false"
          data-ready="false"
          aria-hidden="true"
        />

        {groups.map(({ year, posts: list }) => (
          <section className="ygroup" key={year}>
            {/* 大号描边年份水印：拉出空间纵深感，偏移调高以避开中文标题主笔画 */}
            <svg
              className="ygroup__watermark"
              viewBox="0 0 340 152"
              aria-hidden="true"
              focusable="false"
            >
              <text x="2" y="118">
                {year}
              </text>
            </svg>

            <h2 className="sr-only">{year}</h2>

            {list.length > 0 && (
              <ul className="ygroup__list" role="list">
                {list.map((post) => (
                  <li className="ygroup__item" key={post.slug}>
                    <Link
                      className="ygroup__link"
                      href={`/posts/${post.slug}`}
                      onPointerEnter={(e) => moveGlideTo(e.currentTarget)}
                      onFocus={(e) => moveGlideTo(e.currentTarget)}
                    >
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
