"use client";

import { useEffect } from "react";

// 正文交互事件委托：
// 1) 代码块复制按钮（工具栏已在构建期输出，零 DOM 搬运、零 CLS）
// 2) 章节标题锚点 `#` 点击复制当前小节完整链接并轻闪 ✓ 反馈
export default function CodeBlockTools() {
  useEffect(() => {
    const body = document.querySelector<HTMLElement>(".post__body");
    if (!body) return;

    const timers = new WeakMap<HTMLElement, number>();

    const onClick = async (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;

      const anchor = target?.closest<HTMLAnchorElement>("a.post__heading-anchor");
      if (anchor) {
        const href = anchor.getAttribute("href");
        if (href?.startsWith("#")) {
          const url = `${window.location.origin}${window.location.pathname}${href}`;
          try {
            await navigator.clipboard.writeText(url);
            const prevTimer = timers.get(anchor);
            if (prevTimer !== undefined) window.clearTimeout(prevTimer);
            anchor.textContent = "✓";
            anchor.classList.add("is-copied");
            const nextTimer = window.setTimeout(() => {
              anchor.textContent = "#";
              anchor.classList.remove("is-copied");
            }, 1200);
            timers.set(anchor, nextTimer);
          } catch {
            // 剪贴板不可用时静默保留原生锚点跳转
          }
        }
        return;
      }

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
