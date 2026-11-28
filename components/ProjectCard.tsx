import type { Project } from "../types/project";

export default function ProjectCard({ project }: { project: Project }) {
  const body = (
    <>
      <h2 className="project-item__name">
        <span>{project.name}</span>
        {project.repo && (
          <span className="project-item__ext" aria-hidden="true">
            ↗
          </span>
        )}
      </h2>
      <p className="project-item__desc">{project.desc}</p>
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
