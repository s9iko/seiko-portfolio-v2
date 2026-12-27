import { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { Plus } from "lucide-react";
import type { Project } from "@/content/site";
import { fetchCover } from "@/lib/gallery";
import { openProject, projectQuery } from "@/lib/project-url";

type ProjectCardProps = {
  project: Project;
  /** Grid placement and aspect ratio. */
  className: string;
  /** Rendered image width for next/image. Wide covers are cropped, so this exceeds the card's width. */
  sizes: string;
  /** Fetch the cover with the page, rather than when it scrolls near. */
  eager?: boolean;
};

/** Opens the case study of its project. */
export function ProjectCard({ project, className, sizes, eager = false }: ProjectCardProps) {
  const { slug, title, description, tags, image, imageAlt, imagePosition } = project;
  const card = useRef<HTMLElement>(null);

  // Once the card is in view and the page is quiet, its case study is made ready to open.
  useEffect(() => {
    let wait: ReturnType<typeof setTimeout>;
    const observer = new IntersectionObserver(([entry]) => {
      clearTimeout(wait);
      if (!entry.isIntersecting) return;
      wait = setTimeout(() => {
        fetchCover(project);
        observer.disconnect();
      }, 300);
    });
    observer.observe(card.current!);
    return () => {
      clearTimeout(wait);
      observer.disconnect();
    };
  }, [project]);

  return (
    <article ref={card} data-project className={`group relative isolate overflow-hidden bg-charcoal ${className}`}>
      {/* Taller than its frame, so it can drift while the page scrolls. */}
      <div data-drift className="absolute inset-x-0 -inset-y-[8%]">
        <div className="relative size-full transition-transform duration-500 ease-gate group-hover:scale-[1.04]">
          <Image
            src={image}
            alt={imageAlt}
            fill
            sizes={sizes}
            loading={eager ? "eager" : "lazy"}
            // The card and its cover appear together, never an empty card first.
            decoding="sync"
            style={{ objectPosition: imagePosition }}
            className="object-cover"
          />
        </div>
      </div>

      {/* A plinth of smoked glass along the full base, dark enough to read over a bright screenshot. */}
      <div className="glass absolute inset-x-0 bottom-0 bg-void/75 flex flex-wrap items-baseline justify-between gap-x-5 gap-y-1 px-5 py-3.5">
        <h3 className="display flex items-start gap-3 text-base">
          <Link
            href={projectQuery(slug)}
            scroll={false}
            prefetch={false}
            onNavigate={(event) => {
              event.preventDefault();
              openProject(slug);
            }}
            // Reaches up from the plinth, past the top of the card, which crops it: the whole card is the link.
            className="after:absolute after:inset-x-0 after:-top-[200vh] after:bottom-0"
          >
            {title}
          </Link>
          <Plus
            aria-hidden
            strokeWidth={1.25}
            className="size-5 shrink-0 transition-transform duration-300 ease-gate group-hover:rotate-90"
          />
        </h3>
        <p className="order-last w-full text-base leading-snug text-silver">{description}</p>
        {tags && tags.length > 0 && (
          <ul aria-label="Technologies" className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-silver">
            {tags.map((tag, index) => (
              <li key={index}>{tag}</li>
            ))}
          </ul>
        )}
      </div>
    </article>
  );
}
