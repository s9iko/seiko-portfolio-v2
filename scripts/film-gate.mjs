/**
 * Films the hero's shader into public/scenes/gate, for browsers without a graphics card.
 * Run it again after changing shaders.ts, gate.ts or warrior.webp:
 *
 *   npm install --no-save playwright-core
 *   node scripts/film-gate.mjs            (uses Edge; add "chrome" or a browser's path to use another)
 */
import { mkdir, readFile, writeFile } from "node:fs/promises";
import gsap from "gsap";
import { chromium } from "playwright-core";
import sharp from "sharp";
import * as gate from "../src/components/hero/gate.ts";
import { fragment, vertex } from "../src/components/hero/shaders.ts";

const { CAMERA, DISTANCE, DOORS, FILM, HORIZON, INSIDE, OPENING, SEAM, frameUrl } = gate;
const root = new URL("../", import.meta.url);
const browserName = process.argv[2] ?? "msedge";

const along = ({ at, duration, ease }, progress) =>
  gsap.parseEase(ease)(Math.min(1, Math.max(0, (progress - at) / duration)));

const shots = [
  ...Array.from({ length: FILM.intro }, (_, i) => ({ url: frameUrl("intro", i), intro: i / (FILM.intro - 1), scroll: 0 })),
  ...Array.from({ length: FILM.scroll }, (_, i) => ({ url: frameUrl("scroll", i), intro: 1, scroll: i / (FILM.scroll - 1) })),
];

const browser = await chromium.launch({
  ...(/[\\/]/.test(browserName) ? { executablePath: browserName } : { channel: browserName }),
  args: ["--enable-unsafe-swiftshader"],
});
const page = await browser.newPage();
const figure = (await readFile(new URL("public/scenes/warrior.webp", root))).toString("base64");

await page.evaluate(
  async ({ vertex, fragment, figure, width, height }) => {
    const canvas = Object.assign(document.createElement("canvas"), { width, height });
    const gl = canvas.getContext("webgl", { alpha: false, antialias: false, preserveDrawingBuffer: true });
    const program = gl.createProgram();
    for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const position = gl.getAttribLocation(program, "position");
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

    const picture = new Image();
    picture.src = `data:image/webp;base64,${figure}`;
    await picture.decode();
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, picture);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);

    window.shoot = (uniforms) => {
      gl.uniform2f(gl.getUniformLocation(program, "uRes"), width, height);
      for (const [name, value] of Object.entries(uniforms)) gl.uniform1f(gl.getUniformLocation(program, name), value);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      return canvas.toDataURL("image/png").split(",")[1];
    };
  },
  // Filmed at twice the size, so that shrinking it smooths every edge.
  { vertex, fragment, figure, width: FILM.width * 2, height: FILM.height * 2 },
);

await mkdir(new URL("public/scenes/gate/", root), { recursive: true });
let bytes = 0;
for (const { url, intro, scroll } of shots) {
  const png = await page.evaluate((uniforms) => window.shoot(uniforms), {
    uTime: 6,
    uLook: 0,
    uPresent: 1,
    uIntro: intro,
    uHorizon: HORIZON - 0.5,
    uOpen: SEAM + along(DOORS, scroll) * OPENING,
    uCamera: -DISTANCE + along(CAMERA, scroll) * (DISTANCE + INSIDE),
  });
  const file = await sharp(Buffer.from(png, "base64"))
    .resize(FILM.width, FILM.height)
    .webp({ quality: 80, effort: 6 })
    .toBuffer();
  await writeFile(new URL(`public${url}`, root), file);
  bytes += file.length;
}
await browser.close();
console.log(`Filmed ${shots.length} frames, ${Math.round(bytes / 1024)} KB.`);
