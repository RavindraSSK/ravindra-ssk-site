"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { FocusEvent, KeyboardEvent, PointerEvent as ReactPointerEvent, ReactNode } from "react";
import { useEffect, useRef, useState } from "react";
import { MotionConfig, motion } from "framer-motion";
import { ArrowRight, ChevronDown, Menu, Moon, Sun, X } from "lucide-react";

import { Logo, brandName, brandRole } from "@/components/brand/logo";
import { SiteInteractions } from "@/components/site-interactions";
import { FooterVisits } from "@/components/footer-visits";

const portfolioLinks = [
  ["Projects", "/portfolio#projects", "Research systems, products, and applied builds."],
  ["Experience", "/portfolio#experience", "Timeline of roles, research, and internships."],
  ["Education", "/portfolio#education", "Degrees, scholarships, and coursework."],
  ["Skills", "/portfolio#skills", "Tooling across machine learning, software, and data."],
  ["Achievements", "/portfolio#achievements", "Awards, publications, and leadership."],
  ["Certifications", "/portfolio#certifications", "Cloud, AI, and professional credentials."],
] as const;

const exploreLinks = [
  ["Photography", "/explore/photography", "Light, geometry, and visual observation."],
  ["Fitness & Health", "/explore/fitness-health", "Discipline, training, and performance habits."],
  ["Music", "/explore/music", "Listening, discovery, and creative energy."],
] as const;

const sskAiLinks = [
  ["Tech Content", "/ssk-ai/tech-content", "Career guides, tutorials, research notes, and ML field notes."],
  ["Tech News", "/ssk-ai/tech-news", "Weekly AI editions — what changed and why."],
  ["Monthly Reviews", "/ssk-ai/monthly", "Month-in-review archive: editorial recaps and interactive replays."],
  ["Tools", "/ssk-ai/tools", "Free AI model selection, cost estimates, and retirement tracking."],
  ["Career Guides", "/ssk-ai/tech-content/us-ai-job-market-guide", "Roles, salaries, hiring paths, and AI career roadmaps."],
  ["Technical Tutorials", "/ssk-ai/tech-content/web-scraping-python", "Practical guides for building with code and data."],
  ["Research Articles", "/ssk-ai/tech-content/spatial-context-geoai", "Notes from generative AI, computer vision, and applied ML."],
  ["Machine Learning", "/ssk-ai/tech-content/grad-cam-flood-detection", "Model design, explainability, and production systems."],
] as const;

const DESKTOP_NAV_QUERY = "(min-width: 1024px)";
const DARK_QUERY = "(prefers-color-scheme: dark)";
const THEME_COLORS = { light: "#f7faff", dark: "#0f172a" } as const;

/** Applies the theme to <html> and keeps the browser bar (iOS Safari / Android Chrome) in step. */
function applyTheme(dark: boolean) {
  const root = document.documentElement;
  if (dark) root.setAttribute("data-theme", "dark");
  else root.removeAttribute("data-theme");
  document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]').forEach((meta) => {
    meta.setAttribute("content", dark ? THEME_COLORS.dark : THEME_COLORS.light);
  });
}

function readStoredTheme(): string | null {
  try {
    return window.localStorage.getItem("theme");
  } catch {
    return null;
  }
}
const HOVER_CLOSE_DELAY_MS = 160;

/**
 * A nav item with a panel of links. On narrow screens the chevron toggles the panel inside the
 * mobile menu. With `desktop`, the panel also works in the desktop bar: it opens on mouse hover
 * or from the (then visible) chevron button, and closes on Escape (focus returns to the chevron),
 * when focus leaves the item, on a pointer press outside it, or after the mouse leaves. A click on
 * the chevron pins the panel open (a hover-opened panel is pinned rather than toggled shut), and a
 * pinned panel ignores the mouse leaving until it is closed another way.
 */
