"use client";

import { useEffect } from "react";
import { useLocale } from "./LocaleProvider";

// 正文交互事件委托：
// 1) 代码块复制按钮（工具栏文案随当前语言同步）
// 2) 章节标题锚点 `#` 点击复制当前小节完整链接并轻闪 ✓ 反馈
export default function CodeBlockTools() {
  const { locale } = useLocale();

  useEffect(() => {
    const body = document.querySelector<HTMLElement>(".post__body");
    if (!body) return;

    const copyLabel = locale === "en" ? "Copy" : "复制";
    const copiedLabel = locale === "en" ? "Copied" : "已复制";
    const failLabel = locale === "en" ? "Copy failed" : "复制失败";

    // 语言切换时同步页面内所有代码块按钮的默认文案
    body.querySelectorAll<HTMLButtonElement>("button.codeblock__copy").forEach((btn) => {
      btn.textContent = copyLabel;
    });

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

      button.textContent = ok ? copiedLabel : copyLabel;
      if (status) status.textContent = ok ? copiedLabel : failLabel;

      const nextTimer = window.setTimeout(() => {
        button.textContent = copyLabel;
        if (status) status.textContent = "";
      }, 1500);
      timers.set(button, nextTimer);
    };

    body.addEventListener("click", onClick);
    return () => body.removeEventListener("click", onClick);
  }, [locale]);

  return null;
}
