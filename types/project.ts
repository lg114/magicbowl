export type ProjectGlyphKind = "draftboard" | "ragmate" | "magicbowl" | "bagger" | "markdown";

export interface Project {
  name: string;
  desc: string;
  descEn: string;
  stack?: string;
  glyph?: ProjectGlyphKind;
  repo?: string;
}
