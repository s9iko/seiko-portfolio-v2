import { getImageProps, type ImageProps } from "next/image";
import type { Project, ProjectImage } from "@/content/site";

/** How wide the carousel is drawn, so the right file size is fetched. */
export const GALLERY_SIZES = "(min-width: 1152px) 670px, (min-width: 1024px) 58vw, 100vw";
export const GALLERY_SIZES_EXPANDED = "(min-width: 1152px) 1152px, 100vw";

/** What decides which file is fetched. Shared, so a file fetched ahead is the very one the carousel shows. */
export function galleryImage({ src, alt, fit = "cover" }: ProjectImage, sizes: string) {
  return {
    src,
    alt,
    sizes,
    quality: 90,
    // Whole images are served as the original file, so small interface text stays sharp.
    unoptimized: fit === "contain",
    // The height of a full page follows its file, so any page length works.
    ...(fit === "page" ? { width: 0, height: 0 } : { fill: true }),
  } satisfies ImageProps;
}

/** Held on to, so the browser keeps the files ready for the carousel. */
const fetched = new Map<string, HTMLImageElement>();

/** Fetches the first image of a case study, so it is there when the case study opens. */
export function fetchCover({ slug, gallery }: Project) {
  if (!gallery.length || fetched.has(slug)) return;
  const { props } = getImageProps(galleryImage(gallery[0], GALLERY_SIZES));
  const picture = new window.Image();
  fetched.set(slug, picture);
  picture.fetchPriority = "low";
  if (props.sizes) picture.sizes = props.sizes;
  if (props.srcSet) picture.srcset = props.srcSet;
  picture.src = props.src;
}
