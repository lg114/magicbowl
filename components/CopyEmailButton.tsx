"use client";

import { useEffect, useRef, useState } from "react";
import { LocaleText } from "./LocaleText";

export default function CopyEmailButton({ email }: { email: string }) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      timerRef.current = window.setTimeout(() => setCopied(false), 1800);
    } catch {
      window.location.href = `mailto:${email}`;
    }
  };

  return (
    <>
      <button type="button" className="intro__link intro__email" onClick={handleCopy}>
        <span className="sr-only">
          <LocaleText zh="复制邮箱：" en="Copy email: " />
        </span>
        {email}
      </button>
      <span className="copy-toast" data-visible={copied} aria-hidden={!copied}>
        <svg className="copy-toast__icon" viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M3.2 8.4L6.4 11.6L12.8 4.8" />
        </svg>
        <LocaleText zh="已复制邮箱" en="Email copied" />
      </span>
      <span className="sr-only" role="status" aria-live="polite">
        {copied ? <LocaleText zh="已复制邮箱" en="Email copied" /> : null}
      </span>
    </>
  );
}
