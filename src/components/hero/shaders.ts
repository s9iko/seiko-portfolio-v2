/**
 * The gate: two colossal doors of blackened, lamellar steel under a heavy
 * lintel. A sword guard (tsuba) is set across them, so the seam of light reads
 * as the blade passing through it. Behind stands a hall of steel frames that
 * dissolves into light. World units: the door faces lie on z = 0, the camera starts
 * at negative z and moves through the opening.
 */

export const vertex = /* glsl */ `
attribute vec2 position;
void main() { gl_Position = vec4(position, 0.0, 1.0); }
`;

export const fragment = /* glsl */ `
precision highp float;

uniform vec2 uRes;
uniform float uTime;
uniform float uIntro;   // 0 darkness, 1 seam lit and gate visible
uniform float uOpen;    // half-width of the opening, in world units
uniform float uCamera;  // camera z
uniform float uLook;    // horizontal pointer drift, -1 to 1
uniform float uHorizon;
uniform sampler2D uFigure; // red: silhouette, green: steel, blue: rim
uniform float uPresent;   // 1 once the figure has loaded

const float FOCAL = 1.5;
const float EYE = 1.2;
const float FAR = 90.0;
const vec2 SUN = vec2(0.0, 6.7);

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i), hash(i + vec2(1, 0)), f.x),
    mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x),
    f.y
  );
}

float fbm(vec2 p) { return noise(p) * 0.55 + noise(p * 2.1 + 7.0) * 0.3 + noise(p * 4.3 + 19.0) * 0.15; }

float box(vec2 p, vec2 b) {
  vec2 q = abs(p) - b;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0);
}

// A recess of signed outline d2, cut to the given depth into the door face.
float recess(float d, float outline, float z, float depth) {
  return max(d, -max(outline, z - depth));
}

// The beams rise very slightly towards their ends.
float sweep(float side) { return 0.0011 * side * side; }

float lintel(vec3 p, float side) {
  float y = p.y - sweep(side);
  float d = box(vec2(y - 13.55, p.z + 0.7), vec2(0.62, 1.5));
  d = min(d, box(vec2(y - 14.42, p.z + 0.7), vec2(0.16, 1.2)));
  d = min(d, box(vec2(y - 15.45, p.z + 1.1), vec2(0.80, 2.3)));
  d = min(d, box(vec2(y - 16.45, p.z + 1.2), vec2(0.13, 2.7)));
  // Solid wall above, so the seam stops at the beam.
  return min(d, max(15.0 - p.y, 0.3 - p.z));
}

float gate(vec3 p) {
  // Mirror the scene; each leaf slides outwards and carries its half of the guard.
  float side = abs(p.x);
  float x = side - uOpen;
  float door = max(max(-x, side - 16.0), abs(p.z - 1.0) - 1.0);

  vec2 q = vec2(x, p.y - SUN.y);
  float r = length(q);
  // Four shallow lobes on the diagonals, as on a mokko guard.
  float c = q.x * q.x / max(r * r, 1e-4);
  float lobes = 8.0 * c * (1.0 - c) - 1.0;
  door = recess(door, r - 4.3, p.z, 0.46);
  float guard = max(r - 3.66 - 0.10 * lobes, abs(p.z - 0.42) - 0.30);
  // Raised rim, sunken field, raised boss.
  guard = recess(guard, max(r - 3.28 - 0.10 * lobes, 1.62 - r), p.z, 0.26);
  door = min(door, max(guard, -x));

  // Horizontal joints between the armour bands, broken by the guard.
  float joint = abs(mod(p.y - 0.95, 3.4) - 1.7) - 0.045;
  door = max(door, -max(max(joint, p.z - 0.16), 4.62 - r));

  // Stepped piers frame the leaves and hide them as they part.
  float pier = box(vec2(side - 18.4, p.z + 1.2), vec2(7.4, 1.0));
  pier = min(pier, box(vec2(side - 20.6, p.z + 3.2), vec2(7.4, 1.4)));
  pier = min(pier, box(vec2(side - 23.0, p.z + 5.6), vec2(7.4, 1.6)));
  return min(min(door, pier), lintel(p, side));
}

// Steel frames receding through the hall: twin pillars, a beam and a low ceiling.
float hall(vec3 p) {
  float z = mod(p.z - 8.0, 9.0) - 4.5;
  float d = box(vec2(abs(p.x) - 7.6, z), vec2(1.3, 1.5));
  d = min(d, box(vec2(abs(p.x) - 9.8, z), vec2(1.5, 2.6)));
  d = min(d, box(vec2(p.y - 12.9, z), vec2(0.7, 1.1)));
  d = min(d, 14.6 - p.y);
  return max(d, 7.0 - p.z);
}

// Relief too fine to march: long steel lames, each overlapping the one below,
// as on a samurai cuirass, with sparse pairs of lacing slots.
float plates(vec2 q) {
  float band = mod(q.y - 0.95 + 1.7, 3.4);          // 0 to 3.4 between joints
  float r = length(q - vec2(0.0, SUN.y));
  float field = smoothstep(1.52, 1.60, q.x) * smoothstep(0.24, 0.30, band) * (1.0 - smoothstep(3.10, 3.16, band))
    * smoothstep(4.84, 4.92, r);
  float y = (band - 0.27) / 0.953;
  float row = floor(y);
  y -= row;
  // Each lame leans out towards its foot, then turns under.
  float h = (1.0 - y) * 0.10 - 0.05 * (1.0 - smoothstep(0.0, 0.06, y));
  float x = q.x + 1.3 * mod(row, 2.0);
  float lace = min(abs(mod(x, 2.6) - 1.22), abs(mod(x, 2.6) - 1.38));
  h -= 0.045 * (1.0 - smoothstep(0.016, 0.034, lace)) * smoothstep(0.46, 0.50, y) * (1.0 - smoothstep(0.78, 0.82, y));
  // Rivets down the plain stile beside the seam.
  float rivet = (1.0 - smoothstep(0.045, 0.075, length(vec2(q.x - 1.12, mod(q.y - 0.95, 1.7) - 0.85)))) * smoothstep(4.7, 4.8, r);
  return h * field - 0.05 * (1.0 - field) * smoothstep(1.40, 1.52, q.x) * smoothstep(4.84, 4.92, r) + 0.035 * rivet;
}

// Only one side of the gate matters at a time, so the other costs a bound at most.
float map(vec3 p) { return p.z > 2.2 ? hall(p) : min(gate(p), 7.0 - p.z); }

// Brightness of the light standing in the gap, as seen from a point on z = 0.
float seam(float x, float softness) {
  return 1.0 - smoothstep(uOpen, uOpen + softness, abs(x));
}

// The warrior, one unit tall and standing at the origin. Outside the picture there is nothing.
vec3 figure(vec2 q) {
  vec2 st = vec2(q.x * 0.9766 + 0.5, (q.y + 0.012) * 0.9766);
  vec2 inside = step(vec2(0.0), st) * step(st, vec2(1.0));
  return texture2D(uFigure, st, -0.4).rgb * inside.x * inside.y * uPresent;
}

// Fine radial cuts around the field of the guard.
float cuts(vec2 q) {
  q.y -= SUN.y;
  float r = length(q);
  float a = abs(fract(atan(q.y, q.x) * 11.459) - 0.5);
  return -0.045 * (1.0 - smoothstep(0.10, 0.16, a)) * smoothstep(2.30, 2.36, r) * (1.0 - smoothstep(2.94, 3.00, r));
}

float relief(vec2 q, float z) { return z < 0.1 ? plates(q) : cuts(q); }

float ripples(vec2 q, float time) { return (noise(vec2(q.x * 5.0, q.y * 26.0 + time * 0.25)) - 0.5) * 0.10; }

void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * uRes) / uRes.y;
  vec3 ro = vec3(uLook * 0.5, EYE, uCamera);
  vec3 rd = normalize(vec3(uv.x - uLook * 0.5 * FOCAL / 26.0, uv.y - uHorizon, FOCAL));

  float glow = smoothstep(0.0, 1.0, uIntro);
  float wide = clamp(uOpen / 5.0, 0.0, 1.0);

  float t = 0.1, hit = 0.0;
  float floorT = rd.y < 0.0 ? -ro.y / rd.y : FAR;
  float end = min(floorT, FAR);
  for (int i = 0; i < 96; i++) {
    float d = map(ro + rd * t);
    if (d < 0.0007 * t) { hit = 1.0; break; }
    t += d * 0.92;
    if (t > end) break;
  }
  bool onFloor = hit < 0.5 && floorT < FAR;
  t = min(t, end);
  vec3 p = ro + rd * t;

  // The hall is all fog and light, brightest down its centre line.
  float haze = 0.95 * exp(-abs(rd.x / rd.z) * 3.4) + 0.045;
  haze *= 0.82 + 0.36 * fbm(vec2(uv.x * 2.2 + uTime * 0.03, uv.y * 1.6 - uTime * 0.02));
  float col = 0.0;

  if (hit > 0.5) {
    vec2 e = vec2(0.0012 * t, 0.0);
    vec3 n = normalize(vec3(
      map(p + e.xyy) - map(p - e.xyy),
      map(p + e.yxy) - map(p - e.yxy),
      map(p + e.yyx) - map(p - e.yyx)
    ));
    // Armour relief on the outer face of the leaves, faded before it can shimmer.
    bool leaf = n.z < -0.9 && p.z > -0.08 && p.z < 0.5 && abs(p.x) > uOpen && p.y < 12.6;
    float detail = 1.0 - smoothstep(0.05, 0.13, t / (FOCAL * uRes.y));
    if (leaf && detail > 0.0) {
      vec2 q = vec2(abs(p.x) - uOpen, p.y);
      float k = max(0.018, 0.7 * t / (FOCAL * uRes.y));
      vec2 slope = vec2(relief(q + vec2(k, 0.0), p.z) - relief(q - vec2(k, 0.0), p.z), relief(q + vec2(0.0, k), p.z) - relief(q - vec2(0.0, k), p.z)) / (2.0 * k);
      n = normalize(n - vec3(slope.x * sign(p.x), slope.y, 0.0) * 0.85 * detail);
    }
    float stain = fbm(vec2(p.x * 0.9 + p.z, p.y * 0.16)) * 0.6 + fbm(p.xy * 2.3 + p.z) * 0.4;
    float stone = 0.42 + 0.72 * stain;

    if (p.z < 3.0) {
      // Fog in front of the seam turns it into a tall, soft lamp.
      vec3 l = vec3(-p.x, (4.0 - p.y) * 0.22, -0.75 - p.z);
      float reach = 1.0 / (1.0 + dot(l, l) * 0.028);
      float rake = max(dot(n, normalize(l)), 0.0) * reach;
      // A cold skylight, high above the gate, finds the top edges.
      // Blackened steel: long vertical wear, and a tight highlight along every edge.
      vec3 ld = normalize(l);
      float wear = fbm(vec2(p.x * 7.0 + p.z * 3.0, p.y * 0.34));
      float gloss = pow(max(dot(n, normalize(ld - rd)), 0.0), 26.0) * reach * (0.25 + 1.1 * wear);
      float sky = max(dot(n, normalize(vec3(0.0, 0.86, -0.42))), 0.0) * (0.35 + 0.65 * smoothstep(-2.0, 16.0, p.y));
      col = stone * (rake * (0.36 + 0.30 * wide) * clamp(0.3 + 0.5 * uRes.x / uRes.y, 0.0, 1.0) + sky * 0.115 + 0.006) * glow;
      col += gloss * (0.42 + 0.25 * wide) * clamp(0.3 + 0.5 * uRes.x / uRes.y, 0.0, 1.0) * glow;
      // Light grazing the cut faces of the leaves themselves.
      if (abs(p.x) < uOpen + 0.03 && p.z > 0.02 && p.y < 12.8) col = mix(0.03, 0.42, pow(clamp(p.z * 0.5, 0.0, 1.0), 1.6)) * (0.6 + 0.8 * stain) * glow;
    } else {
      float f = 1.0 - exp(-pow(max(p.z - max(ro.z, 0.0), 0.0) * 0.017, 1.5));
      col = mix(0.006 + 0.10 * stone * max(n.z, 0.0) + 0.045 * stone * max(-n.x * sign(p.x), 0.0), haze * mix(1.0, 0.42, smoothstep(0.0, 0.25, wide)), f);
      // While the gate is shut, the light behind it is unbroken.
      col = mix(haze, col, smoothstep(0.0, 0.3, wide));
    }
  } else if (onFloor) {
    // Polished black stone: a wedge of light, and a rippled reflection of the gap.
    float wet = fbm(p.xz * vec2(0.55, 0.28) + 3.0);
    float ripple = (noise(vec2(p.x * 3.0, p.z * 0.9 + uTime * 0.12)) - 0.5) * 0.55;
    float ahead = max(-p.z, 0.0);
    float rx = p.x + rd.x / rd.z * ahead + ripple * (0.25 + 0.05 * ahead);
    float mirror = seam(rx, 0.25 + ahead * 0.11) * exp(-ahead * 0.055);
    float wedge = seam(p.x, 0.3 + ahead * 0.34) * exp(-ahead * 0.10);
    float slab = smoothstep(0.02, 0.05, abs(fract(p.z * 0.25) - 0.5)) * smoothstep(0.012, 0.03, abs(fract(p.x * 0.18 + 0.5) - 0.5));
    float front = (0.010 + mirror * (0.30 + 0.55 * wet) + wedge * 0.24) * (0.72 + 0.28 * slab) * glow;
    float f = 1.0 - exp(-pow(max(p.z - max(ro.z, 0.0), 0.0) * 0.030, 1.3));
    float inside = mix((0.03 + 0.42 * exp(-abs(p.x + ripple) * 0.42)) * (0.45 + wet), haze, f);
    col = mix(front, inside, smoothstep(-0.6, 1.2, p.z) * step(abs(p.x), uOpen + 0.4 + max(p.z, 0.0)));
  } else {
    // The hall has no visible end: only light, thinning upwards into the fog.
    float rising = 1.0 - smoothstep(-0.02, 0.34, uv.y - uHorizon);
    col = haze * mix(1.0, 0.42 + 0.40 * rising, smoothstep(0.0, 0.25, wide));
  }

  // Before the seam is lit, nothing behind the gate can be seen.
  float height = mix(-0.02, 1.4, pow(glow, 1.6));
  float rise = 1.0 - smoothstep(height - 0.18, height, uv.y - uHorizon);
  if (p.z > 0.02 && hit < 0.5 || p.z > 3.0) col *= rise * (1.0 + 0.9 * (1.0 - wide));

  // Light scattering in the fog on this side, drifting slowly.
  float toGate = max(-ro.z, 0.0);
  float gap = uOpen * FOCAL / max(toGate, 1.0);
  // Narrow screens see less of the wall, so the falloff tightens with them.
  float off = max(abs(uv.x) - gap, 0.0) / clamp(0.75 * uRes.x / uRes.y, 0.35, 1.0);
  float drift = 0.55 + 0.9 * fbm(vec2(uv.x * 2.6 - uTime * 0.035 * sign(uv.x), uv.y * 2.0 - uTime * 0.05));
  float scatter = 0.0045 / (off + 0.010) * (1.0 - wide) * (1.0 - wide) + 0.085 * exp(-off * 7.5) + 0.016 * exp(-off * 2.2);
  // The lintel holds the light down.
  float reachY = EYE + (uv.y - uHorizon) * toGate / FOCAL;
  scatter *= 1.0 - 0.86 * smoothstep(12.2, 14.6, reachY);
  col += scatter * drift * rise * glow * smoothstep(0.0, 14.0, toGate) * (1.0 - 0.7 * wide)
    * clamp(0.15 + 0.6 * uRes.x / uRes.y, 0.0, 1.0);

  // The seam burns a little brighter at the heart of the guard.
  vec2 lamp = vec2(max(abs(uv.x) * toGate / FOCAL - uOpen, 0.0), reachY - SUN.y);
  col += 0.15 * exp(-length(lamp * vec2(1.0, 0.45)) * 1.3) * rise * glow * (1.0 - wide) * (1.0 - wide) * smoothstep(0.0, 14.0, toGate);

  // Low fog across the threshold.
  float bank = exp(-abs(uv.y - uHorizon + 0.03) * 15.0) * fbm(vec2(uv.x * 3.0 + uTime * 0.045, uv.y * 7.0 + 3.0));
  bank += 0.55 * exp(-abs(uv.y - uHorizon - 0.045) * 9.0) * fbm(vec2(uv.x * 1.7 - uTime * 0.022, uv.y * 4.0 + 11.0));
  col += bank * 0.085 * glow * (0.4 + exp(-abs(uv.x) * 3.0)) * smoothstep(0.0, 14.0, toGate);

  // A lone warrior before the gate, always a few steps ahead.
  // He barely sways with the pointer, so he stays on the line of light.
  float s = FOCAL / 10.0;
  vec2 q = (uv - vec2(-0.008 * uLook, -EYE * s + uHorizon)) / (s * 1.42);
  // The polished floor holds his reflection, and the dark at his feet.
  float below = max(-q.y, 0.0);
  float mirrored = figure(vec2(q.x + ripples(q, uTime) * below, below)).r * step(q.y, 0.0);
  col *= 1.0 - 0.72 * mirrored * exp(-below * 3.2);
  col *= 1.0 - 0.75 * exp(-dot(q * vec2(3.4, 26.0), q * vec2(3.4, 26.0)));
  vec3 man = figure(q);
  // Blackened steel, edged by the light he faces: strongest near the seam, wider as the doors part.
  float facing = mix(exp(-abs(q.x) * 4.5), 1.0, 0.40 + 0.5 * wide);
  float steel = 0.004 + (man.g * (0.05 + 0.17 * man.g) + man.b * man.b * 0.22) * facing * (0.55 + 0.6 * wide) * glow;
  col = mix(col, steel, man.r);

  col *= 1.0 - 0.35 * dot(uv, uv);
  col = col / (1.0 + 0.18 * col);
  // Film grain, which also prevents banding.
  col += (hash(gl_FragCoord.xy * 0.713 + fract(uTime * 7.0)) - 0.5) * (0.010 + 0.022 * col);
  gl_FragColor = vec4(vec3(col), 1.0);
}
`;
