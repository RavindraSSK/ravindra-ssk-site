"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { Check, Link2, Share2 } from "lucide-react";

import { DEFAULT_SITE_URL } from "@/lib/site-url";

/**
 * Share row for articles. On phones it leads with the native share sheet (iOS / Android);
 * everywhere it offers LinkedIn, X, WhatsApp and copy-link. `?ref=share` tags shared visits
 * so they can be told apart in analytics.
 */
const noopSubscribe = () => () => {};
const hasNativeShare = () => typeof navigator.share === "function";
const noNativeShareOnServer = () => false;

export function ShareBar({ path, title }: { path: string; title: string }) {
  const [copied, setCopied] = useState(false);
  const canNativeShare = useSyncExternalStore(noopSubscribe, hasNativeShare, noNativeShareOnServer);
  const url = `${DEFAULT_SITE_URL}${path}?ref=share`;
  const encodedUrl = encodeURIComponent(url);
  const encodedTitle = encodeURIComponent(title);

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 2000);
    return () => window.clearTimeout(timer);
  }, [copied]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
    } catch {
      window.prompt("Copy this link", url);
    }
  };

  const nativeShare = async () => {
    try {
      await navigator.share({ title, url });
    } catch {
      /* dismissed */
    }
  };

  return (
    <div className="share-bar" role="group" aria-label="Share this article">
      <span className="share-bar__label">Share</span>
      {canNativeShare ? (
        <button type="button" className="share-bar__button share-bar__button--native" onClick={nativeShare}>
          <Share2 size={16} aria-hidden="true" />
          <span>Share</span>
        </button>
      ) : null}
      <a
        className="share-bar__button"
        href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`}
        target="_blank"
        rel="noopener noreferrer"
      >
        LinkedIn
      </a>
      <a
        className="share-bar__button"
        href={`https://x.com/intent/post?url=${encodedUrl}&text=${encodedTitle}`}
        target="_blank"
        rel="noopener noreferrer"
      >
        X
      </a>
      <a
        className="share-bar__button"
        href={`https://wa.me/?text=${encodeURIComponent(`${title} ${url}`)}`}
        target="_blank"
        rel="noopener noreferrer"
      >
        WhatsApp
      </a>
      <button type="button" className="share-bar__button" onClick={copy} aria-live="polite">
        {copied ? <Check size={16} aria-hidden="true" /> : <Link2 size={16} aria-hidden="true" />}
        <span>{copied ? "Copied" : "Copy link"}</span>
      </button>
    </div>
  );
}
