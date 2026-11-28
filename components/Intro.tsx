import Link from "next/link";
import { siteConfig } from "../lib/site";

// 首页：自我介绍。顶部对齐的常规页面排版；
// 正文列居中、块内文字左对齐（样式见 styles/home.css 的 .intro）。
export default function Intro() {
  return (
    // 正文是英文，不标 en 的话读屏会沿用 <html lang="zh-CN"> 的中文音库
    <section className="intro" lang="en">
      <div className="intro__inner">
        <h1 className="intro__hi">
          Hi, I’m Gc <span className="intro__wave" aria-hidden="true">👋</span>
        </h1>
        <p className="intro__text">
          I am a practical open sourcerer. Still learning AI, and figuring out how to put it
          to work in daily life.
        </p>
        <p className="intro__text">
          I enjoy coming up with original ideas and finding ways to bring them to life. You
          can find some of my work in{" "}
          <Link className="intro__link" href="/projects">
            projects
          </Link>{" "}
          or on{" "}
          <a
            className="intro__link"
            href={siteConfig.social.github}
            target="_blank"
            rel="noopener noreferrer"
          >
            GitHub
          </a>
          .
        </p>
        <p className="intro__text">
          I also work on UI design, creating interfaces that feel intuitive and polished. See the{" "}
          <Link className="intro__link" href="/demo">
            demo
          </Link>
          .
        </p>
        <p className="intro__text">
          I write on{" "}
          <Link className="intro__link" href="/posts">
            the blog
          </Link>
          , sharing my views on things.
        </p>
        <p className="intro__text intro__text--break">
          Apart from programming, I love games, sports, movies, and music. I enjoy sharing
          my life, and figuring out how to live in a way that feels true to myself.
        </p>
        <p className="intro__text">
          I read a lot too, mostly literary fiction. Hesse, Mo Yan, books that leave more
          questions than answers. I don’t read for takeaways. I read because a good one
          quietly rearranges how I see things, and it’s still the clearest mirror I’ve found
          for thinking about my own life.
        </p>
        <p className="intro__text intro__text--break">
          If something here resonates,{" "}
          <a
            className="intro__link"
            href={siteConfig.social.twitter}
            target="_blank"
            rel="noopener noreferrer"
          >
            X
          </a>{" "}
          is the fastest way to reach me. You can also email me at{" "}
          <a className="intro__link" href={siteConfig.social.email}>
            {siteConfig.social.email.replace(/^mailto:/, "")}
          </a>
          .
        </p>
      </div>
    </section>
  );
}
