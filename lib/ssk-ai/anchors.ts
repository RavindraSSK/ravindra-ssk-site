/**
 * The in-page anchor of a development in a monthly review. The page renders it and the
 * search index links to it, so both take it from here. Built from the name, not the
 * position, so links survive a reorder.
 */
export function developmentAnchor(name: string) {
  const slug = name
    .normalize("NFKD")
    .replace(/[\u0300-\u036f’']/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return `dev-${slug}`;
}
