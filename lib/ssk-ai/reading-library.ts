/** Local, device-only reading library. No account or network requests. */
export type ReadingPosition = { anchor: string; within: number; fraction: number };
export type ReadingEntry = {
  path: string;
  title: string;
  section: string;
  saved: boolean;
  position?: ReadingPosition;
  updatedAt: number;
};

const KEY = "ssk-reading-library-v1";
const EVENT = "ssk-reading-library-change";
const EMPTY = "[]";
const MAX_ENTRIES = 100;
export const isReadingPath = (path: string) => /^\/ssk-ai\/(tech-news|tech-content|monthly)\/[a-z0-9-]+\/?$/.test(path);
const unit = (value: unknown): value is number => typeof value === "number" && Number.isFinite(value) && value >= 0 && value <= 1;

export function librarySnapshot() {
  try { return localStorage.getItem(KEY) ?? EMPTY; } catch { return EMPTY; }
}
export const emptyLibrary = () => EMPTY;
export function subscribeLibrary(notify: () => void) {
  const storage = (event: StorageEvent) => { if (event.key === KEY || event.key === null) notify(); };
  window.addEventListener("storage", storage);
  window.addEventListener(EVENT, notify);
  return () => {
    window.removeEventListener("storage", storage);
    window.removeEventListener(EVENT, notify);
  };
}

export function parseLibrary(raw: string): ReadingEntry[] {
  try {
    const data: unknown = JSON.parse(raw);
    if (!Array.isArray(data)) return [];
    return data.flatMap((entry): ReadingEntry[] => {
      if (!entry || typeof entry !== "object" || typeof entry.path !== "string" || !isReadingPath(entry.path)
        || typeof entry.title !== "string" || typeof entry.section !== "string" || typeof entry.saved !== "boolean"
        || typeof entry.updatedAt !== "number" || !Number.isFinite(entry.updatedAt)) return [];
      const p = entry.position;
      const position = p && typeof p.anchor === "string" && unit(p.within) && unit(p.fraction)
        ? { anchor: p.anchor, within: p.within, fraction: p.fraction } : undefined;
      return entry.saved || position ? [{ path: entry.path, title: entry.title, section: entry.section, saved: entry.saved, position, updatedAt: entry.updatedAt }] : [];
    }).sort((a, b) => b.updatedAt - a.updatedAt).slice(0, MAX_ENTRIES);
  } catch { return []; }
}

function commit(entries: ReadingEntry[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(entries));
    window.dispatchEvent(new Event(EVENT));
    return true;
  } catch { return false; }
}

export function updateReading(
  article: Pick<ReadingEntry, "path" | "title" | "section">,
  changes: Partial<Pick<ReadingEntry, "saved" | "position">>,
) {
  if (!isReadingPath(article.path)) return false;
  const entries = parseLibrary(librarySnapshot());
  const old = entries.find((entry) => entry.path === article.path);
  const next: ReadingEntry = { ...article, saved: old?.saved ?? false, position: old?.position, ...changes, updatedAt: Date.now() };
  const remaining = entries.filter((entry) => entry.path !== article.path);
  if (next.saved || next.position) remaining.unshift(next);
  // Prioritize explicit bookmarks if the device reaches the bounded history size.
  const kept = [...remaining.filter((entry) => entry.saved), ...remaining.filter((entry) => !entry.saved)].slice(0, MAX_ENTRIES);
  return commit(kept) && (!(next.saved || next.position) || kept.some((entry) => entry.path === next.path));
}

export function clearReadingHistory() {
  return commit(parseLibrary(librarySnapshot()).filter((entry) => entry.saved).map((entry) => ({ ...entry, position: undefined })));
}
