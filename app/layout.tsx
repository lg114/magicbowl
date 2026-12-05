import type { Metadata, Viewport } from "next";
import { Inter, Noto_Serif_SC } from "next/font/google";
import "../styles/globals.css";
import { buildPageMetadata, siteConfig } from "../lib/site";
import Footer from "../components/Footer";
import Header from "../components/Header";
import { LocaleText } from "../components/LocaleText";

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
});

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
  ...buildPageMetadata({
    title: siteConfig.title,
    description: siteConfig.description,
    path: "",
    ogImage: "/og/site.png",
  }),
  title: {
    default: siteConfig.title,
    template: `%s - ${siteConfig.name}`,
  },
  authors: [{ name: siteConfig.author }],
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: siteConfig.name,
  },
};

// 首帧防闪烁语言初始化 + HTTPS 离线 Service Worker 注册
const headScript = `(function(){try{if(localStorage.getItem('mb-locale')==='en'){var r=document.documentElement;r.dataset.locale='en';r.lang='en';}if('serviceWorker' in navigator&&location.protocol==='https:'&&location.hostname!=='localhost'){window.addEventListener('load',function(){navigator.serviceWorker.register('/sw.js').catch(function(){});});}}catch(e){}})();`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="zh-CN" suppressHydrationWarning className={`${inter.variable} ${notoSerifSC.variable}`}>
      <head>
        <link rel="alternate" type="application/rss+xml" title="MagicBowl RSS" href="/feed.xml" />
        <script dangerouslySetInnerHTML={{ __html: headScript }} />
      </head>
      <body>
        <a href="#main-content" className="skip-link">
          <LocaleText zh="跳转到正文" en="Skip to content" />
        </a>
        <Header />
        <div id="main-content">{children}</div>
        <Footer />
      </body>
    </html>
  );
}
