import { Suspense } from "react";
import type { Metadata, Viewport } from "next";
import { Jost } from "next/font/google";
import localFont from "next/font/local";
import { Navigation } from "@/components/ui/Navigation";
import { ProjectDialog } from "@/components/ui/ProjectDialog";
import { site } from "@/content/site";
import "./globals.css";

const jost = Jost({ variable: "--font-jost", subsets: ["latin"] });
const duneRise = localFont({ variable: "--font-dune-rise", src: "../fonts/DuneRise.ttf", weight: "400" });

/** The few characters Dune Rise lacks (Ñ ñ – —), drawn to match it. */
const gateExtras = localFont({
  variable: "--font-gate-extras",
  src: "../fonts/GateExtras.ttf",
  weight: "400",
  adjustFontFallback: false,
  preload: false,
  declarations: [{ prop: "unicode-range", value: "U+D1, U+F1, U+2013-2014" }],
});

export const metadata: Metadata = {
  title: `${site.name} | ${site.role}`,
  description: site.description,
  openGraph: {
    title: `${site.name} | ${site.role}`,
    description: site.description,
    type: "website",
  },
};

export const viewport: Viewport = { themeColor: "#050505" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${jost.variable} ${duneRise.variable} ${gateExtras.variable}`}
      suppressHydrationWarning
    >
      <head>
        {/* Runs before first paint: intro start states apply only when scripts run.
            `entered` starts the navbar. The hero sets it as its intro begins; the timer is a safety net. */}
        <script
          dangerouslySetInnerHTML={{
            __html: '(function(c){c.add("js");setTimeout(function(){c.add("entered")},4000)})(document.documentElement.classList)',
          }}
        />
      </head>
      <body>
        <Navigation />
        {children}
        {/* Reads the open project from the URL, which is only known in the browser. */}
        <Suspense>
          <ProjectDialog />
        </Suspense>
      </body>
    </html>
  );
}
