import { ArrowUpRight } from "lucide-react";
import { Backdrop } from "@/components/ui/Backdrop";
import { Footer } from "@/components/ui/Footer";
import { ResumeButton } from "@/components/ui/ResumeButton";
import { SocialIcon } from "@/components/ui/SocialIcon";
import { socials, type SocialLink } from "@/content/site";

function SocialRow({ label, href, handle }: SocialLink) {
  const row = "flex min-h-14 items-center gap-4 px-5 text-base md:text-lg";
  const content = (
    <>
      <SocialIcon label={label} className="size-5 shrink-0" />
      <span>{label}</span>
      <span className="ml-auto text-base opacity-75">{handle}</span>
    </>
  );

  if (!href) return <div className={row}>{content}</div>;

  const external = !href.startsWith("mailto:");
  return (
    <a
      href={href}
      {...(external && { target: "_blank", rel: "noreferrer" })}
      className={`${row} group transition-colors duration-300 hover:bg-bone hover:text-void focus-visible:-outline-offset-2`}
    >
      {content}
      <ArrowUpRight
        aria-hidden
        strokeWidth={1.25}
        className="size-5 shrink-0 transition-transform duration-500 ease-gate group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
      />
      {external && <span className="sr-only">(opens in a new tab)</span>}
    </a>
  );
}

export function Contact() {
  return (
    <section
      id="contact"
      aria-labelledby="contact-title"
      className="relative isolate z-10 flex min-h-[85svh] flex-col justify-between bg-void"
    >
      <Backdrop src="/scenes/citadel.webp" className="origin-[100%_50%] object-[58%_50%] max-lg:opacity-40 lg:-translate-y-[4%] lg:scale-[1.09]">
        <div className="fog inset-y-[46%_8%] opacity-20" />
      </Backdrop>
      <div aria-hidden className="absolute inset-0 -z-10 bg-[linear-gradient(to_bottom,var(--color-void),transparent_18%_76%,rgb(5_5_5/0.55))]" />

      <div className="column grid gap-10 pt-32 pb-20 lg:grid-cols-12 lg:gap-6 lg:pt-44">
        <div className="lg:col-span-7">
          <h2
            id="contact-title"
            className="display text-[2rem] md:text-[2.9rem]"
          >
            Let&rsquo;s <br />
            Connect
          </h2>
          <p className="mt-5 mb-7 max-w-[34ch] text-lg leading-relaxed text-pretty text-silver">
            Feel free to reach out. I&rsquo;m always open to new opportunities and conversations.
          </p>
          <ResumeButton />
        </div>

        <ul className="glass divide-y divide-white/10 lg:col-span-5 lg:self-end">
          {socials.map((social) => (
            <li key={social.label}>
              <SocialRow {...social} />
            </li>
          ))}
        </ul>
      </div>

      <Footer />
    </section>
  );
}
