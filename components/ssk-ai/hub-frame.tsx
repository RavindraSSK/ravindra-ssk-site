"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLayoutEffect, useRef, type MouseEvent, type ReactNode } from "react";
import { Search } from "lucide-react";

import { HUB_PATH, HUB_SEARCH_ID, HUB_SECTIONS } from "@/lib/ssk-ai/hub-sections";

/**
 * Wraps every hub page: one slim section bar under the site header, and the
 * `data-hub-section` attribute that gives the page its section color (ssk-hub.css).
 */
export function HubFrame({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const scroller = useRef<HTMLUListElement>(null);
  const section = HUB_SECTIONS.find(({ path }) => pathname === path || pathname.startsWith(`${path}/`));
  const items = [{ id: "home", name: "Hub home", short: "Home", path: HUB_PATH }, ...HUB_SECTIONS];

  // On a very narrow screen the bar scrolls sideways; start with the current section in view.
  useLayoutEffect(() => {
    const list = scroller.current;
    const current = list?.querySelector<HTMLElement>("[aria-current]");
    if (!list || !current) return;
    list.scrollLeft = current.offsetLeft - (list.clientWidth - current.offsetWidth) / 2;
  }, [pathname]);

  const focusSearch = (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const input = document.getElementById(HUB_SEARCH_ID);
    if (!input) return;
    event.preventDefault();
    input.focus();
  };

  return (
    <div className="hub-frame" data-hub-section={section?.id ?? "home"}>
      <nav className="hub-nav" aria-label="SSK AI Hub">
        <div className="container hub-nav__inner">
          <ul className="hub-nav__list list-reset" ref={scroller}>
            {items.map((item) => {
              const active = item.id === (section?.id ?? "home");
              return (
                <li key={item.id} data-hub-section={item.id}>
                  <Link
                    className="hub-nav__link"
                    href={item.path}
                    // "page" on the section's own page, "true" on anything inside it.
                    aria-current={active ? (pathname === item.path ? "page" : "true") : undefined}
                  >
                    <span className="hub-nav__name">{item.name}</span>
                    <span className="hub-nav__short" aria-hidden="true">
                      {item.short}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
          <Link className="hub-nav__search hub-needs-js" href={`${HUB_PATH}#${HUB_SEARCH_ID}`} onClick={focusSearch}>
            <Search size={18} aria-hidden="true" />
            <span>Search stories</span>
          </Link>
        </div>
      </nav>
      {children}
    </div>
  );
}
