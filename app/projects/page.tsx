import type { Metadata } from "next";
import { siteConfig } from "../../lib/site";
import ProjectCard from "../../components/ProjectCard";
import { LocaleText } from "../../components/LocaleProvider";

export const metadata: Metadata = {
  title: "项目",
  description: "Gc 做过和正在折腾的项目作品集。",
  alternates: { canonical: `${siteConfig.url}/projects` },
  openGraph: {
    title: "项目 - MagicBowl",
    description: "Gc 做过和正在折腾的项目作品集。",
    type: "website",
    images: [{ url: "/api/og?title=%E9%A1%B9%E7%9B%AE", width: 1200, height: 630, alt: "项目 - MagicBowl" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "项目 - MagicBowl",
    description: "Gc 做过和正在折腾的项目作品集。",
    images: ["/api/og?title=%E9%A1%B9%E7%9B%AE"],
  },
};

// 项目页：舒展的居中标题 + 920px 双列微光卡片展台
export default function ProjectsPage() {
  const projects = siteConfig.projects;
  return (
    <main className="projects">
      <div className="projects__inner">
        <header className="archive-page-header archive-page-header--center">
          <h1 className="archive-page-header__title">
            <LocaleText zh="项目" en="Projects" />
          </h1>
          <p className="archive-page-header__desc">
            <LocaleText
              zh="做过和正在折腾的一些小工具与实验，源码都在 "
              en="Tools and experiments I've built and am working on. Source code lives on "
            />
            <a
              className="archive-page-header__link"
              href={siteConfig.social.github}
              target="_blank"
              rel="noopener noreferrer"
            >
              GitHub
            </a>
            <LocaleText zh=" 上。" en="." />
          </p>
        </header>
        <ul className="projects-list" role="list">
          {projects.map((p) => (
            <li key={p.name}>
              <ProjectCard project={p} />
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}
