import logo from "../../../brand/vt-line-mark-small.svg";

/** The Dune line VT logo. Used as a mask, so it takes the colour of the text around it. */
export function Monogram({ className = "" }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={`block aspect-[182/104] bg-current ${className}`}
      style={{ mask: `url("${logo.src}") center / contain no-repeat` }}
    />
  );
}
