"use client";

import { useState, type MouseEvent } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLocale } from "./LocaleProvider";

// 左上角站点标识：G/C 单笔画 monogram。
// 在内页点击返回首页；停在首页时再点击它，重播一次单笔画自绘并在首页点阵荡开一圈涟漪。
export default function Brand() {
  const pathname = usePathname();
  const { locale } = useLocale();
  const [drawKey, setDrawKey] = useState(0);

  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (pathname !== "/") return;
    event.preventDefault();
    setDrawKey((k) => k + 1);
    const rect = event.currentTarget.getBoundingClientRect();
    window.dispatchEvent(
      new CustomEvent("magicbowl:ripple", {
        detail: {
          x: rect.left + rect.width * 0.5,
          y: rect.top + rect.height * 0.5,
        },
      }),
    );
  };

  return (
    <Link
      className="brand"
      href="/"
      onClick={handleClick}
      aria-label={
        pathname === "/"
          ? locale === "en"
            ? "Replay G/C signature"
            : "重绘 G/C 签名"
          : locale === "en"
            ? "Back to home"
            : "返回首页"
      }
    >
      <svg
        className="brand__mark"
        viewBox="0 0 250 360"
        aria-hidden="true"
        focusable="false"
      >
        <path
          key={drawKey}
          pathLength={1}
          d="M197,28 C130,22 25,70 25,155 C25,195 80,240 125,240 C175,240 220,210 220,170 C220,150 200,135 172,135 C120,135 80,180 70,230 C66,300 110,345 212,331"
        />
      </svg>
    </Link>
  );
}
