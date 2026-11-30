import type { Project } from "../types/project";

export const siteConfig = {
  name: "MagicBowl",
  title: "MagicBowl",
  description: "Gc 的个人网站，记录读书、随笔、项目与日常思考。",
  author: "Gc",
  // 部署后的站点地址，用于 SEO / sitemap / canonical
  url: "https://www.magicbowl.tech",
  locale: "zh-CN",
  // 页脚「2020–Present」的起始年份
  startYear: 2020,
  // 导航显示项：支持中英切换，窄屏下同样保留清晰文字
  nav: [
    { href: "/posts", label: "文章", labelEn: "Blog" },
    { href: "/projects", label: "项目", labelEn: "Projects" },
  ],
  projects: [
    {
      name: "Draftboard",
      desc: "本地优先的演示文稿工作台，从原始资料生成可溯源大纲，按真实字体校验排版并导出可编辑 PPTX 与 PDF。",
      descEn: "Local-first workbench turning source materials into editable PowerPoint decks with traceable outlines and real-font overflow checks.",
      stack: "Python · Next.js · PPTX",
      glyph: "draftboard",
      repo: "https://github.com/lg114/draftboard",
    },
    {
      name: "RagMate",
      desc: "可自部署的 RAG 问答系统，支持混合检索、重排与来源引用。",
      descEn: "Self-hosted RAG system with hybrid retrieval, reranking, and cited answers.",
      stack: "Python · RAG",
      glyph: "ragmate",
      repo: "https://github.com/lg114/RagMate",
    },
    {
      name: "MagicBowl",
      desc: "我正在写字和放作品的地方，基于 Next.js 与 TypeScript 搭建。",
      descEn: "My personal site for writing and projects, built with Next.js and TypeScript.",
      stack: "Next.js · TypeScript",
      glyph: "magicbowl",
      repo: "https://github.com/lg114/magicbowl",
    },
    {
      name: "bagger",
      desc: "AI 编程记录归档工具，自动同步并整理 Claude Code 的对话历史。",
      descEn: "AI coding history collector that auto-syncs Claude Code conversations.",
      stack: "CLI · AI Workflow",
      glyph: "bagger",
      repo: "https://github.com/lg114/bagger",
    },
    {
      name: "dsh-md-live",
      desc: "为 DSH Web 右侧边栏补上的原生 Markdown 编辑与实时预览标签页。",
      descEn: "Native Markdown editor and live preview tab for the DSH Web right sidebar.",
      stack: "TypeScript · Web",
      glyph: "markdown",
      repo: "https://github.com/lg114/dsh-md-live",
    },
  ] satisfies Project[],
  social: {
    github: "https://github.com/lg114",
    email: "mailto:charlesgan2001@qq.com",
    twitter: "https://x.com/imtherealgc",
  },
};

export type SiteConfig = typeof siteConfig;
