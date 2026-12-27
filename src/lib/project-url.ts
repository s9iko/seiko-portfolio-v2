/**
 * Which case study is open. This file alone decides it, and the URL only follows, so that it can be shared
 * and the back button closes it. However fast case studies are opened and closed, the two cannot disagree.
 */
export const PROJECT_PARAM = "project";

export const projectQuery = (slug: string) => `?${PROJECT_PARAM}=${encodeURIComponent(slug)}`;

/** Longest to wait for the browser to step back, in milliseconds. */
const PATIENCE = 1000;

/** The open case study. Undefined until it is first read from the URL. */
let shown: string | null | undefined;
/** The page the router has on screen. */
let page: string | undefined;
/** Set while the browser is stepping back out of a case study, which takes it a moment. */
let returning: ReturnType<typeof setTimeout> | undefined;
const listeners = new Set<() => void>();

const inUrl = () => new URLSearchParams(window.location.search).get(PROJECT_PARAM);

function show(slug: string | null) {
  if (slug === shown) return;
  shown = slug;
  for (const listener of listeners) listener();
}

/**
 * Writes straight to the browser's history, past the router. The router repeats every change it hears of
 * a moment later, by which time another case study may be open. The page is the same, so it has no need to know.
 */
function write(how: "pushState" | "replaceState", slug: string | null, openedHere: boolean) {
  const url = new URL(window.location.href);
  if (slug === null) {
    url.searchParams.delete(PROJECT_PARAM);
  } else {
    url.search = projectQuery(slug);
    url.hash = "";
  }
  History.prototype[how].call(window.history, { ...window.history.state, openedHere }, "", url);
}

/** Brings the URL in line with the open case study, with never more than one step in the history. */
function follow() {
  // Once the browser has stepped back, this runs again.
  if (returning !== undefined || shown === undefined) return;
  const current = inUrl();
  if (current === shown) return;
  const openedHere = Boolean(window.history.state?.openedHere);

  if (shown !== null) {
    if (current === null) write("pushState", shown, true);
    else write("replaceState", shown, openedHere);
  } else if (openedHere) {
    returning = setTimeout(() => {
      returning = undefined;
      if (inUrl() !== null) write("replaceState", null, false);
      follow();
    }, PATIENCE);
    window.history.back();
  } else {
    // Arrived by a shared link: there is no earlier page of ours to go back to.
    write("replaceState", null, false);
  }
}

function onPopState(event: PopStateEvent) {
  const ours = returning !== undefined;
  clearTimeout(returning);
  returning = undefined;
  // Another page: the router takes it from here, and `enterPage` follows.
  if (window.location.pathname !== page) return;

  const current = inUrl();
  if (!ours && current === null && shown === null) return;
  event.stopImmediatePropagation();
  // Our own step back only tidies the URL. The visitor's back and forward buttons choose what is open.
  if (ours) follow();
  else show(current);
}

export function subscribe(listener: () => void) {
  // Ahead of the router's own listener.
  if (listeners.size === 0) window.addEventListener("popstate", onPopState, { capture: true });
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) window.removeEventListener("popstate", onPopState, { capture: true });
  };
}

export function shownProject() {
  if (shown === undefined) shown = inUrl();
  return shown;
}

/** Called when the router shows a page, whose URL may name a case study. */
export function enterPage(pathname: string) {
  if (pathname === page) return;
  page = pathname;
  show(inUrl());
}

/** Opens a case study over the current page, in place of any other. */
export function openProject(slug: string) {
  show(slug);
  follow();
}

export function closeProject() {
  show(null);
  follow();
}
