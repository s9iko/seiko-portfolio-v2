"use client";

import { useRef, useState } from "react";
import { flushSync } from "react-dom";
import { MotionConfig, motion } from "motion/react";
import { buttonStyle } from "@/components/ui/button";
import { Highlight } from "@/components/ui/Highlight";
import { ProjectCard } from "@/components/ui/ProjectCard";
import { projects } from "@/content/site";

/** Projects shown at first, and added by each press of the button. Fills rows of two and three. */
const BATCH = 12;
const ALL = "All";
const categories = [ALL, ...new Set(projects.map((project) => project.category))];

export function Catalog() {
  const grid = useRef<HTMLUListElement>(null);
  const [category, setCategory] = useState(ALL);
  const [limit, setLimit] = useState(BATCH);

  const matches = category === ALL ? projects : projects.filter((project) => project.category === category);
  const visible = matches.slice(0, limit);

  const showMore = () => {
    flushSync(() => setLimit(limit + BATCH));
    // Carry on from the first new project, as the button may be gone.
    grid.current?.children[limit]?.querySelector("a")?.focus({ preventScroll: true });
  };

  return (
    <section id="catalog" aria-label="Project catalog" className="column scroll-mt-28 pt-4 pb-24 md:pb-32">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-x-6 gap-y-4">
        {categories.length > 2 && (
          <MotionConfig reducedMotion="user">
            <motion.div
              layoutScroll
              role="group"
              aria-label="Filter by type"
              className="nav-bar flex max-w-full [scrollbar-width:none] overflow-x-auto rounded-full p-1"
            >
              {categories.map((name) => (
                <button
                  key={name}
                  type="button"
                  aria-pressed={category === name}
                  onClick={() => {
                    setCategory(name);
                    setLimit(BATCH);
                  }}
                  className={`relative flex h-11 shrink-0 cursor-pointer items-center rounded-full px-4 text-[0.9rem] font-medium whitespace-nowrap transition-colors duration-300 focus-visible:-outline-offset-2 sm:px-5 sm:text-base ${category === name ? "text-white" : "text-bone/90 hover:text-white"}`}
                >
                  {category === name && <Highlight layoutId="catalog-highlight" />}
                  <span className="relative">{name}</span>
                </button>
              ))}
            </motion.div>
          </MotionConfig>
        )}
        <p aria-live="polite" className="text-base text-silver">
          {visible.length < matches.length
            ? `Showing ${visible.length} of ${matches.length} projects`
            : `${matches.length} ${matches.length === 1 ? "project" : "projects"}`}
        </p>
      </div>

      <ul ref={grid} className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {visible.map((project) => (
          <li key={project.slug} className="part">
            <ProjectCard
              project={project}
              sizes="(min-width: 1152px) 850px, (min-width: 1024px) 76vw, (min-width: 768px) 90vw, 200vw"
              className="aspect-square h-full w-full lg:aspect-[4/5]"
            />
          </li>
        ))}
      </ul>

      {visible.length < matches.length && (
        <div className="mt-10 flex justify-center md:mt-14">
          <button type="button" onClick={showMore} className={buttonStyle}>
            Show More Projects
          </button>
        </div>
      )}
    </section>
  );
}
