import type { ReactNode } from "react";

export function LocaleText({ zh, en }: { zh: ReactNode; en: ReactNode }) {
  return (
    <>
      <span className="i18n-zh">{zh}</span>
      <span className="i18n-en">{en}</span>
    </>
  );
}
