"use client";

import { useEffect, useRef } from "react";

// 顶部阅读进度条：
// 支持 CSS Scroll-Driven Animations 的浏览器完全由纯 CSS animation-timeline: scroll() + scaleX 驱动（见 post.css），
// 仅在不支持该特性的浏览器中降级为 passive scroll 监听 + transform: scaleX()（零重排）。
export default function ReadingProgress() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const bar = ref.current;
    if (!bar) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion) return;

    if (window.CSS?.supports?.("animation-timeline", "scroll()")) {
      return;
    }

    let ticking = false;
    const update = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (max <= 0) {
        bar.style.transform = "scaleX(0)";
      } else {
        const progress = Math.min(1, Math.max(0, window.scrollY / max));
        bar.style.transform = `scaleX(${progress})`;
      }
    };
    const handler = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        update();
        ticking = false;
      });
    };

    update();
    window.addEventListener("scroll", handler, { passive: true });
    window.addEventListener("resize", handler);
    return () => {
      window.removeEventListener("scroll", handler);
      window.removeEventListener("resize", handler);
    };
  }, []);

  return <div ref={ref} className="reading-progress" aria-hidden="true" />;
}
