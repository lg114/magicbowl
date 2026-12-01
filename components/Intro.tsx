"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { siteConfig } from "../lib/site";
import { useLocale } from "./LocaleProvider";
import InteractiveDotGrid from "./InteractiveDotGrid";

// 首页：挂载交互式引力点阵（切换语言时保持 canvas 稳定不重挂），支持中英切换与邮箱一键复制。
export default function Intro() {
  const { locale } = useLocale();
  const emailAddress = siteConfig.social.email.replace(/^mailto:/, "");
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  const handleCopyEmail = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(emailAddress);
      setCopied(true);
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      timerRef.current = window.setTimeout(() => {
        setCopied(false);
      }, 1800);
    } catch {
      // 剪贴板不可用时退回 mailto
      window.location.href = siteConfig.social.email;
    }
  }, [emailAddress]);

  const emailButton = (
    <button
      type="button"
      className="intro__link intro__email"
      onClick={handleCopyEmail}
      aria-label={locale === "en" ? `Copy email ${emailAddress}` : `复制邮箱 ${emailAddress}`}
    >
      {emailAddress}
    </button>
  );

  return (
    <section className="intro" lang={locale === "en" ? "en" : undefined}>
      <InteractiveDotGrid />
      <div
        className="copy-toast"
        data-visible={copied}
        aria-hidden={!copied}
      >
        <svg
          className="copy-toast__icon"
          viewBox="0 0 16 16"
          width="13"
          height="13"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M3.2 8.4L6.4 11.6L12.8 4.8" />
        </svg>
        <span>{locale === "en" ? "Email copied" : "已复制邮箱"}</span>
      </div>
      <span className="sr-only" role="status" aria-live="polite">
        {copied ? (locale === "en" ? "Email copied" : "已复制邮箱") : ""}
      </span>
      <div className="intro__inner">
        {locale === "en" ? (
          <>
            <h1 className="intro__hi">Hi, I’m Gc.</h1>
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
              I also work on UI design, creating interfaces that feel intuitive and restrained. I
              write on{" "}
              <Link className="intro__link" href="/posts">
                the blog
              </Link>{" "}
              (in Chinese), sharing my views on things.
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
              is the fastest way to reach me. You can also email me at {emailButton}.
            </p>
          </>
        ) : (
          <>
            <h1 className="intro__hi">你好，我是 Gc。</h1>
            <p className="intro__text">
              我平时做一些务实的开源项目，也在持续学习 AI，琢磨怎么把它们真正用进日常生活里。
            </p>
            <p className="intro__text">
              喜欢冒出点原创念头，再想办法把它一点点做出来。做过和正在折腾的东西放在{" "}
              <Link className="intro__link" href="/projects">
                项目
              </Link>{" "}
              里，也可以直接去{" "}
              <a
                className="intro__link"
                href={siteConfig.social.github}
                target="_blank"
                rel="noopener noreferrer"
              >
                GitHub
              </a>{" "}
              看看。
            </p>
            <p className="intro__text">
              除了写代码，我也会做一些界面设计，希望能做出顺手、克制的产品。平时想到什么，会记在{" "}
              <Link className="intro__link" href="/posts">
                文章
              </Link>{" "}
              里。
            </p>
            <p className="intro__text intro__text--break">
              代码之外，我喜欢游戏、运动、电影和音乐，也喜欢记录生活，试着按自己觉得真实的方式去活。
            </p>
            <p className="intro__text">
              书也读得不少，偏爱文学小说，比如黑塞、莫言，都是那种合上之后，留下的问题比答案更多的书。我读书不图总结什么方法论，只是觉得一本好书会悄悄改变我看待世界的方式，也是我看清自己生活最诚实的一面镜子。
            </p>
            <p className="intro__text intro__text--break">
              如果这里有哪句话刚好对上你的电波，来{" "}
              <a
                className="intro__link"
                href={siteConfig.social.twitter}
                target="_blank"
                rel="noopener noreferrer"
              >
                X
              </a>{" "}
              找我最快，也可以写邮件到 {emailButton}。
            </p>
          </>
        )}
      </div>
    </section>
  );
}
