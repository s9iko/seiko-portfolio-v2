/** Coordinates the loading screen with the hero, so the gate lights only once it can be seen. */

/** Classes on <html>: `loading` while the page is covered, `entering` while the cover lifts. */
const LOADING = "loading";
const ENTERING = "entering";

/** Longest the loader waits for slow or missing assets, in milliseconds. */
const PATIENCE = 8000;

/**
 * Runs in <head> before first paint, so the page is never seen uncovered.
 * Links straight to a case study skip the loader, and the timer lifts it if scripts fail to load.
 */
export const loadingScript = `(function(c){c.add("js");if(new URLSearchParams(location.search).has("project"))return;c.add("${LOADING}");setTimeout(function(){c.remove("${LOADING}")},${PATIENCE + 6000})})(document.documentElement.classList)`;

function signal() {
  let resolve!: () => void;
  const promise = new Promise<void>((done) => (resolve = done));
  return { promise, resolve };
}

const hero = signal();
const entrance = signal();

/** Called by the hero once its scene is ready to be shown. */
export const heroReady = hero.resolve;

/** Resolves when the loader starts to lift. Already resolved on later, in-app visits. */
export const entered = entrance.promise;

export const isLoading = () => document.documentElement.classList.contains(LOADING);

/** What the first view needs. Every promise settles, even when an asset fails. */
export function firstView() {
  const page = new Promise<void>((done) => {
    if (document.readyState === "complete") done();
    else window.addEventListener("load", () => done(), { once: true });
  });
  const assets: Promise<unknown>[] = [document.fonts.ready, page];
  if (document.getElementById("top")) assets.push(hero.promise);

  const patience = new Promise<void>((done) => setTimeout(done, PATIENCE));
  return assets.map((asset) => Promise.race([asset, patience]));
}

/** Starts the entrance: the hero and the navigation begin beneath the lifting cover. */
export function enter() {
  document.documentElement.classList.replace(LOADING, ENTERING);
  entrance.resolve();
}

export function finish() {
  document.documentElement.classList.remove(LOADING, ENTERING);
}
