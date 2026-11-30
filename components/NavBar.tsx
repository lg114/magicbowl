"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { siteConfig } from "../lib/site";
import { useLocale } from "./LocaleProvider";

// 右上角导航：带弹簧微动效的站内导航 + 外链图标 + 机械拨片手感的「中 / EN」滑块切换
function SocialIcon({ kind }: { kind: "github" | "x" }) {
  if (kind === "github") {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 .5C5.73.5.5 5.73.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56 0-.28-.01-1.02-.02-2-3.2.7-3.88-1.54-3.88-1.54-.53-1.34-1.29-1.7-1.29-1.7-1.05-.72.08-.71.08-.71 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11.1 11.1 0 0 1 5.8 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.84 1.19 3.1 0 4.42-2.69 5.39-5.25 5.68.41.36.78 1.07.78 2.16 0 1.56-.01 2.82-.01 3.21 0 .31.21.68.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.73 18.27.5 12 .5z" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24h-6.66l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

export default function NavBar() {
  const pathname = usePathname();
  const { locale, toggleLocale } = useLocale();
  const isActive = (href: string) =>
    pathname === href || (href !== "/" && pathname.startsWith(`${href}/`));

  const socialLinks = [
    { kind: "github" as const, label: "GitHub", href: siteConfig.social.github },
    { kind: "x" as const, label: "X", href: siteConfig.social.twitter },
  ];

  return (
    <nav className="nav" aria-label={locale === "en" ? "Primary" : "主栏"}>
      <div className="nav__group">
        {siteConfig.nav.map((l) => {
          const exact = pathname === l.href;
          const active = isActive(l.href);
          return (
            <Link
              key={l.href}
              href={l.href}
              className="nav__link"
              aria-current={exact ? "page" : active ? "true" : undefined}
              onClick={(e) => {
                if (exact) e.preventDefault();
              }}
            >
              {locale === "en" ? l.labelEn : l.label}
            </Link>
          );
        })}
      </div>
      <span className="nav__sep" aria-hidden="true" />
      <div className="nav__group nav__group--icons">
        {socialLinks.map((s) => (
          <a
            key={s.href}
            className="nav__icon"
            href={s.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={s.label}
          >
            <SocialIcon kind={s.kind} />
          </a>
        ))}
        <Link
          href="/feed.xml"
          className="nav__icon"
          aria-label={locale === "en" ? "RSS Feed" : "RSS 订阅"}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M6.18 15.64a2.18 2.18 0 0 1 2.18 2.18C8.36 19 7.38 20 6.18 20C5 20 4 19 4 17.82a2.18 2.18 0 0 1 2.18-2.18M4 4.44A15.56 15.56 0 0 1 19.56 20h-2.83A12.73 12.73 0 0 0 4 7.27V4.44m0 5.63a9.9 9.9 0 0 1 9.93 9.93h-2.84A7.06 7.06 0 0 0 4 12.9V10.07z" />
          </svg>
        </Link>
        <button
          type="button"
          className="lang-switch"
          data-locale={locale}
          onClick={toggleLocale}
          aria-label={locale === "zh" ? "Switch to English" : "切换到中文"}
        >
          <span className="lang-switch__thumb" aria-hidden="true" />
          <span className="lang-switch__opt" data-active={locale === "zh"}>
            中
          </span>
          <span className="lang-switch__opt" data-active={locale === "en"}>
            EN
          </span>
        </button>
      </div>
    </nav>
  );
}
