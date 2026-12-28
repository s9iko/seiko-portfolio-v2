import Image from "next/image";
import type { ReactNode } from "react";

type BackdropProps = {
  src: string;
  /** Focal point and any extra image styling. */
  className?: string;
  /** A `mask-*` class that fades the scene into the stars around it. */
  fade?: string;
  /** Atmosphere layered over the image, such as `.fog` or `.glow`. Moves with it. */
  children?: ReactNode;
};

/** A decorative full-bleed scene. Drifts slowly when a parent animates [data-backdrop]. */
export function Backdrop({ src, className = "", fade = "", children }: BackdropProps) {
  return (
    <div aria-hidden className={`absolute inset-0 -z-10 overflow-hidden bg-void ${fade}`}>
      <div data-backdrop className="absolute inset-x-0 -inset-y-[7%]">
        <Image src={src} alt="" fill sizes="100vw" quality={90} className={`object-cover ${className}`} />
        {children}
      </div>
    </div>
  );
}
