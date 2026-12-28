"use client";

import { useEffect, useRef } from "react";
import { isLite } from "@/lib/graphics";

/** Screen area per star, in square pixels, and the fewest and most stars drawn. */
const AREA = 11000;
const COUNT = { min: 36, max: 110 };
/** The point the stars drift out from, as a fraction of the screen. */
const ORIGIN = { x: 0.3, y: 0.38 };
/** How far from the origin stars are born, as a fraction of the screen's diagonal. */
const SPREAD = 0.32;
/** Depth covered each second. Stars travel from 1 (far) to NEAR. */
const SPEED = 0.006;
const NEAR = 0.12;
/** The sky moves so slowly that more frames than this would not be seen. In milliseconds. */
const FRAME = 1000 / 30;
const MAX_RATIO = 2;
const COLOR = "#f0f0f0";

type Star = { x: number; y: number; z: number; size: number; light: number; phase: number; pace: number };

function place(star: Star) {
  // Even over a disc, so the sky has no corners.
  const angle = Math.random() * Math.PI * 2;
  const distance = Math.sqrt(Math.random()) * SPREAD;
  star.x = Math.cos(angle) * distance;
  star.y = Math.sin(angle) * distance;
  star.z = 1;
  star.size = 0.45 + Math.random() ** 2 * 0.5;
  star.light = 0.45 + Math.random() * 0.45;
  star.phase = Math.random() * Math.PI * 2;
  star.pace = 0.3 + Math.random() * 0.7;
  return star;
}

/** A soft halo, drawn once and stamped behind the nearest stars. */
function createHalo() {
  const halo = document.createElement("canvas");
  halo.width = halo.height = 64;
  const context = halo.getContext("2d")!;
  const gradient = context.createRadialGradient(32, 32, 0, 32, 32, 32);
  gradient.addColorStop(0, "rgb(240 240 240 / 0.3)");
  gradient.addColorStop(1, "rgb(240 240 240 / 0)");
  context.fillStyle = gradient;
  context.fillRect(0, 0, 64, 64);
  return halo;
}

function createSky(canvas: HTMLCanvasElement) {
  const context = canvas.getContext("2d");
  if (!context) return null;

  const halo = createHalo();
  const stars: Star[] = [];
  let width = 1;
  let height = 1;
  let diagonal = 1;
  let ratio = 1;
  let time = 0;
  let last = 0;
  let request = 0;

  const advance = (seconds: number) => {
    time += seconds;
    for (const star of stars) {
      star.z -= SPEED * seconds;
      const x = ORIGIN.x * width + (star.x * diagonal) / star.z;
      const y = ORIGIN.y * height + (star.y * diagonal) / star.z;
      if (star.z < NEAR || x < -20 || y < -20 || x > width + 20 || y > height + 20) place(star);
    }
  };

  const draw = () => {
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    context.clearRect(0, 0, width, height);
    context.fillStyle = COLOR;
    for (const star of stars) {
      const x = ORIGIN.x * width + (star.x * diagonal) / star.z;
      const y = ORIGIN.y * height + (star.y * diagonal) / star.z;
      const radius = Math.min(4.5, star.size / star.z);
      const born = Math.min(1, (1 - star.z) / 0.04);
      context.globalAlpha = born * star.light * (0.75 + 0.25 * Math.sin(time * star.pace + star.phase));
      if (radius > 1.8) context.drawImage(halo, x - radius * 4, y - radius * 4, radius * 8, radius * 8);
      context.beginPath();
      context.arc(x, y, radius, 0, Math.PI * 2);
      context.fill();
    }
  };

  const tick = (now: number) => {
    request = requestAnimationFrame(tick);
    // A little early is fine: it keeps an even beat on screens of any refresh rate.
    if (now - last < FRAME - 4) return;
    const seconds = Math.min(0.1, (now - last) / 1000);
    last = now;
    // An open case study blurs what is behind it, so a moving sky would cost a full blur every frame.
    if (document.querySelector("dialog[open]")) return;
    advance(seconds);
    draw();
  };

  return {
    resize() {
      width = canvas.clientWidth || 1;
      height = canvas.clientHeight || 1;
      diagonal = Math.hypot(width, height);
      ratio = Math.min(MAX_RATIO, window.devicePixelRatio || 1);
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);

      const count = Math.round(Math.min(COUNT.max, Math.max(COUNT.min, (width * height) / AREA)));
      const first = stars.length === 0;
      while (stars.length < count) {
        const star = place({} as Star);
        star.z = NEAR + Math.random() * (1 - NEAR);
        stars.push(star);
      }
      stars.length = count;
      // Settle the sky, so it opens as it will go on.
      if (first) for (let i = 0; i < 150; i++) advance(1);
      draw();
    },
    start() {
      if (!request) request = requestAnimationFrame(tick);
    },
    stop() {
      cancelAnimationFrame(request);
      request = 0;
    },
  };
}

/**
 * A sparse night sky fixed behind the page. Like the fog, it drifts whether or not motion is reduced.
 * It rests while the hero covers it, while a case study is open, and without a graphics card.
 */
export function Stars() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const sky = createSky(canvas);
    if (!sky) return;

    const resize = new ResizeObserver(() => sky.resize());
    resize.observe(canvas);

    let covered: IntersectionObserver | undefined;
    if (!isLite()) {
      // The hero hides the whole sky until the section after it comes into view.
      // Looked up beside the canvas, as Next.js keeps visited pages hidden in the document.
      const hero = canvas.nextElementSibling;
      const next = hero?.id === "top" && hero.nextElementSibling;
      if (next) {
        covered = new IntersectionObserver(
          ([entry]) => {
            if (entry.isIntersecting) sky.start();
            else sky.stop();
          },
          // Reaches far above the screen, so a jump right past that section still counts.
          { rootMargin: "1000000px 0px 10% 0px" },
        );
        covered.observe(next);
      } else {
        sky.start();
      }
    }

    return () => {
      resize.disconnect();
      covered?.disconnect();
      sky.stop();
    };
  }, []);

  // As tall as the largest viewport, so a phone's collapsing address bar never resizes it.
  return <canvas ref={ref} aria-hidden className="pointer-events-none fixed inset-x-0 top-0 -z-10 h-lvh w-full" />;
}
