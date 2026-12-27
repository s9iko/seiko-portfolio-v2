"use client";

import { Fragment, useRef } from "react";
import { Backdrop } from "@/components/ui/Backdrop";
import { about, experience, site } from "@/content/site";
import { gsap, MOTION_OK, useGSAP } from "@/lib/gsap";

export function About() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const media = gsap.matchMedia();
      media.add(MOTION_OK, () => {
        gsap.fromTo(
          "[data-backdrop]",
          { yPercent: -5 },
          {
            yPercent: 5,
            ease: "none",
            scrollTrigger: { trigger: "[data-hall]", start: "top bottom", end: "bottom top", scrub: true },
          },
        );
        // Light travels across the words at reading pace.
        gsap.fromTo(
          "[data-word]",
          { opacity: 0.25 },
          {
            opacity: 1,
            ease: "none",
            stagger: 0.1,
            scrollTrigger: { trigger: "[data-bio]", start: "top 82%", end: "bottom 58%", scrub: 0.4 },
          },
        );
        // Light runs down the timeline as it is read, and wakes each marker it reaches.
        gsap.from("[data-progress]", {
          scaleY: 0,
          ease: "none",
          scrollTrigger: { trigger: "[data-timeline]", start: "top 65%", end: "bottom 65%", scrub: 0.4 },
        });
        for (const entry of gsap.utils.toArray<HTMLElement>("[data-entry]")) {
          const marker = entry.querySelector("[data-marker]");
          gsap
            .timeline({
              defaults: { ease: "none" },
              scrollTrigger: { trigger: marker, start: "center 72%", end: "center 60%", scrub: 0.4 },
            })
            .from(entry.querySelector("[data-lit]"), { opacity: 0 }, 0)
            .from(entry.querySelectorAll("[data-reveal]"), { opacity: 0.35 }, 0);
        }
      });
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      id="about"
      aria-labelledby="about-title"
      className="relative z-10 overflow-x-clip bg-void"
    >
      <div data-hall className="relative isolate">
        <Backdrop src="/scenes/moon-hall.webp" className="object-[58%_50%]">
          <div className="glow top-[52%] left-[58%] aspect-square w-[max(34rem,48%)] -translate-1/2" />
          <div className="fog inset-y-[48%_6%] opacity-20" />
        </Backdrop>
        <div
          aria-hidden
          className="absolute inset-0 -z-10 bg-[linear-gradient(to_bottom,var(--color-void),transparent_28%_62%,var(--color-void))]"
        />

        <div className="column flex min-h-[72svh] flex-col justify-between pt-28 pb-8">
          <h2
            id="about-title"
            className="display text-[1.6rem] md:text-[2.4rem]"
          >
            About Me
          </h2>

          <div>
            <p className="text-lg">Hello, I&rsquo;m</p>
            <p className="mt-2 display text-[1.6rem] md:text-[2.4rem]">
              {site.name}
            </p>
            <p className="mt-2 text-lg text-silver">{site.role}</p>
          </div>
        </div>
      </div>

      <div
        data-bio
        className="column py-16 text-xl leading-relaxed text-pretty md:py-24 md:text-2xl md:leading-relaxed"
      >
        {about.map((paragraph) => (
          <p key={paragraph} className="max-w-[34em] not-first:mt-6">
            {paragraph.split(" ").map((word, index) => (
              <Fragment key={index}>
                <span data-word>{word}</span>{" "}
              </Fragment>
            ))}
          </p>
        ))}
      </div>

      <h3 className="column display text-[1.6rem] md:text-[2.4rem]">
        Experience
      </h3>

      <div className="column mt-8 pb-16 md:mt-10 md:pb-24">
        <div data-timeline className="relative">
          {/* The rail. It runs on a little past the last entry and fades. */}
          <div
            aria-hidden
            className="absolute top-1 -bottom-10 left-1.5 w-px -translate-x-1/2 bg-[linear-gradient(to_bottom,var(--color-graphite)_80%,transparent)] md:top-14 md:left-[11.5rem]"
          >
            <div
              data-progress
              className="size-full origin-top bg-[linear-gradient(to_bottom,var(--color-bone)_70%,transparent)] shadow-[0_0_12px_rgb(240_240_240/0.45)]"
            />
          </div>

          <ol className="space-y-10 md:space-y-6">
            {experience.map(({ organisation, period, role, points }) => (
              <li
                key={organisation}
                data-entry
                className="grid grid-cols-[0.75rem_1fr] gap-x-5 gap-y-4 md:grid-cols-[9.5rem_2rem_1fr] md:gap-x-4"
              >
                <p
                  data-reveal
                  className="col-start-2 row-start-1 text-base leading-6 text-silver md:col-start-1 md:pt-[3.1rem] md:text-right"
                >
                  {period}
                </p>
                <span
                  data-marker
                  aria-hidden
                  className="relative col-start-1 row-start-1 mt-1.5 size-3 rotate-45 border border-ash bg-void md:col-start-2 md:mt-[3.45rem] md:justify-self-center"
                >
                  <span data-lit className="absolute -inset-px bg-bone shadow-[0_0_16px_rgb(240_240_240/0.6)]" />
                </span>
                <div
                  data-reveal
                  className="grain col-start-2 border-t-[6px] border-graphite bg-charcoal px-5 py-8 shadow-[inset_0_1px_0_rgb(255_255_255/0.14)] md:col-start-3 md:row-start-1 md:px-8 md:py-10"
                >
                  <h4 className="text-xl leading-snug text-balance md:text-2xl md:leading-snug">
                    {organisation}
                  </h4>
                  <p className="mt-2 border-b border-white/10 pb-6 text-base text-silver">{role}</p>
                  <ul className="mt-6 max-w-[60ch] space-y-3 text-base leading-relaxed text-bone/90 md:text-lg md:leading-relaxed">
                    {points.map((point) => (
                      <li key={point}>{point}</li>
                    ))}
                  </ul>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
