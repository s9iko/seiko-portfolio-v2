"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { Download } from "lucide-react";
import { site } from "@/content/site";
import { buttonStyle } from "./button";

/** Downloads the file set in `site.resume`, or says so when there is none yet. */
export function ResumeButton() {
  const [notice, setNotice] = useState(false);

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(false), 2600);
    return () => clearTimeout(timer);
  }, [notice]);

  if (site.resume) {
    return (
      <a href={site.resume} download className={buttonStyle}>
        <Download aria-hidden strokeWidth={1.5} className="size-5" />
        Download Resume
      </a>
    );
  }

  return (
    <MotionConfig reducedMotion="user">
      <button type="button" onClick={() => setNotice(true)} className={buttonStyle}>
        <span aria-live="polite">
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={notice ? "notice" : "label"}
              className="flex items-center gap-3"
              initial={{ y: 18, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -18, opacity: 0 }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            >
              {notice ? (
                "Resume coming soon"
              ) : (
                <>
                  <Download aria-hidden strokeWidth={1.5} className="size-5" />
                  Download Resume
                </>
              )}
            </motion.span>
          </AnimatePresence>
        </span>
      </button>
    </MotionConfig>
  );
}
