import { BRAND_PATH, type Project, type ProjectGlyphKind } from "../lib/site";
import { LocaleText } from "./LocaleText";

function ProjectGlyph({ kind }: { kind?: ProjectGlyphKind }) {
  if (kind === "draftboard") return <svg className="pglyph pglyph--draftboard" viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="3" y="4.5" width="18" height="15" rx="2.5" stroke="currentColor" strokeWidth="1.5" /><line x1="6.5" y1="8.5" x2="12.5" y2="8.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /><rect className="pglyph__block-a" x="6.5" y="11.5" width="5" height="4.5" rx="1" stroke="currentColor" strokeWidth="1.35" /><rect className="pglyph__block-b" x="13" y="11.5" width="4.5" height="4.5" rx="1" stroke="currentColor" strokeWidth="1.35" /></svg>;
  if (kind === "ragmate") return <svg className="pglyph pglyph--ragmate" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path className="pglyph__edge" pathLength={1} d="M7.5 7.5L16.5 12" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" /><path className="pglyph__edge pglyph__edge--delay" pathLength={1} d="M7.5 16.5L16.5 12" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" /><circle cx="6" cy="7" r="2" stroke="currentColor" strokeWidth="1.45" /><circle cx="6" cy="17" r="2" stroke="currentColor" strokeWidth="1.45" /><circle className="pglyph__node-main" cx="18" cy="12" r="2.3" stroke="currentColor" strokeWidth="1.5" /></svg>;
  if (kind === "magicbowl") return <svg className="pglyph pglyph--magicbowl" viewBox="0 0 250 360" fill="none" aria-hidden="true"><path className="pglyph__stroke" pathLength={1} d={BRAND_PATH} stroke="currentColor" strokeWidth="22" strokeLinecap="round" strokeLinejoin="round" /></svg>;
  if (kind === "bagger") return <svg className="pglyph pglyph--bagger" viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect className="pglyph__layer-1" x="5" y="5" width="14" height="3.6" rx="1.4" stroke="currentColor" strokeWidth="1.4" /><rect className="pglyph__layer-2" x="5" y="10.2" width="14" height="3.6" rx="1.4" stroke="currentColor" strokeWidth="1.4" /><rect className="pglyph__layer-3" x="5" y="15.4" width="14" height="3.6" rx="1.4" stroke="currentColor" strokeWidth="1.4" /></svg>;
  return <svg className="pglyph pglyph--markdown" viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="3" y="4.5" width="18" height="15" rx="2.5" stroke="currentColor" strokeWidth="1.5" /><line x1="12" y1="4.5" x2="12" y2="19.5" stroke="currentColor" strokeWidth="1.35" /><line x1="6" y1="9" x2="9.5" y2="9" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" /><line x1="6" y1="12.5" x2="9" y2="12.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" /><line className="pglyph__prev-1" x1="14.5" y1="9" x2="18.2" y2="9" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" /><line className="pglyph__prev-2" x1="14.5" y1="12.5" x2="17.8" y2="12.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" /><line className="pglyph__prev-3" x1="14.5" y1="16" x2="17" y2="16" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" /></svg>;
}

export default function ProjectCard({ project }: { project: Project }) {
  const body = (
    <>
      <div className="project-item__head">
        <div className="project-item__title-wrap">
          <span className="project-item__badge"><ProjectGlyph kind={project.glyph} /></span>
          <h2 className="project-item__name">{project.name}</h2>
        </div>
        {project.repo && (
          <svg className="project-item__ext" viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
            <path d="M4.5 11.5L11.5 4.5M5.5 4.5h6v6" />
          </svg>
        )}
      </div>
      <p className="project-item__desc"><LocaleText zh={project.desc} en={project.descEn} /></p>
      {project.stack && <p className="project-item__stack">{project.stack}</p>}
    </>
  );

  return project.repo ? (
    <a className="project-item" href={project.repo} target="_blank" rel="noopener noreferrer">{body}</a>
  ) : (
    <div className="project-item">{body}</div>
  );
}
