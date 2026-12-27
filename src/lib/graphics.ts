/** Class on <html> while the browser draws without a graphics card. Styles use it to skip costly effects. */
const LITE = "lite";

/** Names of renderers that do a graphics card's work on the processor. */
const SOFTWARE = /swiftshader|llvmpipe|softpipe|basic render|software/i;

let answer: boolean | undefined;

function detect() {
  // Browsers refuse this context when hardware acceleration is off or missing.
  const gl = document.createElement("canvas").getContext("webgl", { failIfMajorPerformanceCaveat: true });
  if (!gl) return true;
  const info = gl.getExtension("WEBGL_debug_renderer_info");
  const renderer = String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
  gl.getExtension("WEBGL_lose_context")?.loseContext();
  return SOFTWARE.test(renderer);
}

/** Whether the page is drawn by the processor alone, as with hardware acceleration turned off. */
export function isLite() {
  if (answer === undefined) {
    answer = detect();
    document.documentElement.classList.toggle(LITE, answer);
  }
  return answer;
}
