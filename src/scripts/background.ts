/* ============================================================================
   Page background — a slowly drifting, dithered pixel-cloud texture in place
   of the flat off-white. Chosen in /lab2 as "C07 dithered 4px · greys ·
   4 levels · 16 steps/s · speed 0.20× · strength 100% · size 1.00× · no grain".

   A WebGL fragment shader draws the clouds, one texel per 4px block. The result
   is copied to a <canvas> lying behind the page, under everything on it, and
   blown up with `image-rendering: pixelated`. A step only changes that one small
   picture: nothing on the page is restyled or repainted, which is what keeps 16
   steps a second cheap.

   The texture belongs to the page, not the screen: the canvas sits in the page
   (the document, or an open write-up, which scrolls inside itself) and scrolls
   with it, so there's nothing to keep up with the scrolling. It covers the
   stretch around what's on screen, and moves along once the view nears its edge.
   The boxes that float over a page are opaque, so each carries a patch of the
   page's texture, kept lined up with what's around it.

   With animations off (the toggle, or prefers-reduced-motion) the texture holds
   still. Without WebGL, or a canvas to copy it to (some privacy extensions block
   them), the site simply keeps its flat background.
   ========================================================================== */

const PX = 4; // block size, CSS px
const FPS = 16; // steps per second while animating
const SPEED = 0.2; // drift speed (1 = the lab's default)
const UNIT = 640; // CSS px per noise unit — the cloud size picked in the lab
const MARGIN = 0.75; // screens of texture drawn beyond each edge of the view
const SLACK = 0.25; // redraw once the view is this close (in screens) to the drawn edge

// The boxes that float over what's on their page (see .tex in global.css).
const FLOATING = '.writeup-bar, .essay-back, .clip-themes, .nav-desc';

const VERTEX = 'attribute vec2 a; void main() { gl_Position = vec4(a, 0.0, 1.0); }';
const FRAGMENT = `
  precision highp float;
  uniform vec2 uRes;      // canvas size, texels
  uniform float uRowOff;  // page row (in blocks) of the canvas's top row
  uniform float uT;       // time, already scaled by SPEED
  const float SCALE = ${(PX / UNIT).toFixed(6)};
  float hash(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
  float noise(vec3 x) {
    vec3 i = floor(x); vec3 f = fract(x); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(mix(hash(i), hash(i + vec3(1, 0, 0)), f.x), mix(hash(i + vec3(0, 1, 0)), hash(i + vec3(1, 1, 0)), f.x), f.y),
               mix(mix(hash(i + vec3(0, 0, 1)), hash(i + vec3(1, 0, 1)), f.x), mix(hash(i + vec3(0, 1, 1)), hash(i + vec3(1, 1, 1)), f.x), f.y), f.z);
  }
  float fbm(vec3 p) { float a = 0.5, s = 0.0; for (int i = 0; i < 4; i++) { s += a * noise(p); p = p * 2.03 + vec3(1.7, 9.2, 3.1); a *= 0.5; } return s; }
  float bayer2(vec2 a) { a = floor(a); return fract(dot(a, vec2(0.5, a.y * 0.75))); }
  float bayer4(vec2 a) { return bayer2(0.5 * a) * 0.25 + bayer2(a); }
  float bayer8(vec2 a) { return bayer4(0.5 * a) * 0.25 + bayer2(a); }
  void main() {
    // The block this texel paints, in page coordinates (so dither and clouds
    // stay put on the page as the drawn window moves).
    vec2 cell = floor(vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y)) + vec2(0.0, uRowOff);
    vec2 p = (cell + 0.5) * SCALE;
    // Cloud value → 4 levels, with an ordered dither between neighbouring levels.
    float b = smoothstep(0.40, 0.68, fbm(vec3(p * 2.2 + vec2(uT * 0.015, 0.0), uT * 0.01))) * 4.0;
    float level = floor(b) + (fract(b) > bayer8(cell) ? 1.0 : 0.0);
    // Each is a faint shadow, not a colour: over --bg they come to #f6f6f5, #f3f2f0
    // and #efeeec, and they still suit a page that a phone or an extension has darkened.
    vec4 shade = level < 0.5 ? vec4(0) : level < 1.5 ? vec4(1, 1, 0, 5) : level < 2.5 ? vec4(3, 2, 0, 10) : vec4(3, 2, 0, 14);
    gl_FragColor = shade / 255.0;
  }`;

