/** The open case study lives in the URL, so it can be shared and the back button closes it. */
export const PROJECT_PARAM = "project";

export const projectQuery = (slug: string) => `?${PROJECT_PARAM}=${encodeURIComponent(slug)}`;

/** Opens a case study over the current page, without a request to the server. */
export function openProject(slug: string) {
  window.history.pushState({ openedHere: true }, "", projectQuery(slug));
}

/** Takes the case study out of the URL, leaving no extra step in the history. */
export function clearProject() {
  const url = new URL(window.location.href);
  if (!url.searchParams.has(PROJECT_PARAM)) return;
  if (window.history.state?.openedHere) {
    window.history.back();
    return;
  }
  // Arrived by a shared link: there is no earlier page of ours to go back to.
  url.searchParams.delete(PROJECT_PARAM);
  window.history.replaceState(null, "", url);
}
