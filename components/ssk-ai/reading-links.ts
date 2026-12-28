/**
 * Links inside a reading page. Following one opens the story part it points at when the
 * short version hides it, and moves keyboard focus there, so nobody ends up on the body.
 */

/** Where a heading lands under the fixed header (and the bar on narrow screens), from the top of the window. */
export const landingLine = () => parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;

/** Shows all of one story while the short version is on. */
export function openStory(story: HTMLElement) {
  story.dataset.full = "";
  story.querySelectorAll("[data-more]").forEach((part) => part.removeAttribute("hidden"));
}

function reveal(target: HTMLElement) {
  if (document.documentElement.dataset.read !== "short") return false;
  const story = target.closest("[data-more]")?.closest<HTMLElement>("[data-story]");
  if (!story || "full" in story.dataset) return false;
  openStory(story);
  return true;
}

export function focusOn(target: HTMLElement) {
  // A region takes focus on its heading, which is what a screen reader should say.
  const labelledby = target.getAttribute("aria-labelledby");
  const spot = (labelledby && document.getElementById(labelledby)) || target;
  if (!spot.matches("a[href], button, input, select, textarea, summary, [tabindex]")) spot.tabIndex = -1;
  spot.focus({ preventScroll: true });
}

function targetOf(hash: string) {
  try {
    return hash.length > 1 ? document.getElementById(decodeURIComponent(hash.slice(1))) : null;
  } catch {
    return null;
  }
}

/** On arrival, and on Back and Forward: a link into a hidden part opens it and goes there. */
export function followHash() {
  const target = targetOf(location.hash);
  if (target && reveal(target)) target.scrollIntoView({ behavior: "instant" });
}

export function onSamePageLink(event: MouseEvent) {
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const link = (event.target as Element | null)?.closest?.<HTMLAnchorElement>('a[href^="#"]');
  const target = link ? targetOf(link.hash) : null;
  if (!target) return;
  reveal(target);
  // The browser scrolls after this event; focus follows without a second jump.
  requestAnimationFrame(() => focusOn(target));
}
