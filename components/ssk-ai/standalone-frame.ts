/** The embedded documents are trusted, repository-owned HTML, never user input. */
export function bindStandaloneFrame(frame: HTMLIFrameElement): () => void {
  const child = frame.contentDocument;
  const win = frame.contentWindow;
  if (!child?.body || !win) return () => {};
  let active = true;
  let raf = 0;
  const measure = () => {
    raf = 0;
    if (!active || !child.body) return;
    // Measure actual body content, not documentElement.scrollHeight (which is
    // at least the current viewport height and can prevent shrinking).
    const height = Math.max(1, Math.ceil(child.body.getBoundingClientRect().height));
    if (frame.style.height !== `${height}px`) frame.style.height = `${height}px`;
  };
  const schedule = () => {
    if (active && !raf) raf = window.requestAnimationFrame(measure);
  };
  const observer = new ResizeObserver(schedule);
  observer.observe(child.body);
  // Some interactions replace descendants without changing the document root.
  const mutation = new MutationObserver(schedule);
  mutation.observe(child.body, { childList: true, subtree: true, attributes: true, characterData: true });
  window.addEventListener("resize", schedule);
  child.fonts?.ready.then(schedule).catch(() => {});
  // Leave source HTML untouched. Open source links in their own tab, and route
  // site links through the outer window rather than nesting another site shell.
  const handleLink = (event: MouseEvent) => {
    if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const target = event.target;
    if (!(target && "closest" in target) || typeof target.closest !== "function") return;
    const anchor = target.closest("a[href]") as HTMLAnchorElement | null;
    if (!anchor || anchor.hasAttribute("download")) return;
    const href = anchor.getAttribute("href");
    if (!href || href.startsWith("#")) return;
    let url: URL;
    try { url = new URL(href, window.location.href); } catch { return; }
    if (!['http:', 'https:'].includes(url.protocol)) return;
    event.preventDefault();
    if (url.origin === window.location.origin || url.hostname === "ravindrassk.com") {
      window.location.assign(`${url.pathname}${url.search}${url.hash}`);
    } else {
      window.open(url.href, "_blank", "noopener,noreferrer");
    }
  };
  child.addEventListener("click", handleLink);
  schedule();
  return () => {
    active = false;
    if (raf) window.cancelAnimationFrame(raf);
    observer.disconnect();
    mutation.disconnect();
    window.removeEventListener("resize", schedule);
    child.removeEventListener("click", handleLink);
  };
}
