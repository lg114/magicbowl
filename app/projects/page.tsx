import { buildPageMetadata, siteConfig } from "../../lib/site";
import { LocaleText } from "../../components/LocaleText";
import ProjectCard from "../../components/ProjectCard";
import SpotlightGrid from "../../components/SpotlightGrid";

export const metadata = buildPageMetadata({
  title: "项目",
  description: "Gc 做过和正在折腾的项目作品集。",
  path: "/projects",
  ogImage: "/og/projects.png",
});

export default function ProjectsPage() {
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
        <SpotlightGrid>
          {siteConfig.projects.map((p) => (
            <li key={p.name}>
              <ProjectCard project={p} />
            </li>
          ))}
        </SpotlightGrid>
      </div>
    </main>
  );
}
