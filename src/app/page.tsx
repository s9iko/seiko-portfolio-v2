import { Hero } from "@/components/hero/Hero";
import { About } from "@/components/sections/About";
import { Contact } from "@/components/sections/Contact";
import { Projects } from "@/components/sections/Projects";
import { Stars } from "@/components/ui/Stars";

export default function Home() {
  return (
    <main>
      <Stars />
      <Hero />
      <Projects />
      <About />
      <Contact />
    </main>
  );
}
