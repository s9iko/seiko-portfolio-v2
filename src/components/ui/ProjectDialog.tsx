"use client";

import { useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import { ArrowUpRight, X } from "lucide-react";
import { projects, type Project } from "@/content/site";
import { closeProject, enterPage, shownProject, subscribe } from "@/lib/project-url";
import { buttonStyle } from "./button";
import { Carousel } from "./Carousel";

function ExternalLink({ href, children }: { href: string; children: string }) {
  return (
    <a href={href} target="_blank" rel="noreferrer" className={buttonStyle}>
      {children}
      <ArrowUpRight aria-hidden strokeWidth={1.5} className="size-5" />
      <span className="sr-only">(opens in a new tab)</span>
    </a>
  );
}

function CaseStudy({ project }: { project: Project }) {
  const { title, description, category, year, role, gallery, caseStudy, href, repository } = project;
  // On wide screens the images can take over the whole panel, for a closer look.
  const [expanded, setExpanded] = useState(false);
  // Whole screenshots are wide, so a tall frame would only surround them with space.
  const wholeImages = gallery.every(({ fit }) => fit === "contain");
  const facts = [
    { term: "Role", detail: role },
    { term: "Year", detail: year },
    { term: "Type", detail: category },
  ].filter(({ detail }) => detail);

  return (
    // One scroll on narrow screens. On wide ones the images stay put while the text scrolls.
    <div className="h-full overflow-y-auto overscroll-contain lg:grid lg:grid-cols-12 lg:overflow-hidden">
      <Carousel
        images={gallery}
        label={`${title} images`}
        expanded={expanded}
        onExpand={setExpanded}
        className={`${wholeImages ? "aspect-[4/3]" : "aspect-[4/5]"} max-h-[62svh] w-full lg:aspect-auto lg:h-full lg:max-h-none ${expanded ? "lg:col-span-12" : "lg:col-span-7"}`}
      />

      <div
        tabIndex={0}
        role="region"
        aria-labelledby="project-dialog-title"
        className={`px-5 py-8 focus-visible:-outline-offset-4 md:px-8 lg:col-span-5 lg:overflow-y-auto lg:overscroll-contain lg:py-10 ${expanded ? "lg:hidden" : ""}`}
      >
        <h2 id="project-dialog-title" className="display text-[1.6rem] text-balance lg:pr-12">
          {title}
        </h2>
        <p className="mt-4 text-lg leading-relaxed text-pretty text-silver">{description}</p>

        <dl className="mt-8 divide-y divide-white/10 border-y border-white/10">
          {facts.map(({ term, detail }) => (
            <div key={term} className="grid grid-cols-[6.5rem_1fr] gap-4 py-3 text-base">
              <dt className="text-silver">{term}</dt>
              <dd>{detail}</dd>
            </div>
          ))}
        </dl>

        {caseStudy.map(({ heading, body, points }) => (
          <section key={heading} className="mt-8">
            <h3 className="text-xl leading-snug">{heading}</h3>
            {body && (
              <p className="mt-2 max-w-[60ch] text-base leading-relaxed text-pretty text-bone/90">{body}</p>
            )}
            {points && (
              <dl className="mt-3 max-w-[60ch] space-y-3 text-base leading-relaxed">
                {points.map(({ label, text }) => (
                  <div key={label}>
                    <dt>{label}</dt>
                    <dd className="text-pretty text-silver">{text}</dd>
                  </div>
                ))}
              </dl>
            )}
          </section>
        ))}

        {(href || repository) && (
          <div className="mt-10 flex flex-wrap gap-3">
            {href && <ExternalLink href={href}>Visit Project</ExternalLink>}
            {repository && <ExternalLink href={repository}>View Code</ExternalLink>}
          </div>
        )}
      </div>
    </div>
  );
}

/** Shows the case study named in the URL. Mounted once, in the layout, for every page. */
export function ProjectDialog() {
  const dialog = useRef<HTMLDialogElement>(null);
  const pathname = usePathname();
  useLayoutEffect(() => enterPage(pathname), [pathname]);

  // The server never knows of an open case study, as only the browser reads the URL.
  const slug = useSyncExternalStore(subscribe, shownProject, () => null);
  const project = projects.find((entry) => entry.slug === slug);

  // Keeps the last project in place while the dialog closes over it.
  const [shown, setShown] = useState(project);
  if (project && project !== shown) setShown(project);

  // The dialog only ever follows the open project. Every way out changes that, never the dialog itself.
  useLayoutEffect(() => {
    if (!project) dialog.current?.close();
    else if (!dialog.current?.open) dialog.current?.showModal();
  }, [project]);

  return (
    <dialog
      ref={dialog}
      aria-labelledby="project-dialog-title"
      // Escape.
      onCancel={(event) => {
        event.preventDefault();
        closeProject();
      }}
      // Browsers may close it regardless. They report it late, when another project may already be open.
      onClose={(event) => {
        if (!event.currentTarget.open) closeProject();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) closeProject();
      }}
      className="gate-dialog fixed inset-0 size-full max-h-none max-w-none items-center justify-center bg-transparent text-bone open:flex md:p-8"
    >
      {shown && (
        <div className="gate-panel grain relative size-full max-w-[72rem] border-t-[6px] border-graphite bg-charcoal lg:h-[min(44rem,100%)]">
          <button
            type="button"
            aria-label="Close"
            onClick={closeProject}
            className="nav-bar absolute top-3 right-3 z-10 flex size-11 cursor-pointer items-center justify-center rounded-full text-bone transition-[color,scale] duration-300 ease-gate hover:text-white active:scale-[0.94] focus-visible:outline-offset-0"
          >
            <X aria-hidden strokeWidth={1.5} className="size-5" />
          </button>
          <CaseStudy key={shown.slug} project={shown} />
        </div>
      )}
    </dialog>
  );
}
