"use client";

import Link from "next/link";
import { useLocale } from "./LocaleProvider";

// 左上角站点标识：G/C 单笔画 monogram，整块即「返回首页」链接。
export default function Brand() {
  const { locale } = useLocale();
  return (
    <Link
      className="brand"
      href="/"
      aria-label={locale === "en" ? "Back to home" : "返回首页"}
    >
      <svg
        className="brand__mark"
        viewBox="0 0 250 360"
        aria-hidden="true"
        focusable="false"
      >
        <path
          pathLength={1}
          d="M197,28 C130,22 25,70 25,155 C25,195 80,240 125,240 C175,240 220,210 220,170 C220,150 200,135 172,135 C120,135 80,180 70,230 C66,300 110,345 212,331"
        />
      </svg>
    </Link>
  );
}
