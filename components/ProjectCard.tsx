"use client";

import type { Project } from "../types/project";
import { useLocale } from "./LocaleProvider";

export default function ProjectCard({ project }: { project: Project }) {
  const { locale } = useLocale();
  const desc = locale === "en" ? project.descEn : project.desc;

  const body = (
    <>
      <div className="project-item__head">
        <h2 className="project-item__name">{project.name}</h2>
        {project.repo && (
          <span className="project-item__ext" aria-hidden="true">
            ↗
          </span>
        )}
      </div>
      <p className="project-item__desc">{desc}</p>
      {project.stack && <p className="project-item__stack">{project.stack}</p>}
    </>
  );

  if (project.repo) {
    return (
      <a className="project-item" href={project.repo} target="_blank" rel="noopener noreferrer">
        {body}
      </a>
    );
  }

  return <div className="project-item">{body}</div>;
}
