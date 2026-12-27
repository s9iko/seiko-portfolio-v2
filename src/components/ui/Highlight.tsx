"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { motion } from "motion/react";

type Box = { x: number; y: number; width: number; height: number };

/**
 * The highlight that glides to whichever item is current. Place it first inside a `relative` container,
 * and give each item a `data-item`.
 *
 * It is one element positioned within that container, never within the page, so scrolling or changing
 * page cannot carry it outside.
 */
export function Highlight({ item }: { item: string | null }) {
  const highlight = useRef<HTMLSpanElement>(null);
  const [box, setBox] = useState<Box | null>(null);

  useLayoutEffect(() => {
    const container = highlight.current?.parentElement;
    if (!container) return;

    const measure = () => {
      // Looked up each time, as a link can be replaced when the page changes.
      const target = container.querySelector<HTMLElement>(`[data-item="${item}"]`);
      if (!target) return;
      setBox({ x: target.offsetLeft, y: target.offsetTop, width: target.offsetWidth, height: target.offsetHeight });
    };
    measure();

    // Labels change size when fonts load and at each breakpoint.
    const resize = new ResizeObserver(measure);
    resize.observe(container);
    return () => resize.disconnect();
  }, [item]);

  return (
    <span ref={highlight} aria-hidden className="pointer-events-none absolute inset-0">
      {box && item !== null && (
        <motion.span
          className="nav-highlight absolute top-0 left-0 rounded-full"
          initial={false}
          animate={box}
          // Settles without overshooting, so it stays inside at either end.
          transition={{ type: "spring", stiffness: 380, damping: 40, mass: 0.9 }}
        />
      )}
    </span>
  );
}
