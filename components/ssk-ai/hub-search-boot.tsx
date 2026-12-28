"use client";

/**
 * Runs a line of script while the server's HTML is still being read, before the first
 * paint. The browser gets another type when React renders it later, which keeps React
 * from warning about a script it will not execute.
 */
export function BootScript({ code }: { code: string }) {
  return (
    <script
      suppressHydrationWarning
      type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
      dangerouslySetInnerHTML={{ __html: code }}
    />
  );
}

/**
 * A shared search link arrives as the plain hub page, because the page is prebuilt. This
 * marks it before the first paint, so the lead edition and the default list never show
 * and then jump away (see `data-hub-results` in ssk-hub.css). HubExplorer removes the
 * mark once the results are in.
 */
const MARK = `if(/[?&](q|topic|company|section)=[^&]/.test(location.search))document.documentElement.setAttribute("data-hub-results","")`;

export function HubSearchBoot() {
  return <BootScript code={MARK} />;
}
