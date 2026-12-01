"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useLocale } from "./LocaleProvider";

interface ActiveImage {
  src: string;
  alt: string;
}

let cachedDisplayTransitionSupport: boolean | undefined;

// 探测浏览器是否真正支持 display 离散过渡（规避 Firefox 仅解析不执行的问题）
function canTransitionDisplay(): boolean {
  if (cachedDisplayTransitionSupport !== undefined) return cachedDisplayTransitionSupport;
  if (!window.CSS?.supports?.("transition-behavior", "allow-discrete") || !document.body) {
    return false;
  }
  const probe = document.createElement("div");
  probe.style.cssText = "transition: display 1s allow-discrete !important; display: block;";
  document.body.appendChild(probe);
  void getComputedStyle(probe).display;
  probe.style.display = "none";
  cachedDisplayTransitionSupport = getComputedStyle(probe).display === "block";
  probe.remove();
  return cachedDisplayTransitionSupport;
}

function supportsTopLayerExit(): boolean {
  return Boolean(window.CSS?.supports?.("overlay", "auto") && canTransitionDisplay());
}

// 文章正文图片原生 <dialog> 轻放大灯箱：
// - 零第三方依赖，原生 showModal() 顶层聚焦与 Esc 关闭
// - 声明式 closedby="any" 点击遮罩关闭，并为 Safari 提供边界判断回退
// - @starting-style + allow-discrete 进出场过渡，并对不支持 overlay 的浏览器走 data-closing 退场
export default function ImageLightbox() {
  const { locale } = useLocale();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [image, setImage] = useState<ActiveImage | null>(null);

  const closeLightbox = useCallback(async () => {
    const dialog = dialogRef.current;
    if (!dialog || !dialog.open) return;

    if (!supportsTopLayerExit()) {
      dialog.setAttribute("data-closing", "");
      const animations = dialog.getAnimations({ subtree: true });
      if (animations.length > 0) {
        await Promise.race([
          Promise.allSettled(animations.map((a) => a.finished)),
          new Promise((r) => window.setTimeout(r, 400)),
        ]);
      }
      if (!dialog.hasAttribute("data-closing")) return;
      dialog.removeAttribute("data-closing");
    }

    dialog.close();
  }, []);

  useEffect(() => {
    const body = document.querySelector<HTMLElement>(".post__body");
    const dialog = dialogRef.current;
    if (!body || !dialog) return;

    const openForImg = (img: HTMLImageElement) => {
      const src = img.currentSrc || img.src;
      if (!src) return;
      setImage({ src, alt: img.alt || "" });
      dialog.removeAttribute("data-closing");
      if (!dialog.open) {
        dialog.showModal();
      }
    };

    // 让正文图片支持键盘与鼠标点击放大
    const imgs = Array.from(body.querySelectorAll<HTMLImageElement>("img"));
    for (const img of imgs) {
      img.tabIndex = 0;
      img.setAttribute("role", "button");
      img.setAttribute(
        "aria-label",
        img.alt
          ? locale === "en"
            ? `Enlarge image: ${img.alt}`
            : `放大查看图片：${img.alt}`
          : locale === "en"
            ? "Enlarge image"
            : "放大查看图片",
      );
    }

    const onBodyClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      const img = target?.closest<HTMLImageElement>("img");
      if (img && body.contains(img)) {
        openForImg(img);
      }
    };

    const onBodyKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Enter" && event.key !== " ") return;
      const target = event.target as HTMLElement | null;
      if (target instanceof HTMLImageElement && body.contains(target)) {
        event.preventDefault();
        openForImg(target);
      }
    };

    // 拦截原生 cancel（Esc / closedby）以便在不支持 overlay 退场的浏览器中播放收起过渡
    const onCancel = (event: Event) => {
      if (!supportsTopLayerExit()) {
        event.preventDefault();
        void closeLightbox();
      }
    };

    // Safari 等暂不支持 closedby="any" 的浏览器回退：点在对话内容外即关闭
    const onDialogClick = (event: MouseEvent) => {
      if ("closedBy" in HTMLDialogElement.prototype && supportsTopLayerExit()) return;
      if (event.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      const inside =
        rect.top <= event.clientY &&
        event.clientY <= rect.top + rect.height &&
        rect.left <= event.clientX &&
        event.clientX <= rect.left + rect.width;
      if (!inside) {
        void closeLightbox();
      }
    };

    body.addEventListener("click", onBodyClick);
    body.addEventListener("keydown", onBodyKeyDown);
    dialog.addEventListener("cancel", onCancel);
    dialog.addEventListener("click", onDialogClick);

    return () => {
      body.removeEventListener("click", onBodyClick);
      body.removeEventListener("keydown", onBodyKeyDown);
      dialog.removeEventListener("cancel", onCancel);
      dialog.removeEventListener("click", onDialogClick);
    };
  }, [closeLightbox, locale]);

  return (
    <dialog
      ref={dialogRef}
      className="lightbox"
      aria-label={locale === "en" ? "Image preview" : "图片预览"}
      {...({ closedby: "any" } as Record<string, string>)}
    >
      <button
        type="button"
        className="lightbox__close"
        onClick={() => void closeLightbox()}
        aria-label={locale === "en" ? "Close preview" : "关闭预览"}
      >
        <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
          <path d="M3.5 3.5L12.5 12.5M12.5 3.5L3.5 12.5" />
        </svg>
      </button>
      {image && (
        <figure className="lightbox__figure">
          <img className="lightbox__img" src={image.src} alt={image.alt} />
          {image.alt && <figcaption className="lightbox__caption">{image.alt}</figcaption>}
        </figure>
      )}
    </dialog>
  );
}
