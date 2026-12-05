"use client";

import { useCallback, useEffect, useRef, type ReactNode } from "react";

export default function TimelineGlide({ children }: { children: ReactNode }) {
  const timelineRef = useRef<HTMLDivElement>(null);
  const glideRef = useRef<HTMLDivElement>(null);
  const activeElRef = useRef<HTMLElement | null>(null);

  const moveGlideTo = useCallback((el: HTMLElement) => {
    const timeline = timelineRef.current, glide = glideRef.current;
    if (!timeline || !glide) return;
    activeElRef.current = el;
    const top = el.getBoundingClientRect().top - timeline.getBoundingClientRect().top;
    const h = el.getBoundingClientRect().height;
    if (glide.dataset.visible !== "true") {
      glide.dataset.ready = "false";
      glide.style.transform = `translate3d(0, ${top}px, 0)`;
      glide.style.height = `${h}px`;
      void glide.offsetHeight;
      glide.dataset.ready = "true";
      glide.dataset.visible = "true";
      return;
    }
    glide.style.transform = `translate3d(0, ${top}px, 0)`;
    glide.style.height = `${h}px`;
  }, []);

  const hideGlide = useCallback(() => {
    activeElRef.current = null;
    if (glideRef.current) glideRef.current.dataset.visible = "false";
  }, []);

  useEffect(() => {
    const onResize = () => { if (activeElRef.current && glideRef.current?.dataset.visible === "true") moveGlideTo(activeElRef.current); };
    window.addEventListener("resize", onResize, { passive: true });
    return () => window.removeEventListener("resize", onResize);
  }, [moveGlideTo]);

  return (
    <div
      className="timeline"
      ref={timelineRef}
      onPointerOver={(e) => { const link = (e.target as HTMLElement | null)?.closest<HTMLElement>("a.ygroup__link"); if (link) moveGlideTo(link); }}
      onFocus={(e) => { const link = (e.target as HTMLElement | null)?.closest<HTMLElement>("a.ygroup__link"); if (link) moveGlideTo(link); }}
      onPointerLeave={hideGlide}
      onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) hideGlide(); }}
    >
      <div ref={glideRef} className="timeline__glide" data-visible="false" data-ready="false" aria-hidden="true" />
      {children}
    </div>
  );
}
