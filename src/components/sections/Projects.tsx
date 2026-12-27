"use client";

import { useRef } from "react";
import Link from "next/link";
import { buttonStyle } from "@/components/ui/button";
import { ProjectCard } from "@/components/ui/ProjectCard";
import { projects } from "@/content/site";
import { isLite } from "@/lib/graphics";
import { gsap, MOTION_OK, useGSAP } from "@/lib/gsap";

const featured = projects.filter((project) => project.featured);

/** The frames share a height, and so the width of a wide cover inside them. */
const sizes = "(min-width: 768px) 720px, 200vw";

/** Frame compositions, repeated in order if more projects are added. */
const frames = [
  "md:col-span-7",
  "md:col-span-5",
  "md:col-span-5",
  "md:col-span-7",
];

export function Projects() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const cards = gsap.utils.toArray<HTMLElement>("[data-project]");
      // Each card rises into place, the second of a row just behind the first.
      cards.forEach((card, index) => {
        gsap.from(card, {
          y: 36,
          opacity: 0,
          duration: 0.55,
          delay: (index % 2) * 0.08,
          ease: "power3.out",
          clearProps: "transform,opacity",
          scrollTrigger: { trigger: card, start: "top 92%", once: true },
        });
      });

      if (isLite()) return;
      const media = gsap.matchMedia();
      media.add(MOTION_OK, () => {
        for (const card of cards) {
          gsap.fromTo(
            card.querySelector("[data-drift]"),
            { yPercent: -5 },
            {
              yPercent: 5,
              ease: "none",
              scrollTrigger: { trigger: card, start: "top bottom", end: "bottom top", scrub: true },
            },
          );
        }
      });
    },
    { scope: root },
  );

  return (
    // Overlaps the last moments of the hero, so the page emerges as its light goes out.
    <section
      ref={root}
      aria-labelledby="projects-title"
      className="relative z-10 bg-[linear-gradient(to_bottom,transparent,var(--color-void)_24svh)] motion-safe:-mt-[24svh] motion-reduce:bg-void"
    >
      <div id="projects" className="column pt-[22svh] pb-24 md:pb-32">
        <div className="mb-10 grid gap-4 md:mb-14 md:grid-cols-12 md:items-end">
          <h2
            id="projects-title"
            className="display text-[1.6rem] md:text-[2.4rem] md:col-span-7"
          >
            My Projects
          </h2>
          <p className="max-w-[34ch] text-lg leading-relaxed text-pretty text-silver md:col-span-5">
            Here are some of the projects I&rsquo;ve built, from personal ideas to academic and
            professional work.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-12">
          {featured.map((project, index) => {
            const frame = frames[index % frames.length];
            return (
              <ProjectCard
                key={project.slug}
                project={project}
                sizes={sizes}
                eager
                className={`aspect-square md:aspect-auto md:h-[23rem] ${frame}`}
              />
            );
          })}
        </div>

        <div className="mt-10 flex justify-center md:mt-14">
          <Link href="/projects" className={buttonStyle}>
            View All Projects
          </Link>
        </div>
      </div>
    </section>
  );
}
