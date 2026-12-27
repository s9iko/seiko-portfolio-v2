import { gsap } from "@/lib/gsap";
import { CAMERA, DISTANCE, FILM, FOCAL, frameUrl, HORIZON, INSIDE, OPENING } from "./gate";
import type { DoorView, SceneState } from "./scene";

/** Every how many frames of the scroll are fetched before the gate is shown. The rest follow. */
const COARSE = 10;

type Reel = (HTMLImageElement | undefined)[];

const approach = gsap.parseEase(CAMERA.ease);
/** Where the camera stood when a frame of the scroll was filmed. */
const travelAt = (index: number) =>
  approach(gsap.utils.clamp(0, 1, (index / (FILM.scroll - 1) - CAMERA.at) / CAMERA.duration));

const cameraScale = (travel: number) => DISTANCE / Math.max(DISTANCE - travel * (DISTANCE + INSIDE), 1);

/**
 * Plays the gate from filmed frames, with the same controls as the live scene. Rendering the
 * shader takes a processor a third of a second a frame; this takes it a few milliseconds,
 * and nothing at all while the page is still.
 */
export function createFilm(
  canvas: HTMLCanvasElement,
  state: SceneState,
  onView: (view: DoorView) => void,
  onReady: () => void,
) {
  const context = canvas.getContext("2d", { alpha: false });
  if (!context) return null;

  const intro: Reel = [];
  const scroll: Reel = [];
  let frame = 0;
  let height = 1;
  let drawn = "";
  let complete = false;

  const load = (reel: Reel, name: "intro" | "scroll", index: number) =>
    new Promise<void>((done) => {
      const picture = new Image();
      picture.src = frameUrl(name, index);
      // Decoded ahead of time, so the first use of a frame does not stall the scroll.
      picture
        .decode()
        .then(() => {
          reel[index] = picture;
          drawn = "";
        })
        .catch(() => {})
        .finally(done);
    });

  const loadRest = async () => {
    if (complete) return;
    complete = true;
    for (let index = 0; index < FILM.scroll; index++) {
      if (!scroll[index]) await load(scroll, "scroll", index);
    }
  };

  const paint = (picture: HTMLImageElement, zoom: number, alpha: number) => {
    // Frames fill the height. Screens wider than the film stretch it slightly.
    const width = Math.max(FILM.width, canvas.width) * zoom;
    const tall = FILM.height * zoom;
    context.globalAlpha = alpha;
    context.drawImage(picture, (canvas.width - width) / 2, (canvas.height - tall) * (1 - HORIZON), width, tall);
  };

  /** Blends the two frames either side of a position between 0 and 1. */
  const show = (reel: Reel, length: number, at: number, zoomed: boolean) => {
    const place = at * (length - 1);
    let before = Math.floor(place);
    let after = Math.min(before + 1, length - 1);
    while (before > 0 && !reel[before]) before--;
    while (after < length - 1 && !reel[after]) after++;
    const first = reel[before] ?? reel[after];
    if (!first) return;
    // Each frame is enlarged to where the camera stands now, so the approach is continuous.
    const zoom = (index: number) =>
      zoomed ? Math.max(1, cameraScale(state.travel) / cameraScale(travelAt(index))) : 1;
    paint(first, reel[before] ? zoom(before) : 1, 1);
    const second = reel[after];
    const part = after > before ? (place - before) / (after - before) : 0;
    // A brief blend: long ones show every edge twice.
    const mix = gsap.utils.clamp(0, 1, (part - 0.3) / 0.4);
    if (second && mix > 0) paint(second, 1, mix);
  };

  const draw = () => {
    const now = `${state.intro.toFixed(3)} ${state.scroll.toFixed(4)}`;
    if (now === drawn) return;
    drawn = now;
    if (state.scroll > 0) {
      show(scroll, FILM.scroll, state.scroll, true);
      if (state.intro < 1) {
        context.globalAlpha = 1 - state.intro;
        context.fillStyle = "#000";
        context.fillRect(0, 0, canvas.width, canvas.height);
      }
    } else {
      show(intro, FILM.intro, state.intro, false);
    }
    onView({
      scale: cameraScale(state.travel),
      shift: (state.open * OPENING * FOCAL * height) / DISTANCE,
    });
  };

  const tick = () => {
    draw();
    frame = requestAnimationFrame(tick);
  };

  const first = Array.from({ length: FILM.intro }, (_, index) => load(intro, "intro", index));
  for (let index = 0; index < FILM.scroll; index += COARSE) first.push(load(scroll, "scroll", index));
  Promise.all(first).then(() => {
    draw();
    onReady();
  });

  return {
    resize() {
      height = canvas.clientHeight || 1;
      canvas.height = FILM.height;
      canvas.width = Math.max(1, Math.round((FILM.height * canvas.clientWidth) / height));
      drawn = "";
      draw();
    },
    draw,
    start() {
      loadRest();
      if (!frame) frame = requestAnimationFrame(tick);
    },
    stop() {
      cancelAnimationFrame(frame);
      frame = 0;
    },
  };
}
