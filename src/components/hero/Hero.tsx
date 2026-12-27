"use client";

import { useRef } from "react";
import { preload } from "react-dom";
import { site } from "@/content/site";
import { gsap, MOTION_OK, useGSAP } from "@/lib/gsap";
import { isLite } from "@/lib/graphics";
import { createFilm } from "./film";
import { CAMERA, DOORS } from "./gate";
import { createScene, FIGURE, type SceneState } from "./scene";

/** Longest the intro waits for the scene, in milliseconds, so a slow image never holds back the name. */
const PATIENCE = 600;

export function Hero() {
  // Fetched with the page, not after its scripts, so the gate can light at once.
  preload(FIGURE, { as: "image", fetchPriority: "high" });

  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const name = useRef<HTMLHeadingElement>(null);

  useGSAP(
    () => {
      const section = root.current!;
      const state: SceneState = { intro: 0, open: 0, travel: 0, scroll: 0, look: 0 };

      let markReady!: () => void;
      const ready = new Promise<void>((resolve) => (markReady = resolve));
      const patience = setTimeout(markReady, PATIENCE);
      // The gate itself shows only once it is complete, however long that takes.
      const onScene = () => {
        if (canvas.current) canvas.current.dataset.ready = "";
        markReady();
      };

      // Each half of the name is fixed to its door leaf.
      const scene = (isLite() ? createFilm : createScene)(
        canvas.current!,
        state,
        ({ scale, shift }) => {
          name.current?.style.setProperty("--door-scale", scale.toFixed(4));
          name.current?.style.setProperty("--door-shift", `${shift.toFixed(2)}px`);
        },
        onScene,
      );
      if (!scene) {
        canvas.current!.parentElement!.dataset.fallback = "";
        markReady();
      }

      const resize = new ResizeObserver(() => scene?.resize());
      resize.observe(canvas.current!);

      // The entrance is the same for everyone: a short fade, with nothing moving across the screen.
      let still = false;
      const intro = gsap.timeline({ paused: true }).to(
        state,
        {
          intro: 1,
          duration: 0.6,
          ease: "power2.out",
          // The filmed gate does not run with reduced motion, so each step is drawn here.
          onUpdate: () => {
            if (still) scene?.draw();
          },
        },
        0,
      );
      // The light reaches the letters nearest the seam first.
      gsap.utils.toArray<HTMLElement>("[data-word]").forEach((word, index) => {
        intro.fromTo(
          word.querySelectorAll("[data-letter]"),
          { opacity: 0 },
          {
            opacity: 1,
            duration: 0.4,
            ease: "power3.out",
            stagger: { each: 0.02, from: index ? "start" : "end" },
          },
          0,
        );
      });
      intro.fromTo("[data-detail]", { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.35, stagger: 0.04 }, 0.15);

      let active = true;
      ready.then(() => {
        if (!active) return;
        // Arriving mid-page or scrolling early should never wait for the intro.
        if (window.scrollY > 40) intro.progress(1);
        else intro.play();
        // The navbar arrives with the name.
        document.documentElement.classList.add("entered");
      });

      const media = gsap.matchMedia();

      /** Renders the gate while it is on screen, once the intro may begin. Returns how to stop. */
      const run = () => {
        const visible = new IntersectionObserver(([entry]) =>
          entry.isIntersecting ? scene?.start() : scene?.stop(),
        );
        let running = true;
        ready.then(() => {
          if (running) visible.observe(section);
        });
        return () => {
          running = false;
          visible.disconnect();
          scene?.stop();
        };
      };

      // The haze drifts, but the doors and the camera hold: no scroll sequence, and no following the pointer.
      media.add("(prefers-reduced-motion: reduce)", () => {
        if (!isLite()) return run();
        // The film has no haze to move, and its scroll frames are not needed.
        still = true;
        scene?.draw();
        return () => {
          still = false;
        };
      });

      media.add(MOTION_OK, () => {
        const stop = run();

        const onPointer = (event: PointerEvent) => {
          if (event.pointerType === "mouse") {
            state.look = (event.clientX / window.innerWidth) * 2 - 1;
          }
        };
        window.addEventListener("pointermove", onPointer, { passive: true });

        const scroll = gsap
          .timeline({
            defaults: { ease: "none" },
            scrollTrigger: {
              trigger: section,
              start: "top top",
              end: "bottom bottom",
              scrub: 0.6,
              onUpdate: () => {
                if (intro.isActive()) intro.timeScale(3);
              },
            },
          })
          .to("[data-details]", { opacity: 0, duration: 0.14 }, 0)
          .to(state, { scroll: 1, duration: 1 }, 0)
          .to(state, { open: 1, duration: DOORS.duration, ease: DOORS.ease }, DOORS.at)
          .to(state, { travel: 1, duration: CAMERA.duration, ease: CAMERA.ease }, CAMERA.at)
          .to(name.current, { opacity: 0, duration: 0.14 }, 0.52)
          .to("[data-dark]", { opacity: 1, duration: 0.3, ease: "power1.in" }, 0.7);

        return () => {
          stop();
          state.look = 0;
          window.removeEventListener("pointermove", onPointer);
          scroll.kill();
        };
      });

      return () => {
        active = false;
        clearTimeout(patience);
        resize.disconnect();
      };
    },
    { scope: root },
  );

  const [first, last] = site.name.toUpperCase().split(" ");

  return (
    <section ref={root} id="top" aria-label="Introduction" className="relative motion-safe:h-[190svh]">
      <div className="hero-backdrop sticky top-0 h-svh overflow-hidden">
        <canvas ref={canvas} aria-hidden className="absolute inset-0 size-full" />

        <p className="sr-only">Hello, I&rsquo;m</p>

        {/* Scales from the vanishing point, exactly as the doors do. */}
        <h1
          ref={name}
          aria-label={site.name}
          className="door-plane absolute inset-x-0 bottom-[calc(var(--horizon)+var(--name-rise))] flex flex-col items-center gap-[0.32em] display text-[8.6vw] leading-none text-bone md:flex-row md:justify-center md:gap-[0.62em] md:text-[min(3.9vw,8svh)]"
        >
          <span
            aria-hidden
            data-word
            className="door-left relative whitespace-nowrap md:flex md:flex-1 md:justify-end"
          >
            <span className="relative">
              <span
                data-details
                className="absolute bottom-full left-[0.06em] pb-[1.1em] font-sans text-base leading-none font-normal normal-case text-bone md:text-lg"
              >
                <span data-detail className="intro-hidden">
                  Hello, I&rsquo;m
                </span>
              </span>
              {[...first].map((letter, i) => (
                <span key={i} data-letter className="intro-dark inline-block">
                  {letter}
                </span>
              ))}
            </span>
          </span>
          <span aria-hidden data-word className="door-right whitespace-nowrap md:flex-1 md:text-left">
            {[...(last ?? "")].map((letter, i) => (
              <span key={i} data-letter className="intro-dark inline-block">
                {letter}
              </span>
            ))}
          </span>
        </h1>

        <div
          data-details
          className="absolute inset-x-5 bottom-7 flex justify-between gap-4 text-base text-silver md:inset-x-10 md:bottom-8"
        >
          <p data-detail className="intro-hidden">
            {site.role}
          </p>
          <p data-detail className="intro-hidden text-right">
            {site.location}
          </p>
        </div>

        <div data-dark aria-hidden className="pointer-events-none absolute inset-0 bg-void opacity-0" />
      </div>
    </section>
  );
}
