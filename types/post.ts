// 纯类型与无副作用工具，独立成模块避免把 fs 等 Node API 打进浏览器包。

export interface PostMeta {
  slug: string;
  title: string;
  date: string;
  category: string;
  tags: string[];
  excerpt: string;
  /** 预计阅读分钟数（中文 400 字/分、西文 220 词/分估算，最少 1 分钟） */
  readingTime: number;
}

export interface Post extends PostMeta {
  /** 构建时预编译的 HTML（含 MdxComponents 变换），详情页直接渲染 */
  html: string;
  /** 文章标题结构（h2/h3），用于生成目录 */
  headings: { id: string; text: string; level: number }[];
}

const MONTH_DAY_FORMAT = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  timeZone: "UTC",
});

// 直接拆 ISO 字符串（YYYY-MM-DD），避免本地时区偏移
function splitISO(date: string): [number, number, number] | null {
  const parts = date.split("-").map(Number);
  if (parts.length !== 3 || parts.some((n) => !Number.isInteger(n) || n <= 0)) return null;
  return [parts[0], parts[1], parts[2]];
}

// 归档页年份组内使用：简洁的数字月日「06-23」
export function formatNumericMonthDay(date: string): string {
  const p = splitISO(date);
  if (!p) return date;
  return `${String(p[1]).padStart(2, "0")}-${String(p[2]).padStart(2, "0")}`;
}

// 文章详情页使用：完整年月日「2023-08-01」，保留历史时间上下文
export function formatFullDate(date: string): string {
  const p = splitISO(date);
  if (!p) return date;
  return `${p[0]}-${String(p[1]).padStart(2, "0")}-${String(p[2]).padStart(2, "0")}`;
}

// 保留向后兼容导出
export function formatMonthDay(date: string): string {
  const p = splitISO(date);
  if (!p) return date;
  return MONTH_DAY_FORMAT.format(new Date(Date.UTC(p[0], p[1] - 1, p[2])));
}