function Dropdown({
  id,
  title,
  links,
  open,
  onOpenChange,
  desktop = false,
}: {
  id: string;
  title: string;
  links: readonly (readonly [string, string, string])[];
  open: boolean;
  onOpenChange: (next: boolean) => void;
  desktop?: boolean;
}) {
  const itemRef = useRef<HTMLLIElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const closeTimer = useRef<number | null>(null);
  const pinned = useRef(false);
  const panelId = `nav-menu-${id}`;

  const cancelClose = () => {
    if (closeTimer.current !== null) {
      window.clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
  };
  const isDesktopLayout = () => desktop && window.matchMedia(DESKTOP_NAV_QUERY).matches;

  useEffect(() => () => cancelClose(), []);

  useEffect(() => {
    if (!open) pinned.current = false;
  }, [open]);

  useEffect(() => {
    if (!desktop || !open) {
      return;
    }
    const onPointerDown = (event: PointerEvent) => {
      if (window.matchMedia(DESKTOP_NAV_QUERY).matches && !itemRef.current?.contains(event.target as Node)) {
        onOpenChange(false);
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [desktop, open, onOpenChange]);

  const onPointerEnter = (event: ReactPointerEvent<HTMLLIElement>) => {
    if (event.pointerType !== "mouse" || !isDesktopLayout()) return;
    cancelClose();
    if (!open) onOpenChange(true);
  };
  const onPointerLeave = (event: ReactPointerEvent<HTMLLIElement>) => {
    if (event.pointerType !== "mouse" || !isDesktopLayout() || pinned.current) return;
    cancelClose();
    closeTimer.current = window.setTimeout(() => onOpenChange(false), HOVER_CLOSE_DELAY_MS);
  };
  const onKeyDown = (event: KeyboardEvent<HTMLLIElement>) => {
    if (event.key !== "Escape" || !open || !desktop) return;
    event.stopPropagation();
    onOpenChange(false);
    toggleRef.current?.focus();
  };
  const onBlur = (event: FocusEvent<HTMLLIElement>) => {
    if (!open || !isDesktopLayout()) return;
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) onOpenChange(false);
  };

  return (
    <li
      ref={itemRef}
      className={`nav-item nav-item--has-menu${desktop ? " nav-item--desktop-menu" : ""}${open ? " is-open" : ""}`}
      onPointerEnter={desktop ? onPointerEnter : undefined}
      onPointerLeave={desktop ? onPointerLeave : undefined}
      onKeyDown={desktop ? onKeyDown : undefined}
      onBlur={desktop ? onBlur : undefined}
    >
      <div className="nav-link-group">
        <Link className="nav-link" href={`/${id}`}>{title}</Link>
        <button
          ref={toggleRef}
          className="nav-expand"
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          aria-label={`Toggle ${title.toLowerCase()} menu`}
          onClick={() => {
            cancelClose();
            if (desktop && open && !pinned.current && window.matchMedia(DESKTOP_NAV_QUERY).matches) {
              pinned.current = true;
              return;
            }
            pinned.current = !open;
            onOpenChange(!open);
          }}
        >
          <ChevronDown size={16} aria-hidden="true" />
        </button>
      </div>
      <div className="nav-dropdown" id={panelId}>
        <div className="nav-dropdown__panel">
          <p className="nav-dropdown__title">{title}</p>
          <div className="nav-dropdown__grid">
            {links.map(([label, href, copy]) => (
              <Link className="nav-dropdown__item" href={href} key={href}>
                <p className="nav-dropdown__item-title">{label}<ArrowRight size={15} aria-hidden="true" /></p>
                <p className="nav-dropdown__item-copy">{copy}</p>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </li>
  );
}

export function SiteChrome({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropdown, setDropdown] = useState<string | null>(null);
  const menuState = (key: string) => ({
    open: dropdown === key,
    onOpenChange: (next: boolean) => setDropdown((current) => (next ? key : current === key ? null : current)),
  });
  const [dark, setDark] = useState(false);
  const [themeReady, setThemeReady] = useState(false);

  useEffect(() => {
    const isDark = document.documentElement.getAttribute("data-theme") === "dark";
    requestAnimationFrame(() => {
      setDark(isDark);
      setThemeReady(true);
    });
  }, []);

  useEffect(() => {
    requestAnimationFrame(() => {
      setMobileOpen(false);
      setDropdown(null);
    });
  }, [pathname]);

  // Apply only — the choice is saved in toggleTheme, so visitors who never press the toggle
  // keep following their phone's light/dark setting.
  useEffect(() => {
    if (!themeReady) {
      return;
    }
    applyTheme(dark);
  }, [dark, themeReady]);

  // Follow the OS theme live (e.g. iOS/Android auto dark at sunset) until the visitor picks one.
  useEffect(() => {
    const media = window.matchMedia(DARK_QUERY);
    const onChange = (event: MediaQueryListEvent) => {
      if (readStoredTheme() === null) setDark(event.matches);
    };
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, []);

  const toggleTheme = () => {
    const next = !dark;
    try {
      window.localStorage.setItem("theme", next ? "dark" : "light");
    } catch {
      /* private mode — theme still switches for this visit */
    }
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const doc = document as Document & { startViewTransition?: (cb: () => void) => unknown };
    if (doc.startViewTransition && !reduceMotion) {
      doc.startViewTransition(() => {
        applyTheme(next);
        setDark(next);
      });
    } else {
      setDark(next);
    }
  };

  // Lock page scroll behind the open mobile menu.
  useEffect(() => {
    if (!mobileOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") setMobileOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      document.removeEventListener("keydown", onKey);
    };
  }, [mobileOpen]);

  useEffect(() => {
    const header = document.querySelector<HTMLElement>(".site-header");
    if (!header) {
      return;
    }

    const syncHeaderOffset = () => {
      document.documentElement.style.setProperty("--site-header-offset", `${header.offsetHeight}px`);
    };

    syncHeaderOffset();

    const observer = new ResizeObserver(syncHeaderOffset);
    observer.observe(header);
    window.addEventListener("resize", syncHeaderOffset);

    return () => {
      observer.disconnect();
      window.removeEventListener("resize", syncHeaderOffset);
    };
  }, [mobileOpen, pathname]);

  return (
    <MotionConfig reducedMotion="user">
      {mobileOpen ? <div className="nav-backdrop" aria-hidden="true" onClick={() => setMobileOpen(false)} /> : null}
      <motion.header
        className="site-header"
        role="banner"
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="container">
          <div className="site-header__inner">
            <Link className="brand" href="/" aria-label={`${brandName} home`}>
              <span className="brand__mark"><Logo /></span>
              <span className="brand__text"><span className="brand__name">{brandName}</span><span className="brand__role">{brandRole}</span></span>
            </Link>
            <button className="nav-toggle" type="button" aria-expanded={mobileOpen} aria-controls="primary-navigation" aria-label={mobileOpen ? "Close navigation" : "Open navigation"} onClick={() => setMobileOpen((value) => !value)}>{mobileOpen ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}</button>
            <nav id="primary-navigation" className={`site-nav${mobileOpen ? " is-open" : ""}`} aria-label="Primary navigation">
              <ul className="nav-list list-reset">
                <li className="nav-item"><Link className={`nav-link${pathname === "/" ? " is-active" : ""}`} href="/">Home</Link></li>
                <Dropdown id="portfolio" title="Portfolio" links={portfolioLinks} {...menuState("portfolio")} />
                <Dropdown id="explore" title="Insights" links={exploreLinks} {...menuState("explore")} />
                <Dropdown id="ssk-ai" title="SSK AI Hub" links={sskAiLinks} desktop {...menuState("ssk-ai")} />
                <li className="nav-item"><Link className={`nav-link${pathname === "/about" ? " is-active" : ""}`} href="/about">About</Link></li>
                <li className="nav-item"><Link className={`nav-link${pathname === "/contact" ? " is-active" : ""}`} href="/contact">Contact</Link></li>
              </ul>
              <div className="nav-utilities">
                <button className="theme-toggle" type="button" aria-label={dark ? "Switch to light mode" : "Switch to dark mode"} aria-pressed={dark} data-mode={dark ? "dark" : "light"} onClick={toggleTheme}>{dark ? <Moon size={17} aria-hidden="true" /> : <Sun size={17} aria-hidden="true" />}</button>
                <Link className="button button--nav" href="/contact">Say hello</Link>
              </div>
            </nav>
          </div>
        </div>
      </motion.header>
      <motion.div
        key={pathname}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
      >
        {children}
      </motion.div>
      <motion.footer
        className="site-footer"
        role="contentinfo"
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.5 }}
      >
        <div className="container"><div className="site-footer__inner">
          <div className="site-footer__brand">
            <Link className="site-footer__brand-link" href="/" aria-label={`${brandName} home`}>
              <span className="site-footer__mark"><Logo size={40} /></span>
              <span className="brand__name">{brandName}</span>
            </Link>
            <p className="site-footer__copy">{brandRole} | St. Louis, MO</p>
            <p className="site-footer__legal">© {new Date().getFullYear()} {brandName}. All rights reserved.</p>
          </div>
          <div className="social-links"><a className="icon-link" href="https://ravindrassk.com">Website</a><a className="icon-link" href="mailto:ravindrassk1304@gmail.com">Email</a><a className="icon-link" href="https://github.com/RavindraSSK" target="_blank" rel="noopener noreferrer">GitHub</a><a className="icon-link" href="https://www.linkedin.com/in/ravindra-ssk-medicharla-45ba44123/" target="_blank" rel="noopener noreferrer">LinkedIn</a><a className="icon-link" href="https://www.researchgate.net/profile/Ravindra-Ssk-Medicharla" target="_blank" rel="noopener noreferrer">ResearchGate</a><a className="icon-link" href="https://www.instagram.com/ravindra_ssk_m_/" target="_blank" rel="noopener noreferrer">Instagram</a></div>
        </div>
        <FooterVisits />
        </div>
      </motion.footer>
      <SiteInteractions pathname={pathname} />
    </MotionConfig>
  );
}
