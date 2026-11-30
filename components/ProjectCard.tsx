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
          <svg
            className="project-item__ext"
            viewBox="0 0 16 16"
            width="14"
            height="14"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            focusable="false"
          >
            <path d="M4.5 11.5L11.5 4.5M5.5 4.5h6v6" />
          </svg>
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
