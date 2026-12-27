"use client";

import { useRef } from "react";
import { gsap, MOTION_OK, useGSAP } from "@/lib/gsap";
import { isLite } from "@/lib/graphics";
import { enter, finish, firstView, isLoading } from "@/lib/loading";

/**
 * Light spreads from the centre of the screen as the page loads, then closes to
 * a point on the line where the seam of the gate rises. Shown by the `loading` class on <html>.
 */
export function Loader() {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      // On every page, before anything is uncovered.
      isLite();
      if (!isLoading()) {
        enter();
        return;
      }

      let cancelled = false;
      const moves = window.matchMedia(MOTION_OK).matches;
      const progress = { value: 0 };

      const render = () => gsap.set("[data-light]", { scaleX: progress.value });

      const advance = (value: number, duration: number, onComplete?: () => void) =>
        gsap.to(progress, { value, duration, ease: "power2.inOut", overwrite: true, onUpdate: render, onComplete });

      const leave = () => {
        const exit = gsap.timeline({ delay: 0.2, onComplete: finish });
        if (moves) {
          exit
            .to("[data-reading]", { opacity: 0, duration: 0.5, ease: "power1.out" }, 0)
            .to("[data-line]", { scaleX: 0, duration: 0.95, ease: "power3.inOut" }, 0);
        }
        // The gate starts to light while still covered, so there is no pause in the dark.
        exit
          .call(enter, undefined, 0)
          .to(root.current, { opacity: 0, duration: 0.9, ease: "power1.inOut" }, moves ? 0.75 : 0);
      };

      // Dune Rise only: the word waits for its typeface rather than swapping into it.
      document.fonts.ready.then(() => {
        if (!cancelled) gsap.to("[data-reading]", { opacity: 1, duration: 0.6, ease: "power1.out" });
      });

      const assets = firstView();
      let loaded = 0;
      advance(0.2, 0.8);
      for (const asset of assets) {
        asset.then(() => {
          if (cancelled) return;
          loaded += 1;
          if (loaded === assets.length) advance(1, 1.2, leave);
          else advance(0.2 + (0.7 * loaded) / assets.length, 0.9);
        });
      }

      return () => {
        cancelled = true;
      };
    },
    { scope: root },
  );

  return (
    <div ref={root} role="status" aria-label="Loading" className="loader fixed inset-0 z-[70] bg-void">
      {/* The left padding balances the tracking after the last letter. */}
      <div aria-hidden className="flex h-full flex-col items-center justify-center gap-6">
        <p data-reading className="display pl-[0.4em] text-base leading-none tracking-[0.4em] text-bone opacity-0">
          Loading
        </p>
        <div data-line className="h-px w-[min(18rem,60vw)] bg-graphite">
          <div data-light className="h-px bg-bone" style={{ transform: "scaleX(0)" }} />
        </div>
      </div>
    </div>
  );
}
