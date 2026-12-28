/**
 * Reads a Tech Content article out of its HTML file, at build time: the parts of its
 * header, its body with an anchor on every heading, and the contents list made from them.
 */
import { getPageContent, type SiteContentKey } from "@/lib/site-content";
import type { ContentsItem } from "./reading";

const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', "#39": "'", nbsp: " " };

const textOf = (html: string) =>
  html
    .replace(/<[^>]+>/g, "")
    .replace(/&(#?\w+);/g, (entity, name: string) => ENTITIES[name] ?? entity)
    .replace(/\s+/g, " ")
    .trim();

/** The same anchors the page's script used to add, so links made with them still work. */
const headingId = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

const attribute = (text: string) => text.replace(/&/g, "&amp;").replace(/"/g, "&quot;");

/** A static table with the roles and labels that `DataTable` writes, so both look and read the same. */
function table(html: string, name: string) {
  const columns = [...html.matchAll(/<th\b[^>]*>([\s\S]*?)<\/th>/g)].map((match) => textOf(match[1]));
  return html
    .replace(/<table\b[^>]*>/, `<table class="hub-data" role="table" aria-label="${attribute(name)}">`)
    .replace(/<(thead|tbody)>/g, '<$1 role="rowgroup">')
    .replace(/<tr>([\s\S]*?)<\/tr>/g, (_, cells: string) => {
      let column = 0;
      const labelled = cells
        .replace(/<th scope="col">/g, '<th scope="col" role="columnheader">')
        .replace(/<td>([\s\S]*?)<\/td>/g, (_cell, content: string) => {
          const label = columns[column];
          column += 1;
          return column === 1
            ? `<th scope="row" role="rowheader">${content}</th>`
            : `<td role="cell" data-label="${attribute(label)}">${content}</td>`;
        });
      return `<tr role="row">${labelled}</tr>`;
    });
}

export function readArticle(slug: string) {
  const html = getPageContent(slug as SiteContentKey);
  const part = (pattern: RegExp) => html.match(pattern)?.[1] ?? "";
  const list = (name: string) => [...part(new RegExp(`<ul class="${name}">([\\s\\S]*?)</ul>`)).matchAll(/<li>([\s\S]*?)<\/li>/g)].map((match) => textOf(match[1]));

  const headings: ContentsItem[] = [];
  const body = part(/<\/header>([\s\S]*)<\/article>/)
    .replace(/<h2>([\s\S]*?)<\/h2>/g, (heading, content: string) => {
      const title = textOf(content);
      const id = headingId(title);
      headings.push({ id, title, number: headings.length + 1 });
      return `<h2 id="${id}">${content}</h2>`;
    })
    .replace(/<div class="blog-table-wrap"[^>]*aria-label="([^"]*)"[^>]*>\s*(<table[\s\S]*?<\/table>)\s*<\/div>/g, (_, name: string, content: string) =>
      table(content, textOf(name)),
    )
    .replace(/<pre class="(code-block[^"]*)">/g, (_, name: string) => {
      const output = name.includes("output");
      return `<div class="hub-code"><button type="button" class="hub-code__copy hub-needs-js" data-copy>Copy</button><pre class="${name}" tabindex="0" role="region" aria-label="${output ? "Example output" : "Code"}">`;
    })
    .replace(/<\/pre>/g, "</pre></div>");

  // The download and the note after the text bring their own anchors; they are not sections.
  const after = [...body.matchAll(/<h2 id="(download-pdf|about-ssk-ai-hub)">([\s\S]*?)<\/h2>/g)].map(
    (match): ContentsItem => ({ id: match[1], title: textOf(match[2]) }),
  );

  return {
    title: textOf(part(/<h1>([\s\S]*?)<\/h1>/)),
    dek: textOf(part(/<p class="article-dek">([\s\S]*?)<\/p>/)),
    meta: list("article-meta"),
    topics: list("article-topics"),
    facts: [...html.matchAll(/<dt>([\s\S]*?)<\/dt>\s*<dd>([\s\S]*?)<\/dd>/g)].map((match) => ({ label: textOf(match[1]), value: textOf(match[2]) })),
    contents: [...headings, ...after],
    body,
    /** Anchor of the PDF download, when the article has one. */
    download: html.includes('id="download-pdf"') ? "download-pdf" : null,
  };
}
