import { motion } from "motion/react";

/** The highlight that glides to whichever item is current. Use one `layoutId` per group. */
export function Highlight({ layoutId }: { layoutId: string }) {
  return (
    <motion.span
      aria-hidden
      layoutId={layoutId}
      className="nav-highlight absolute inset-0"
      style={{ borderRadius: 999 }}
      transition={{ type: "spring", stiffness: 380, damping: 34, mass: 0.9 }}
    />
  );
}
