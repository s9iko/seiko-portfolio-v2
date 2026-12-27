import { DISTANCE, FOCAL, HORIZON, INSIDE, OPENING, SEAM } from "./gate";
import { fragment, vertex } from "./shaders";

/** Animated by GSAP, read once per frame by the renderer. */
export type SceneState = {
  /** 0 is darkness, 1 is the lit gate. */
  intro: number;
  /** 0 is a hairline of light, 1 is fully parted doors. */
  open: number;
  /** 0 is the opening shot, 1 is inside the hall. */
  travel: number;
  /** The hero's scroll itself, 0 to 1, which places the filmed frames. */
  scroll: number;
  /** Pointer drift, -1 to 1. */
  look: number;
};

/** Where the name sits relative to the viewport, so HTML can follow the doors. */
export type DoorView = {
  /** Magnification of the door plane compared with the opening shot. */
  scale: number;
  /** How far each leaf has moved, in CSS pixels before scaling. */
  shift: number;
};

/** Outer radius of the carved sun, in world units. */
const SUN_RADIUS = 4.3;
/** Data, not a picture: silhouette in red, steel in green, rim light in blue. */
export const FIGURE = "/scenes/warrior.webp";

const UNIFORMS = ["uRes", "uTime", "uIntro", "uOpen", "uCamera", "uLook", "uHorizon", "uPresent"] as const;

function createProgram(gl: WebGLRenderingContext) {
  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.warn("Hero shader failed to link:", gl.getProgramInfoLog(program));
    return null;
  }
  return program;
}

/**
 * Renders the gate, and reports when the warrior has joined it. Returns null when
 * WebGL is unavailable, in which case the CSS backdrop behind the canvas remains visible.
 */
export function createScene(
  canvas: HTMLCanvasElement,
  state: SceneState,
  onView: (view: DoorView) => void,
  onReady: () => void,
) {
  const gl = canvas.getContext("webgl", {
    alpha: false,
    antialias: false,
    depth: false,
    stencil: false,
    powerPreference: "high-performance",
  });
  if (!gl || gl.isContextLost()) return null;
  const program = createProgram(gl);
  if (!program) return null;
  gl.useProgram(program);

  // A single oversized triangle covers the viewport.
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program, "position");
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

  const loc = Object.fromEntries(
    UNIFORMS.map((name) => [name, gl.getUniformLocation(program, name)]),
  ) as Record<(typeof UNIFORMS)[number], WebGLUniformLocation | null>;

  let width = 1;
  let height = 1;
  let quality = 1;
  let frame = 0;
  let last = 0;
  let clock = 0;
  // Adaptive resolution: frame times are gathered over short windows.
  let times: number[] = [];
  let total = 0;
  let watched = 0;
  let trial: { quality: number; pace: number } | null = null;
  let settled = false;
  let look = 0;

  const applySize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    // Raymarching cost follows pixel count, so cap it on very large screens.
    const cap = Math.min(1, Math.sqrt(2_100_000 / (width * height * dpr * dpr)));
    const scale = dpr * cap * quality;
    canvas.width = Math.max(1, Math.round(width * scale));
    canvas.height = Math.max(1, Math.round(height * scale));
    gl.viewport(0, 0, canvas.width, canvas.height);
  };

  /** Lowers the resolution when frames run late, and takes it back if that did not help. */
  const adapt = (delta: number) => {
    // Ignore the busy first moments of the page, and returns to a sleeping tab.
    if (settled || delta > 1000) return;
    watched += delta;
    if (watched < 1500) return;
    times.push(delta);
    total += delta;
    // Forty frames, or about a second on a slow card.
    if (times.length < 40 && (times.length < 5 || total < 1200)) return;
    // The middle value, so one-off hitches do not count.
    const pace = times.sort((a, b) => a - b)[times.length >> 1];
    times = [];
    total = 0;
    if (trial && pace > trial.pace * 0.88) {
      // Something other than the GPU sets the pace, such as a throttled tab.
      quality = trial.quality;
      settled = true;
      applySize();
      return;
    }
    trial = null;
    if (pace > 24 && quality > 0.5) {
      trial = { quality, pace };
      quality = Math.max(0.5, quality * 0.78);
      applySize();
    }
  };

  const draw = () => {
    // Stand further back on narrow screens so the whole sun stays in frame.
    const distance = Math.max(DISTANCE, (SUN_RADIUS * FOCAL * height) / (0.34 * width));
    const camera = -distance + state.travel * (distance + INSIDE);
    const open = SEAM + state.open * OPENING;

    gl.uniform2f(loc.uRes, canvas.width, canvas.height);
    gl.uniform1f(loc.uTime, clock);
    gl.uniform1f(loc.uIntro, state.intro);
    gl.uniform1f(loc.uOpen, open);
    gl.uniform1f(loc.uCamera, camera);
    gl.uniform1f(loc.uLook, look);
    gl.uniform1f(loc.uHorizon, HORIZON - 0.5);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    onView({
      scale: distance / Math.max(-camera, 1),
      shift: (state.open * OPENING * FOCAL * height) / distance,
    });
  };

  // The warrior joins the scene once his image has loaded. The sampler reads unit 0 by default.
  const picture = new Image();
  picture.onload = () => {
    if (gl.isContextLost()) return onReady();
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, picture);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.uniform1f(loc.uPresent, 1);
    draw();
    onReady();
  };
  picture.onerror = onReady;
  picture.src = FIGURE;

  const tick = (now: number) => {
    const delta = now - last;
    last = now;
    const step = Math.min(delta, 250);
    clock += step / 1000;
    look += (state.look - look) * (step / 900);
    adapt(delta);
    draw();
    frame = requestAnimationFrame(tick);
  };

  return {
    resize() {
      width = canvas.clientWidth || 1;
      height = canvas.clientHeight || 1;
      applySize();
      draw();
    },
    draw,
    start() {
      if (frame) return;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    },
    stop() {
      cancelAnimationFrame(frame);
      frame = 0;
    },
  };
}
