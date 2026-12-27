"use client";

import { useLayoutEffect, useRef, useState, type KeyboardEvent } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, Maximize2, Minimize2 } from "lucide-react";
import type { ProjectImage } from "@/content/site";

type CarouselProps = {
  images: ProjectImage[];
  /** Names the carousel for screen readers. */
  label: string;
  className?: string;
  /** Whether the carousel has taken over its container. */
  expanded: boolean;
  onExpand: (expanded: boolean) => void;
  /** Passed to next/image so the right file size is fetched. */
  sizes: string;
};

const control =
  "flex size-11 cursor-pointer items-center justify-center rounded-full transition-colors duration-300 hover:bg-white/10 focus-visible:-outline-offset-2 aria-disabled:cursor-default aria-disabled:opacity-30 aria-disabled:hover:bg-transparent";

/** Slides on a native scroll track, so swiping and trackpads work as they do everywhere else. */
export function Carousel({ images, label, className = "", expanded, onExpand, sizes }: CarouselProps) {
  const track = useRef<HTMLUListElement>(null);
  const [index, setIndex] = useState(0);
  const last = images.length - 1;

  // Hold the current image in place when the track changes width.
  const current = useRef(0);
  useLayoutEffect(() => {
    const list = track.current;
    list?.scrollTo({ left: current.current * list.clientWidth, behavior: "instant" });
  }, [expanded]);

  const show = (next: number) => {
    const list = track.current;
    if (!list || next < 0 || next > last) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    list.scrollTo({ left: next * list.clientWidth, behavior: still ? "instant" : "smooth" });
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === "Escape" && expanded) {
      // Step back to the case study first, rather than closing it.
      event.preventDefault();
      onExpand(false);
      return;
    }
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    show(index + (event.key === "ArrowRight" ? 1 : -1));
  };

  const caption = images[index]?.caption;

  return (
    <div
      role="group"
      aria-roledescription="carousel"
      aria-label={label}
      onKeyDown={onKeyDown}
      className={`relative isolate overflow-hidden bg-obsidian ${className}`}
    >
      <ul
        ref={track}
        tabIndex={last > 0 ? 0 : undefined}
        aria-label={last > 0 ? "Images. Use the left and right arrow keys to browse." : undefined}
        onScroll={({ currentTarget: list }) => {
          current.current = Math.round(list.scrollLeft / list.clientWidth);
          setIndex(current.current);
        }}
        className="flex size-full snap-x snap-mandatory [scrollbar-width:none] overflow-x-auto overscroll-x-contain focus-visible:-outline-offset-4"
      >
        {images.map(({ src, alt, fit = "cover" }, slide) => (
          <li key={slide} aria-hidden={slide !== index} className="relative h-full w-full shrink-0 snap-center snap-always">
            {/* Whole images stop above the caption bar, so nothing is hidden behind it. */}
            {fit === "page" ? (
              <div
                role="group"
                aria-label="Full page, scroll to see it all"
                tabIndex={slide === index ? 0 : -1}
                className="absolute inset-x-0 top-0 bottom-14 [scrollbar-color:var(--color-ash)_transparent] [scrollbar-width:thin] overflow-y-auto focus-visible:-outline-offset-4"
              >
                {/* The height follows the file, so any page length works. */}
                <Image src={src} alt={alt} width={0} height={0} sizes={sizes} quality={90} className="h-auto w-full" />
              </div>
            ) : (
              <div className={`absolute inset-x-0 top-0 ${fit === "contain" ? "bottom-14" : "bottom-0"}`}>
                <Image
                  src={src}
                  alt={alt}
                  fill
                  sizes={sizes}
                  quality={90}
                  // Whole images are served as the original file, so small interface text stays sharp.
                  unoptimized={fit === "contain"}
                  className={fit === "contain" ? "object-contain" : "object-cover"}
                />
              </div>
            )}
          </li>
        ))}
      </ul>

      {images.length > 0 && (
        <div className="glass absolute inset-x-0 bottom-0 flex min-h-14 items-center gap-4 py-1.5 pr-2 pl-5">
          <p aria-live="polite" className="mr-auto text-base leading-snug text-silver">
            {last > 0 && <span className="sr-only">{`Image ${index + 1} of ${images.length}. `}</span>}
            {caption}
          </p>
          {last > 0 && (
            <div className="flex shrink-0 items-center">
              <button
                type="button"
                aria-label="Previous image"
                aria-disabled={index === 0}
                onClick={() => show(index - 1)}
                className={control}
              >
                <ChevronLeft aria-hidden strokeWidth={1.25} className="size-6" />
              </button>
              <span aria-hidden className="min-w-12 text-center text-base text-silver tabular-nums">
                {index + 1} / {images.length}
              </span>
              <button
                type="button"
                aria-label="Next image"
                aria-disabled={index === last}
                onClick={() => show(index + 1)}
                className={control}
              >
                <ChevronRight aria-hidden strokeWidth={1.25} className="size-6" />
              </button>
            </div>
          )}
          <button
            type="button"
            aria-label="Enlarge images"
            aria-pressed={expanded}
            onClick={() => onExpand(!expanded)}
            className={`${control} shrink-0 max-lg:hidden`}
          >
            {expanded ? (
              <Minimize2 aria-hidden strokeWidth={1.25} className="size-5" />
            ) : (
              <Maximize2 aria-hidden strokeWidth={1.25} className="size-5" />
            )}
          </button>
        </div>
      )}
    </div>
  );
}
