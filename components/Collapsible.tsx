"use client";

import { useEffect, useState } from "react";

export const COLLAPSE_MS = 300;

// Animates its children open/closed by height. Children are not rendered
// until the first time `open` is true, then kept mounted so closing can animate.
export default function Collapsible({
  open,
  children,
}: {
  open: boolean;
  children: React.ReactNode;
}) {
  const [mounted, setMounted] = useState(open);
  if (open && !mounted) setMounted(true);

  // What the CSS currently shows; trails `open` by a couple of frames so a
  // freshly mounted body paints closed first and then transitions open.
  const [shown, setShown] = useState(open);
  // Clip only while closed or moving, so popups and hover shadows inside
  // aren't cut off at rest. animKey restarts the timer on rapid toggles.
  const [animating, setAnimating] = useState(false);
  const [animKey, setAnimKey] = useState(0);

  useEffect(() => {
    if (open === shown) return;
    let inner = 0;
    const outer = requestAnimationFrame(() => {
      inner = requestAnimationFrame(() => {
        setShown(open);
        setAnimating(true);
        setAnimKey((k) => k + 1);
      });
    });
    return () => {
      cancelAnimationFrame(outer);
      cancelAnimationFrame(inner);
    };
  }, [open, shown]);

  useEffect(() => {
    if (animKey === 0) return;
    const id = setTimeout(() => setAnimating(false), COLLAPSE_MS);
    return () => clearTimeout(id);
  }, [animKey]);

  if (!mounted) return null;

  return (
    <div
      inert={!open}
      style={{
        display: "grid",
        gridTemplateRows: shown ? "1fr" : "0fr",
        opacity: shown ? 1 : 0,
        transition: `grid-template-rows ${COLLAPSE_MS}ms ease, opacity ${COLLAPSE_MS}ms ease`,
      }}
    >
      <div className={`min-h-0 ${!shown || animating ? "overflow-hidden" : ""}`}>
        {children}
      </div>
    </div>
  );
}