/* ── Drawing the clouds ───────────────────────────────────────────────────── */
const clouds = document.createElement('canvas'); // never on the page: copied from
const options: WebGLContextAttributes = { antialias: false, depth: false, powerPreference: 'low-power' };
let gl = clouds.getContext('webgl', { ...options, failIfMajorPerformanceCaveat: true });
// No graphics chip to draw with: it still can be, on the processor, but not 16
// times a second. The texture shows, holding still.
const slow = !gl;
gl ??= clouds.getContext('webgl', options);

type Uniforms = Record<'uRes' | 'uRowOff' | 'uT', WebGLUniformLocation | null>;
let uniforms: Uniforms | null = null; // null: not ready to draw (yet, or the context is lost)

/* Compiling can take a while on some machines, so where the browser will do it
   in the background, let it, and look in every so often. */
async function build(gl: WebGLRenderingContext): Promise<void> {
  const program = gl.createProgram()!;
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  const parallel = gl.getExtension('KHR_parallel_shader_compile');
  while (parallel && !gl.isContextLost() && !gl.getProgramParameter(program, parallel.COMPLETION_STATUS_KHR)) {
    await new Promise((later) => { setTimeout(later, 20); });
  }
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); // one full-screen triangle
  const corner = gl.getAttribLocation(program, 'a');
  gl.enableVertexAttribArray(corner);
  gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);
  uniforms = {
    uRes: gl.getUniformLocation(program, 'uRes'),
    uRowOff: gl.getUniformLocation(program, 'uRowOff'),
    uT: gl.getUniformLocation(program, 'uT'),
  };
}

function drawClouds(gl: WebGLRenderingContext, at: Uniforms, cols: number, rows: number, firstRow: number): void {
  if (clouds.width !== cols || clouds.height !== rows) { clouds.width = cols; clouds.height = rows; }
  gl.viewport(0, 0, cols, rows);
  gl.uniform2f(at.uRes, cols, rows);
  gl.uniform1f(at.uRowOff, firstRow);
  gl.uniform1f(at.uT, (held ?? now()) + 40);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
}

/* Time keeps running across page loads, wrapping every ~14 hours so the
   shader's floats stay precise. `held` is where it stopped, while it's stopped. */
const now = (): number => ((Date.now() / 1000) * SPEED) % 10000;
let held: number | null = null;

/* ── Putting them behind each page ────────────────────────────────────────── */
type Layer = { box: HTMLElement; canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D };
type Page = Layer & {
  scroller: Element;
  first: number; // the page row (in blocks) its canvas starts at
  patches: Layer[];
};

function layer(host: Element): Layer {
  const box = document.createElement('div');
  const canvas = document.createElement('canvas');
  box.className = 'tex';
  box.append(canvas);
  host.prepend(box);
  return { box, canvas, ctx: canvas.getContext('2d')! };
}
function size({ canvas }: Layer, cols: number, rows: number): void {
  if (canvas.width === cols && canvas.height === rows) return;
  canvas.width = cols;
  canvas.height = rows;
  canvas.style.width = `${cols * PX}px`;
  canvas.style.height = `${rows * PX}px`;
}
/* Fills a layer from `source`, starting at that block of it, over whatever it held. */
function fill({ ctx }: Layer, source: HTMLCanvasElement, col: number, row: number): void {
  ctx.globalCompositeOperation = 'copy';
  ctx.drawImage(source, -col, -row);
}

