"use client";

import { useEffect } from "react";

// 代码块工具栏与容器已在构建期（scripts/generate-posts.ts）输出，
// 客户端仅做单点事件委托处理复制交互，无 DOM 搬运、零 CLS。
export default function CodeBlockTools() {
  useEffect(() => {
    const body = document.querySelector<HTMLElement>(".post__body");
    if (!body) return;

    const timers = new WeakMap<HTMLButtonElement, number>();

    const onClick = async (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      const button = target?.closest<HTMLButtonElement>("button.codeblock__copy");
      if (!button) return;

      const wrapper = button.closest<HTMLElement>(".codeblock");
      const pre = wrapper?.querySelector<HTMLElement>("pre");
      const status = wrapper?.querySelector<HTMLElement>('[role="status"]');
      if (!pre) return;

      const prevTimer = timers.get(button);
      if (prevTimer !== undefined) window.clearTimeout(prevTimer);

      let ok = true;
      try {
        await navigator.clipboard.writeText(pre.innerText);
      } catch {
        ok = false;
      }

      button.textContent = ok ? "Copied" : "Copy";
      if (status) status.textContent = ok ? "Copied" : "Copy failed";

      const nextTimer = window.setTimeout(() => {
        button.textContent = "Copy";
        if (status) status.textContent = "";
      }, 1500);
      timers.set(button, nextTimer);
    };

    body.addEventListener("click", onClick);
    return () => body.removeEventListener("click", onClick);
  }, []);

  return null;
}
