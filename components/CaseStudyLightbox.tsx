"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export interface LightboxShot {
  src: string;
  alt: string;
  caption: string;
  width: number;
  height: number;
}

let cachedDisplayTransitionSupport: boolean | undefined;

function canTransitionDisplay(): boolean {
  if (cachedDisplayTransitionSupport !== undefined) return cachedDisplayTransitionSupport;
  if (!window.CSS?.supports?.("transition-behavior", "allow-discrete") || !document.body) {
    return false;
  }
  const probe = document.createElement("div");
  probe.style.cssText = "transition: display 1s allow-discrete !important; display: block;";
  document.body.appendChild(probe);
  getComputedStyle(probe).display;
  probe.style.display = "none";
  cachedDisplayTransitionSupport = getComputedStyle(probe).display === "block";
  probe.remove();
  return cachedDisplayTransitionSupport;
}

function supportsTopLayerExit(): boolean {
  return Boolean(window.CSS?.supports?.("overlay", "auto") && canTransitionDisplay());
}

export default function CaseStudyLightbox({ shots }: { shots: LightboxShot[] }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [active, setActive] = useState<LightboxShot | null>(null);

  const closeDialog = useCallback(async () => {
    const dialog = dialogRef.current;
    if (!dialog || !dialog.open) return;

    if (!supportsTopLayerExit()) {
      dialog.setAttribute("data-closing", "");
      const animations = dialog.getAnimations({ subtree: true });
      if (animations.length > 0) {
        await Promise.race([
          Promise.allSettled(animations.map((a) => a.finished)),
          new Promise((resolve) => window.setTimeout(resolve, 1000)),
        ]);
      }
      if (!dialog.hasAttribute("data-closing")) return;
      dialog.removeAttribute("data-closing");
    }

    dialog.close();
  }, []);

  const openShot = (shot: LightboxShot) => {
    setActive(shot);
    const dialog = dialogRef.current;
    if (!dialog) return;
    dialog.removeAttribute("data-closing");
    if (!dialog.open) {
      dialog.showModal();
    }
  };

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    // 拦截 Esc / 原生 light-dismiss 触发的 cancel，让不支持 overlay/display 过渡的浏览器也能播放退场动画
    const onCancel = (event: Event) => {
      if (!supportsTopLayerExit()) {
        event.preventDefault();
        void closeDialog();
      }
    };

    // Safari 等尚不支持 closedby="any" 的浏览器降级为 backdrop 坐标判断
    const supportsClosedBy = "closedBy" in HTMLDialogElement.prototype;
    const onBackdropClick = (event: MouseEvent) => {
      if (event.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      const inside =
        rect.top <= event.clientY &&
        event.clientY <= rect.top + rect.height &&
        rect.left <= event.clientX &&
        event.clientX <= rect.left + rect.width;
      if (!inside) {
        void closeDialog();
      }
    };

    dialog.addEventListener("cancel", onCancel);
    if (!supportsClosedBy) {
      dialog.addEventListener("click", onBackdropClick);
    }

    return () => {
      dialog.removeEventListener("cancel", onCancel);
      if (!supportsClosedBy) {
        dialog.removeEventListener("click", onBackdropClick);
      }
    };
  }, [closeDialog]);

  return (
    <>
      <div className="case-study__screenshots">
        {shots.map((shot) => (
          <figure className="case-study__screenshot" key={shot.src}>
            <button
              type="button"
              className="case-study__shot-trigger"
              onClick={() => openShot(shot)}
              aria-label={`View full size: ${shot.caption}`}
            >
              <img
                src={shot.src}
                alt={shot.alt}
                width={shot.width}
                height={shot.height}
                loading="lazy"
                decoding="async"
              />
            </button>
            <figcaption>{shot.caption}</figcaption>
          </figure>
        ))}
      </div>

      <dialog
        ref={dialogRef}
        className="lightbox"
        aria-label={active ? active.caption : "Screenshot preview"}
        {...({ closedby: "any" } as Record<string, string>)}
      >
        <div className="lightbox__frame">
          <div className="lightbox__bar">
            <span className="lightbox__caption">{active?.caption}</span>
            <button
              type="button"
              className="lightbox__close"
              onClick={() => void closeDialog()}
              aria-label="Close preview"
            >
              ×
            </button>
          </div>
          {active ? (
            <img
              className="lightbox__img"
              src={active.src}
              alt={active.alt}
              width={active.width}
              height={active.height}
              decoding="async"
            />
          ) : null}
        </div>
      </dialog>
    </>
  );
}
