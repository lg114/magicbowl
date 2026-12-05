"use client";

import { useEffect, useRef, useState } from "react";
import type { PostHeading } from "../types/post";
import { LocaleText } from "./LocaleText";

export default function TableOfContents({ headings }: { headings: PostHeading[] }) {
  const [activeId, setActiveId] = useState<string | null>(headings[0]?.id ?? null);
  const mobileDetailsRef = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    const elements = headings.map((h) => document.getElementById(h.id)).filter((el): el is HTMLElement => el !== null);
    if (!elements.length) return;
    const visibleIds = new Set<string>();
    const sync = () => {
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) {
        setActiveId(elements[elements.length - 1].id);
        return;
      }
      const first = visibleIds.size ? headings.find((h) => visibleIds.has(h.id)) : undefined;
      if (first) { setActiveId(first.id); return; }
      const probeY = window.innerHeight * 0.35;
      let cur = headings[0]?.id ?? null;
      for (const el of elements) { if (el.getBoundingClientRect().top <= probeY) cur = el.id; else break; }
      setActiveId(cur);
    };
    const observer = new IntersectionObserver((entries) => {
      for (const e of entries) { if (e.isIntersecting) visibleIds.add(e.target.id); else visibleIds.delete(e.target.id); }
      sync();
    }, { rootMargin: "-80px 0px -65% 0px", threshold: 0 });
    for (const el of elements) observer.observe(el);
    return () => observer.disconnect();
  }, [headings]);

  if (!headings.length) return null;
  const renderList = (onSelect?: () => void) => (
    <ul className="toc__list">
      {headings.map((h) => (
        <li key={h.id} className={`toc__item toc__item--level-${h.level}`}>
          <a className={`toc__link${h.id === activeId ? " is-active" : ""}`} href={`#${h.id}`} aria-current={h.id === activeId ? "location" : undefined} onClick={onSelect}>
            {h.text}
          </a>
        </li>
      ))}
    </ul>
  );

  return (
    <>
      <span id="toc-label" className="sr-only"><LocaleText zh="文章目录" en="Table of contents" /></span>
      <nav className="toc" aria-labelledby="toc-label">{renderList()}</nav>
      <details ref={mobileDetailsRef} className="toc-mobile">
        <summary className="toc-mobile__summary"><LocaleText zh="目录" en="Contents" /></summary>
        <nav className="toc-mobile__nav" aria-labelledby="toc-label">
          {renderList(() => { if (mobileDetailsRef.current) mobileDetailsRef.current.open = false; })}
        </nav>
      </details>
    </>
  );
}
