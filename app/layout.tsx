import type { Metadata, Viewport } from "next";
import { Inter, Noto_Serif_SC } from "next/font/google";
import "../styles/globals.css";
import { siteConfig } from "../lib/site";
import NavBar from "../components/NavBar";
import Brand from "../components/Brand";
import Footer from "../components/Footer";
import { LocaleProvider, LocaleText } from "../components/LocaleProvider";

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
});

// 中文衬线：仅加载 500/600 字重用于标题与引文，preload 设为 false 让浏览器按需拉取 unicode-range 分片
const notoSerifSC = Noto_Serif_SC({
  weight: ["500", "600"],
  subsets: ["latin"],
  display: "swap",
  preload: false,
  variable: "--font-serif-sc",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#0c0b0a",
};

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: siteConfig.title,
    template: `%s - ${siteConfig.name}`,
  },
  description: siteConfig.description,
  authors: [{ name: siteConfig.author }],
  alternates: { canonical: siteConfig.url },
  openGraph: {
    type: "website",
    locale: siteConfig.locale,
    url: siteConfig.url,
    siteName: siteConfig.name,
    title: siteConfig.title,
    description: siteConfig.description,
    images: [{ url: "/api/og", width: 1200, height: 630, alt: siteConfig.name }],
  },
  twitter: {
    card: "summary_large_image",
    title: siteConfig.title,
    description: siteConfig.description,
    images: ["/api/og"],
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: siteConfig.name,
  },
};

// 仅深色主题。Service Worker 注册（仅 https 且非 localhost，避免干扰 dev 热更新）。
const swRegisterScript = `(function(){try{if('serviceWorker' in navigator&&location.protocol==='https:'&&location.hostname!=='localhost'){window.addEventListener('load',function(){navigator.serviceWorker.register('/sw.js').catch(function(){});});}}catch(e){}})();`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN" className={`${inter.variable} ${notoSerifSC.variable}`}>
      <head>
        <link rel="alternate" type="application/rss+xml" title="MagicBowl RSS" href="/feed.xml" />
        <script dangerouslySetInnerHTML={{ __html: swRegisterScript }} />
      </head>
      <body className={inter.className}>
        <LocaleProvider>
          <a href="#main-content" className="skip-link">
            <LocaleText zh="跳转到正文" en="Skip to content" />
          </a>
          <Brand />
          <NavBar />
          <div id="main-content">
            {children}
          </div>
          <Footer />
        </LocaleProvider>
      </body>
    </html>
  );
}
