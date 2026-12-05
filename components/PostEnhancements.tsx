"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { LocaleText } from "./LocaleText";

const isEn = () => document.documentElement.dataset.locale === "en";

function setCopyLabel(btn: HTMLButtonElement, state: "idle" | "copied" | "fail") {
  if (state === "idle") {
    btn.innerHTML = '<span class="i18n-zh">复制</span><span class="i18n-en">Copy</span>';
    return;
  }
  btn.textContent = state === "copied" ? (isEn() ? "Copied" : "已复制") : isEn() ? "Copy failed" : "复制失败";
}

export default function PostEnhancements() {
  const progressRef = useRef<HTMLDivElement>(null);
  const sentinelRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [showTop, setShowTop] = useState(false);
  const [image, setImage] = useState<{ src: string; alt: string } | null>(null);

  const closeLightbox = useCallback(async () => {
    const dialog = dialogRef.current;
    if (!dialog?.open) return;
    if (!window.CSS?.supports?.("overlay", "auto")) {
      dialog.setAttribute("data-closing", "");
      const anims = dialog.getAnimations({ subtree: true });
      if (anims.length) {
        await Promise.race([Promise.allSettled(anims.map((a) => a.finished)), new Promise((r) => window.setTimeout(r, 320))]);
      }
      if (!dialog.hasAttribute("data-closing")) return;
      dialog.removeAttribute("data-closing");
    }
    dialog.close();
  }, []);

  useEffect(() => {
    const cleanups: (() => void)[] = [];
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const bar = progressRef.current;
    if (bar && !reduced && !window.CSS?.supports?.("animation-timeline", "scroll()")) {
      let raf = 0;
      const update = () => {
        raf = 0;
        const max = document.documentElement.scrollHeight - window.innerHeight;
        bar.style.transform = `scaleX(${max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0})`;
      };
      const schedule = () => { if (!raf) raf = window.requestAnimationFrame(update); };
      update();
      window.addEventListener("scroll", schedule, { passive: true });
      window.addEventListener("resize", schedule, { passive: true });
      cleanups.push(() => { if (raf) window.cancelAnimationFrame(raf); window.removeEventListener("scroll", schedule); window.removeEventListener("resize", schedule); });
    }

    const sentinel = sentinelRef.current;
    if (sentinel) {
      const io = new IntersectionObserver(([entry]) => setShowTop(!entry.isIntersecting), { threshold: 0 });
      io.observe(sentinel);
      cleanups.push(() => io.disconnect());
    }

    const body = document.querySelector<HTMLElement>(".post__body");
    const dialog = dialogRef.current;
    if (body) {
      const timers = new Set<number>();
      const elemTimers = new WeakMap<HTMLElement, number>();
      const after = (el: HTMLElement, fn: () => void, ms: number) => {
        const prev = elemTimers.get(el);
        if (prev !== undefined) { window.clearTimeout(prev); timers.delete(prev); }
        const id = window.setTimeout(() => { timers.delete(id); fn(); }, ms);
        elemTimers.set(el, id);
        timers.add(id);
      };

      const openImg = (img: HTMLImageElement) => {
        const src = img.currentSrc || img.src;
        if (!src || !dialog) return;
        setImage({ src, alt: img.alt || "" });
        dialog.removeAttribute("data-closing");
        if (!dialog.open) dialog.showModal();
      };

      for (const img of body.querySelectorAll<HTMLImageElement>("img")) {
        img.tabIndex = 0;
        img.setAttribute("role", "button");
        img.setAttribute("aria-label", isEn() ? (img.alt ? `Enlarge image: ${img.alt}` : "Enlarge image") : img.alt ? `放大查看图片：${img.alt}` : "放大查看图片");
      }

      const onClick = async (e: MouseEvent) => {
        const t = e.target as HTMLElement | null;
        const anchor = t?.closest<HTMLAnchorElement>("a.post__heading-anchor");
        if (anchor) {
          const href = anchor.getAttribute("href");
          if (href?.startsWith("#")) {
            try {
              await navigator.clipboard.writeText(`${window.location.origin}${window.location.pathname}${href}`);
              anchor.textContent = "✓";
              anchor.classList.add("is-copied");
              after(anchor, () => { anchor.textContent = "#"; anchor.classList.remove("is-copied"); }, 1200);
            } catch {}
          }
          return;
        }
        const btn = t?.closest<HTMLButtonElement>("button.codeblock__copy");
        if (btn) {
          const wrapper = btn.closest<HTMLElement>(".codeblock");
          const pre = wrapper?.querySelector<HTMLElement>("pre");
          const status = wrapper?.querySelector<HTMLElement>('[role="status"]');
          if (!pre) return;
          let ok = true;
          try { await navigator.clipboard.writeText(pre.textContent ?? ""); } catch { ok = false; }
          setCopyLabel(btn, ok ? "copied" : "fail");
          if (status) status.textContent = btn.textContent ?? "";
          after(btn, () => { setCopyLabel(btn, "idle"); if (status) status.textContent = ""; }, 1500);
          return;
        }
        const img = t?.closest<HTMLImageElement>("img");
        if (img && body.contains(img)) openImg(img);
      };

      const onKey = (e: KeyboardEvent) => {
        if ((e.key === "Enter" || e.key === " ") && e.target instanceof HTMLImageElement && body.contains(e.target)) {
          e.preventDefault();
          openImg(e.target);
        }
      };

      body.addEventListener("click", onClick);
      body.addEventListener("keydown", onKey);
      cleanups.push(() => { body.removeEventListener("click", onClick); body.removeEventListener("keydown", onKey); timers.forEach((id) => window.clearTimeout(id)); });
    }

    if (dialog) {
      const onCancel = (e: Event) => { if (!window.CSS?.supports?.("overlay", "auto")) { e.preventDefault(); void closeLightbox(); } };
      const onBackdrop = (e: MouseEvent) => {
        if (("closedBy" in HTMLDialogElement.prototype && window.CSS?.supports?.("overlay", "auto")) || e.target !== dialog) return;
        const r = dialog.getBoundingClientRect();
        if (e.clientY < r.top || e.clientY > r.bottom || e.clientX < r.left || e.clientX > r.right) void closeLightbox();
      };
      dialog.addEventListener("cancel", onCancel);
      dialog.addEventListener("click", onBackdrop);
      cleanups.push(() => { dialog.removeEventListener("cancel", onCancel); dialog.removeEventListener("click", onBackdrop); });
    }

    return () => cleanups.forEach((fn) => fn());
  }, [closeLightbox]);

  return (
    <>
      <div ref={progressRef} className="reading-progress" aria-hidden="true" />
      <div ref={sentinelRef} className="top-sentinel" aria-hidden="true" />
      <button
        type="button"
        className="back-to-top"
        data-visible={showTop}
        tabIndex={showTop ? 0 : -1}
        aria-hidden={!showTop}
        onClick={() => window.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" })}
      >
        <span className="sr-only"><LocaleText zh="回到顶部" en="Back to top" /></span>
        <svg viewBox="0 0 16 16" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M8 12.5V3.5M4 7.5L8 3.5L12 7.5" /></svg>
      </button>
      <dialog ref={dialogRef} className="lightbox" aria-labelledby="lightbox-label" {...({ closedby: "any" } as Record<string, string>)}>
        <span id="lightbox-label" className="sr-only"><LocaleText zh="图片预览" en="Image preview" /></span>
        <button type="button" className="lightbox__close" onClick={() => void closeLightbox()}>
          <span className="sr-only"><LocaleText zh="关闭预览" en="Close preview" /></span>
          <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true"><path d="M3.5 3.5L12.5 12.5M12.5 3.5L3.5 12.5" /></svg>
        </button>
        {image && (
          <figure className="lightbox__figure">
            <img className="lightbox__img" src={image.src} alt={image.alt} />
            {image.alt && <figcaption className="lightbox__caption">{image.alt}</figcaption>}
          </figure>
        )}
      </dialog>
    </>
  );
}