const writeups = [...document.querySelectorAll<HTMLElement>('.writeup')];
const known = new Map<Element, Page>();
function pageOf(writeup: HTMLElement | null): Page {
  const host = writeup?.querySelector('.writeup-page') ?? document.body;
  let page = known.get(host);
  if (!page) {
    const floating = [...host.querySelectorAll(FLOATING)].filter((el) => el.closest('.writeup') === writeup);
    page = { ...layer(host), scroller: writeup ?? document.scrollingElement!, first: 0, patches: floating.map(layer) };
    known.set(host, page);
  }
  return page;
}
/* What's on show: any open write-up, or else the page they all lie over. */
function showing(): Page[] {
  const open = writeups.filter((w) => !w.hidden);
  return open.length ? open.map(pageOf) : [pageOf(null)];
}

const columns = (page: Page): number => Math.ceil(page.box.clientWidth / PX);

function draw(page: Page): void {
  const cols = columns(page);
  if (!uniforms || !cols) return; // what's on screen holds still
  const screen = window.innerHeight;
  page.first = Math.max(0, Math.floor((page.scroller.scrollTop - screen * MARGIN) / PX));
  size(page, cols, Math.ceil((screen * (1 + 2 * MARGIN)) / PX));
  drawClouds(gl!, uniforms, cols, page.canvas.height, page.first);
  fill(page, clouds, 0, 0);
  page.canvas.style.transform = `translateY(${page.first * PX}px)`;
  patch(page);
}

/* Each floating box shows the bit of its page's texture that it's covering. */
function patch(page: Page): void {
  const origin = page.box.getBoundingClientRect();
  for (const p of page.patches) {
    const box = p.box.getBoundingClientRect();
    if (!box.width) continue; // not showing one just now
    const x = box.left - origin.left, y = box.top - origin.top;
    const col = Math.floor(x / PX), row = Math.floor(y / PX);
    size(p, Math.ceil(box.width / PX) + 1, Math.ceil(box.height / PX) + 1);
    fill(p, page.canvas, col, row - page.first);
    p.canvas.style.transform = `translate(${col * PX - x}px, ${row * PX - y}px)`;
  }
}

/* After a scroll or a resize: redraw only if something on screen is about to
   leave the drawn stretch, or the page has changed width. (A phone's toolbar
   sliding away resizes the page again and again as you scroll; that alone needs
   no new texture.) */
function follow(page: Page): void {
  const screen = window.innerHeight, slack = screen * SLACK;
  const top = page.scroller.scrollTop, start = page.first * PX, end = start + page.canvas.height * PX;
  const nearEdge = (start > 0 && top - slack < start) || top + screen + slack > end;
  if (nearEdge || page.canvas.width !== columns(page)) draw(page);
  else patch(page);
}

/* ── Keeping it going ─────────────────────────────────────────────────────── */
async function start(): Promise<void> {
  if (!gl || !document.createElement('canvas').getContext('2d')) return;
  await build(gl);
  if (!uniforms) return;
  const root = document.documentElement;
  const drawAll = (): void => showing().forEach(draw);
  const followAll = (): void => showing().forEach(follow);

  // 16 steps a second, unless animations are off. It also sits out page changes
  // (half a second is nothing at this speed), which leaves them the machine.
  let timer = 0;
  const step = (): void => { if (!document.hidden && !root.classList.contains('fizzing')) drawAll(); };
  const run = (): void => {
    const on = !slow && !root.classList.contains('reduce-motion');
    if (on === !!timer) return;
    held = on ? null : now();
    if (on) timer = window.setInterval(step, 1000 / FPS);
    else { clearInterval(timer); timer = 0; }
  };

  held = now();
  run();
  drawAll();
  root.classList.add('bg-texture');

  new MutationObserver(run).observe(root, { attributes: true, attributeFilter: ['class'] });
  document.addEventListener('scroll', followAll, { capture: true, passive: true });
  window.addEventListener('resize', followAll);
  // A page change shows and hides write-ups; this runs before they're painted.
  const shown = new MutationObserver(drawAll);
  writeups.forEach((w) => shown.observe(w, { attributes: true, attributeFilter: ['hidden'] }));

  // The graphics context can be taken away (phones do it to background tabs).
  // The last texture stays put until it's back and everything's set up again.
  clouds.addEventListener('webglcontextlost', (e) => { e.preventDefault(); uniforms = null; });
  clouds.addEventListener('webglcontextrestored', () => { build(gl!).then(drawAll); });
}
start();
