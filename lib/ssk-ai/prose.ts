/**
 * Plain text out of edition data, for search, reading times and anything else that needs
 * the words a reader sees without their markup.
 */

/** Edition copy without its inline markup: links keep their label, `**bold**` its words. */
export function plain(text: string) {
  return text
    // A link standing on its own after a sentence is a source citation, not part of the text.
    .replace(/([.!?]["”]?)\s*(?:\[[^\]]+\]\([^)\s]+\)[.;,]?\s*)+/g, "$1 ")
    .replace(/\[([^\]]+)\]\([^)\s]+\)/g, "$1")
    .replace(/\*\*(.+?)\*\*/g, "$1")
    .replace(/(^|[\s(])\*(\S.*?)\*/g, "$1$2")
    .replace(/`/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

/** Fields that are not text a reader sees. */
const NOT_PROSE = new Set(["id", "href", "src", "alt", "description", "kind", "icon", "color", "diagram", "storyId", "date", "isoDate", "additionalDates"]);

/** All the text inside a story, brief or development, whatever fields it uses. */
export function proseIn(value: unknown): string {
  if (typeof value === "string") return plain(value);
  if (Array.isArray(value)) return value.map(proseIn).join(" ");
  if (value === null || typeof value !== "object") return "";
  return Object.entries(value)
    .filter(([key]) => !NOT_PROSE.has(key))
    .map(([, inner]) => proseIn(inner))
    .join(" ");
}

/** The words of a static HTML page, without its markup. */
export function textOfHtml(html: string) {
  return html
    .replace(/<(script|style|svg)\b[\s\S]*?<\/\1>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&#?\w+;/g, " ");
}
