export interface PostHeading {
  id: string;
  text: string;
  level: number;
}

export interface PostMeta {
  slug: string;
  title: string;
  date: string;
  category: string;
  tags: string[];
  excerpt: string;
  readingTime: number;
}

export interface Post extends PostMeta {
  html: string;
  headings: PostHeading[];
}

function splitISO(date: string): [number, number, number] | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  if (!m) return null;
  const year = Number(m[1]);
  const month = Number(m[2]);
  const day = Number(m[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31) return null;
  return [year, month, day];
}

export function formatNumericMonthDay(date: string): string {
  const p = splitISO(date);
  return p ? `${String(p[1]).padStart(2, "0")}-${String(p[2]).padStart(2, "0")}` : date;
}

export function formatFullDate(date: string): string {
  const p = splitISO(date);
  return p ? `${p[0]}-${String(p[1]).padStart(2, "0")}-${String(p[2]).padStart(2, "0")}` : date;
}
