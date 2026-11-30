import Link from "next/link";
import { LocaleText } from "../components/LocaleProvider";

// 全局 404：延续全站暖炭墨与克制语感，支持中英切换
export default function NotFound() {
  return (
    <main className="notfound">
      <div className="notfound__inner">
        <p className="notfound__code">404</p>
        <h1 className="notfound__title">
          <LocaleText zh="找不到这个页面" en="Page not found" />
        </h1>
        <p className="notfound__desc">
          <LocaleText
            zh="链接可能已经变动，可以回首页看看，或者直接翻翻文章。"
            en="This link may have moved. Head back home or browse the blog."
          />
        </p>
        <div className="notfound__actions">
          <Link href="/" className="notfound__link">
            <LocaleText zh="返回首页" en="Back home" />
          </Link>
          <Link href="/posts" className="notfound__link">
            <LocaleText zh="浏览文章" en="Browse blog" />
          </Link>
        </div>
      </div>
    </main>
  );
}
