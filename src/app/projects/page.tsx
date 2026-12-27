import type { Metadata } from "next";
import { Catalog } from "@/components/sections/Catalog";
import { Backdrop } from "@/components/ui/Backdrop";
import { Footer } from "@/components/ui/Footer";
import { site } from "@/content/site";

export const metadata: Metadata = {
  title: `All Projects | ${site.name}`,
  description: `Every project by ${site.name}, ${site.role.toLowerCase()}.`,
};

export default function ProjectsPage() {
  return (
    <>
      <main className="min-h-svh">
        <header className="relative isolate">
          <Backdrop src="/scenes/hall.webp">
            <div className="fog inset-y-[48%_6%] opacity-20" />
          </Backdrop>
          <div
            aria-hidden
            className="absolute inset-0 -z-10 bg-[linear-gradient(to_bottom,var(--color-void),transparent_28%_50%,var(--color-void))]"
          />
          <div className="column flex min-h-[52svh] flex-col justify-end pt-36 pb-10">
            <h1 className="display text-[1.6rem] md:text-[2.4rem]">All Projects</h1>
            <p className="mt-4 max-w-[34ch] text-lg leading-relaxed text-pretty text-silver">
              Everything I&rsquo;ve built so far. Select a project to read its case study.
            </p>
          </div>
        </header>
        <Catalog />
      </main>
      <Footer />
    </>
  );
}
