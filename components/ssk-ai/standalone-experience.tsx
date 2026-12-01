"use client";

import { useCallback, useEffect, useRef } from "react";
import { bindStandaloneFrame } from "./standalone-frame";

export function StandaloneExperience({ html, title }: { html: string; title: string }) {
  const frameRef = useRef<HTMLIFrameElement>(null);
  const cleanup = useRef<(() => void) | null>(null);
  const attach = useCallback(() => {
    cleanup.current?.();
    cleanup.current = frameRef.current ? bindStandaloneFrame(frameRef.current) : null;
  }, []);
  useEffect(() => {
    // Handles a document which loaded before hydration; onLoad handles later loads.
    attach();
    return () => { cleanup.current?.(); cleanup.current = null; };
  }, [attach, html]);
  return (
    <iframe
      ref={frameRef}
      title={title}
      srcDoc={html}
      onLoad={attach}
      sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox"
      allow="clipboard-write"
      style={{ display: "block", width: "100%", height: 850, border: 0 }}
    />
  );
}
