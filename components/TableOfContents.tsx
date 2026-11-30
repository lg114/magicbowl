"use client";

import { useEffect, useRef, useState } from "react";
import { useLocale } from "./LocaleProvider";

interface Heading {
  id: string;
  text: string;
  level: number;
}

export default function TableOfContents({ headings }: { headings: Heading[] }) {
  const { locale } = useLocale();
  const [activeId, setActiveId] = useState<string | null>(headings[0]?.id ?? null);
  const mobileDetailsRef = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    if (headings.length === 0) return;

    const elements = headings
      .map((h) => document.getElementById(h.id))
      .filter((el): el is HTMLElement => el !== null);
    if (elements.length === 0) return;

    // 使用 IntersectionObserver 跟踪进入视口上半区的章节标题，
    // 替代高频 scroll + getBoundingClientRect() 轮询。
    const visibleIds = new Set<string>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            visibleIds.add(entry.target.id);
          } else {
            visibleIds.delete(entry.target.id);
          }
        }

        if (visibleIds.size > 0) {
          const firstVisible = headings.find((h) => visibleIds.has(h.id));
          if (firstVisible) {
            setActiveId(firstVisible.id);
            return;
          }
        }

        // 若当前视口触发带内没有标题（正在长段落中间阅读），取触发带上方最近的一个标题
        const probeY = window.innerHeight * 0.35;
        let current = headings[0]?.id ?? null;
        for (const el of elements) {
          if (el.getBoundingClientRect().top <= probeY) {
            current = el.id;
          } else {
            break;
          }
        }
        setActiveId(current);
      },
      {
        rootMargin: "-80px 0px -65% 0px",
        threshold: 0,
      },
    );

    for (const el of elements) {
      observer.observe(el);
    }

    return () => observer.disconnect();
  }, [headings]);

  if (headings.length === 0) return null;

  const list = (onSelect?: () => void) => (
    <ul className="toc__list">
      {headings.map((h) => (
        <li
          key={h.id}
          className={`toc__item toc__item--level-${h.level}`}
        >
          <a
            className={`toc__link${h.id === activeId ? " is-active" : ""}`}
            href={`#${h.id}`}
            aria-current={h.id === activeId ? "location" : undefined}
            onClick={onSelect}
          >
            {h.text}
          </a>
        </li>
      ))}
    </ul>
  );

  return (
    <>
      {/* 宽屏左侧固定目录 */}
      <nav className="toc" aria-label={locale === "en" ? "Table of contents" : "文章目录"}>
        {list()}
      </nav>

      {/* 窄屏（≤1200px）原生 <details> 折叠目录，零依赖且支持原生键盘与无障碍 */}
      <details ref={mobileDetailsRef} className="toc-mobile">
        <summary className="toc-mobile__summary">
          {locale === "en" ? "Contents" : "目录"}
        </summary>
        <nav className="toc-mobile__nav" aria-label={locale === "en" ? "Table of contents" : "文章目录"}>
          {list(() => {
            if (mobileDetailsRef.current) {
              mobileDetailsRef.current.open = false;
            }
          })}
        </nav>
      </details>
    </>
  );
}
