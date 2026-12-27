"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { MotionConfig } from "motion/react";
import { navigation, site } from "@/content/site";
import { isLite } from "@/lib/graphics";
import { Monogram } from "./Monogram";
import { Highlight } from "./Highlight";

/** Returns the id of the home page section crossing the middle of the viewport. */
function useActiveSection(onHome: boolean) {
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    if (!onHome) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const id = entry.target.id;
          setActive((current) =>
            entry.isIntersecting ? id : current === id ? null : current,
          );
        }
      },
      { rootMargin: "-50% 0px -50% 0px" },
    );
    for (const { id } of navigation) {
      const section = document.getElementById(id);
      if (section) observer.observe(section);
    }
    return () => {
      observer.disconnect();
      // Other pages highlight Projects, so coming back starts from there.
      setActive("projects");
    };
  }, [onHome]);

  return active;
}

const item =
  "relative flex h-11 items-center justify-center rounded-full transition-[color,scale] duration-300 ease-gate active:scale-[0.94] focus-visible:outline-offset-0";
const tone = (current: boolean) => (current ? "text-white" : "text-bone/90 hover:text-white");

export function Navigation() {
  const pathname = usePathname();
  const onHome = pathname === "/";
  const section = useActiveSection(onHome);
  const active = onHome ? section : pathname === "/projects" ? "projects" : null;
  // Before the first section, the page is at the hero.
  const home = onHome && active === null;
  // Sections live on the home page, so other pages have to travel there first.
  const Anchor = onHome ? "a" : Link;
  const base = onHome ? "" : "/";

  // The navbar is on every page, so it is what sets the `lite` class.
  useEffect(() => {
    isLite();
  }, []);

  // On the home page the hero brings the navbar in with its intro. Elsewhere there is nothing to wait for.
  useEffect(() => {
    if (!onHome) document.documentElement.classList.add("entered");
  }, [onHome]);

  return (
    <MotionConfig reducedMotion="user">
      <a
        href={pathname === "/projects" ? "#catalog" : `${base}#projects`}
        className="fixed top-3 left-1/2 z-[60] -translate-x-1/2 -translate-y-24 bg-bone px-5 py-2 text-void focus:translate-y-0"
      >
        Skip to projects
      </a>
      <header className="pointer-events-none fixed inset-x-0 top-[max(0.75rem,env(safe-area-inset-top))] z-50 flex justify-center px-3 md:top-6">
        <nav aria-label="Main" className="nav-bar arrive pointer-events-auto relative rounded-full p-1">
          <Highlight item={home ? "home" : active} />
          <ul className="flex items-center sm:gap-0.5">
            <li>
              <Anchor
                href={onHome ? "#top" : "/"}
                data-item="home"
                aria-label={`${site.name}, back to top`}
                aria-current={home ? "location" : undefined}
                className={`${item} w-11 ${tone(home)}`}
              >
                <Monogram className="relative w-7" />
              </Anchor>
            </li>
            {navigation.map(({ id, label }) => (
              <li key={id}>
                <Anchor
                  href={`${base}#${id}`}
                  data-item={id}
                  aria-current={active === id ? "location" : undefined}
                  className={`${item} px-2 text-[0.9rem] leading-5 font-medium whitespace-nowrap min-[360px]:px-3 sm:px-5 sm:text-base ${tone(active === id)}`}
                >
                  <span className="relative">{label}</span>
                </Anchor>
              </li>
            ))}
          </ul>
        </nav>
      </header>
    </MotionConfig>
  );
}
