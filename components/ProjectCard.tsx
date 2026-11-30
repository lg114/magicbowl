"use client";

import type { PointerEvent } from "react";
import type { Project, ProjectGlyphKind } from "../types/project";
import { useLocale } from "./LocaleProvider";

// 每个项目专属的纯 SVG 微型动态图标：静止安静，hover 时做出呼应产品功能的细微动作
function ProjectGlyph({ kind }: { kind?: ProjectGlyphKind }) {
  if (kind === "draftboard") {
    // 幻灯片画布：hover 时两块草稿排版轻弹对齐
    return (
      <svg className="pglyph pglyph--draftboard" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <rect x="3" y="4.5" width="18" height="15" rx="2.5" stroke="currentColor" strokeWidth="1.5" />
        <line x1="6.5" y1="8.5" x2="12.5" y2="8.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        <rect className="pglyph__block-a" x="6.5" y="11.5" width="5" height="4.5" rx="1" stroke="currentColor" strokeWidth="1.35" />
        <rect className="pglyph__block-b" x="13" y="11.5" width="4.5" height="4.5" rx="1" stroke="currentColor" strokeWidth="1.35" />
      </svg>
    );
  }

  if (kind === "ragmate") {
    // 混合检索节点图：hover 时检索路径点亮并汇聚到回答节点
    return (
      <svg className="pglyph pglyph--ragmate" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path className="pglyph__edge" pathLength={1} d="M7.5 7.5L16.5 12" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
        <path className="pglyph__edge pglyph__edge--delay" pathLength={1} d="M7.5 16.5L16.5 12" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
        <circle cx="6" cy="7" r="2" stroke="currentColor" strokeWidth="1.45" />
        <circle cx="6" cy="17" r="2" stroke="currentColor" strokeWidth="1.45" />
        <circle className="pglyph__node-main" cx="18" cy="12" r="2.3" stroke="currentColor" strokeWidth="1.5" />
      </svg>
    );
  }

  if (kind === "magicbowl") {
    // 站点签名 G/C 微缩单笔画：hover 时重新描线闪过暖砂微光
    return (
      <svg className="pglyph pglyph--magicbowl" viewBox="0 0 250 360" fill="none" aria-hidden="true">
        <path
          className="pglyph__stroke"
          pathLength={1}
          d="M197,28 C130,22 25,70 25,155 C25,195 80,240 125,240 C175,240 220,210 220,170 C220,150 200,135 172,135 C120,135 80,180 70,230 C66,300 110,345 212,331"
          stroke="currentColor"
          strokeWidth="22"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (kind === "bagger") {
    // 对话归档叠层：hover 时三层时间线轻盈错落展开
    return (
      <svg className="pglyph pglyph--bagger" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <rect className="pglyph__layer-1" x="5" y="5" width="14" height="3.6" rx="1.4" stroke="currentColor" strokeWidth="1.4" />
        <rect className="pglyph__layer-2" x="5" y="10.2" width="14" height="3.6" rx="1.4" stroke="currentColor" strokeWidth="1.4" />
        <rect className="pglyph__layer-3" x="5" y="15.4" width="14" height="3.6" rx="1.4" stroke="currentColor" strokeWidth="1.4" />
      </svg>
    );
  }

  // dsh-md-live：左右分栏 Markdown 编辑与实时预览，hover 时右侧预览行平滑展开
  return (
    <svg className="pglyph pglyph--markdown" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="3" y="4.5" width="18" height="15" rx="2.5" stroke="currentColor" strokeWidth="1.5" />
      <line x1="12" y1="4.5" x2="12" y2="19.5" stroke="currentColor" strokeWidth="1.35" />
      <line x1="6" y1="9" x2="9.5" y2="9" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
      <line x1="6" y1="12.5" x2="9" y2="12.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
      <line className="pglyph__prev-1" x1="14.5" y1="9" x2="18.2" y2="9" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
      <line className="pglyph__prev-2" x1="14.5" y1="12.5" x2="17.8" y2="12.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
      <line className="pglyph__prev-3" x1="14.5" y1="16" x2="17" y2="16" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

export default function ProjectCard({ project }: { project: Project }) {
  const { locale } = useLocale();
  const desc = locale === "en" ? project.descEn : project.desc;

  // 鼠标追踪微光：直接写 CSS 自定义属性，避免 hover 时高频触发 React 重渲染
  const handlePointerMove = (e: PointerEvent<HTMLElement>) => {
    if (e.pointerType === "touch") return;
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty("--my", `${e.clientY - rect.top}px`);
  };

  const body = (
    <>
      <div className="project-item__head">
        <div className="project-item__title-wrap">
          <span className="project-item__badge">
            <ProjectGlyph kind={project.glyph} />
          </span>
          <h2 className="project-item__name">{project.name}</h2>
        </div>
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
      <a
        className="project-item"
        href={project.repo}
        target="_blank"
        rel="noopener noreferrer"
        onPointerMove={handlePointerMove}
      >
        {body}
      </a>
    );
  }

  return (
    <div className="project-item" onPointerMove={handlePointerMove}>
      {body}
    </div>
  );
}
