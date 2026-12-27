/** Measurements and choreography of the gate, shared by the live scene, its filmed frames and the script that films them. */

/** Horizon height as a fraction of the viewport, from the bottom. Mirrored by --horizon in CSS. */
export const HORIZON = 0.27;
/** Mirrors FOCAL in the shader. */
export const FOCAL = 1.5;
/** How far the camera stands from the doors, unless the screen is very narrow. */
export const DISTANCE = 33;
export const SEAM = 0.045;
export const OPENING = 7;
export const INSIDE = 6;

/** When the doors part and the camera moves, as fractions of the hero's scroll. */
export const DOORS = { at: 0, duration: 0.72, ease: "power1.inOut" };
export const CAMERA = { at: 0.1, duration: 0.86, ease: "power2.in" };

/** The filmed gate, for browsers without a graphics card. Run scripts/film-gate.mjs after changing any of this. */
export const FILM = {
  /** Frames of the light arriving, then of the scroll through the doors. */
  intro: 14,
  scroll: 120,
  /** Pixels. As wide as an ultrawide screen; narrower ones see the middle. */
  width: 2160,
  height: 900,
};

export const frameUrl = (reel: "intro" | "scroll", index: number) =>
  `/scenes/gate/${reel}-${String(index).padStart(3, "0")}.webp`;
