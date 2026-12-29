/** Reads the narration scripts. They are both the transcript on the site and the text spoken. */

export type NarrationPart = "overview" | "detailed";

export interface ScriptSection {
  heading: string;
  text: string;
}

const PART_TITLES: Record<string, NarrationPart> = {
  Overview: "overview",
  "Detailed explanation": "detailed",
};

/** Format: "# Overview" or "# Detailed explanation", then "## Heading" followed by its text. */
export function parseScript(markdown: string): Partial<Record<NarrationPart, ScriptSection[]>> {
  const parts: Partial<Record<NarrationPart, ScriptSection[]>> = {};
  for (const block of markdown.replace(/\r\n/g, "\n").split(/^# /m).slice(1)) {
    const [title = "", ...body] = block.split("\n");
    const part = PART_TITLES[title.trim()];
    if (!part) continue;
    parts[part] = body
      .join("\n")
      .split(/^## /m)
      .slice(1)
      .map((section) => {
        const [heading = "", ...text] = section.split("\n");
        return { heading: heading.trim(), text: text.join(" ").split(/\s+/).filter(Boolean).join(" ") };
      });
  }
  return parts;
}
