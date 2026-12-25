/* ============================================================================
   Page background — a slowly drifting, dithered pixel-cloud texture in place
   of the flat off-white. Chosen in /lab2 as "C07 dithered 4px · greys ·
   4 levels · 16 steps/s · speed 0.20× · strength 100% · size 1.00× · no grain".

   A WebGL fragment shader draws the clouds, one texel per 4px block, on a small
   <canvas> lying behind the page, under everything on it, and blown up with
   `image-rendering: pixelated`. A step only changes that one small picture:
   nothing on the page is restyled or repainted, which is what keeps 16 steps a
   second cheap.

   There are two such canvases, as two pages can be on screen at once, one giving
   way to the other: a page that opens takes the one that's out of sight. (Drawing
   once and giving each page a copy won't do. Safari paints a copy in along with
   everything around it, so each step would repaint the whole page.)

   The texture belongs to the page, not the screen: the canvas sits in the page
   (the document, or an open write-up, which scrolls inside itself) and scrolls
   with it, so there's nothing to keep up with the scrolling. It covers the
   stretch around what's on screen, and moves along once the view nears its edge.
   The boxes that float over a page are opaque, so each carries a patch of the
   page's texture, kept lined up with what's around it.

   With animations off (the toggle, or prefers-reduced-motion) the texture holds
   still. Without WebGL, or canvases that can be copied (some privacy extensions
   block them), the site simply keeps its flat background.
   ========================================================================== */

const PX = 4; // block size, CSS px
const FPS = 16; // steps per second while animating
const REPATCH = 8; // ...of which this many to each fresh copy for the patches
const SPEED = 0.2; // drift speed (1 = the lab's default)
const UNIT = 640; // CSS px per noise unit — the cloud size picked in the lab
const MARGIN = 0.75; // screens of texture drawn beyond each edge of the view
const SLACK = 0.25; // redraw once the view is this close (in screens) to the drawn edge
const SPARE = 32; // blocks of texture a patch has above and below the ones it shows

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
type Uniforms = Record<'uRes' | 'uRowOff' | 'uT', WebGLUniformLocation | null>;
type Sky = {
  canvas: HTMLCanvasElement;
  gl: WebGLRenderingContext;
  at: Uniforms | null; // null: can't be drawn (it isn't ready yet, or the context is lost)
  page: Page | null; // whose background it is
};
const skies: Sky[] = [];

const options: WebGLContextAttributes = {
  antialias: false,
  depth: false,
  powerPreference: 'low-power',
  preserveDrawingBuffer: true, // it's copied from between steps, too
};
// No graphics chip to draw with: it still can be, on the processor, but not 16
// times a second. The texture shows, holding still.
let slow = false;

async function makeSky(): Promise<Sky | null> {
  const canvas = document.createElement('canvas');
  let gl = canvas.getContext('webgl', { ...options, failIfMajorPerformanceCaveat: true });
  const byHand = !gl;
  gl ??= canvas.getContext('webgl', options);
  if (!gl) return null;
  slow ||= byHand;
  const sky: Sky = { canvas, gl, at: null, page: null };
  await build(sky);
  if (!sky.at) return null;
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); sky.at = null; });
  canvas.addEventListener('webglcontextrestored', async () => { await build(sky); drawAll(); });
  return sky;
}

/* Compiling can take a while on some machines, so where the browser will do it
   in the background, let it, and look in every so often. */
async function build(sky: Sky): Promise<void> {
  const { gl } = sky;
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
  sky.at = {
    uRes: gl.getUniformLocation(program, 'uRes'),
    uRowOff: gl.getUniformLocation(program, 'uRowOff'),
    uT: gl.getUniformLocation(program, 'uT'),
  };
}

function drawClouds({ canvas, gl }: Sky, at: Uniforms, firstRow: number): void {
  gl.viewport(0, 0, canvas.width, canvas.height);
  gl.uniform2f(at.uRes, canvas.width, canvas.height);
  gl.uniform1f(at.uRowOff, firstRow);
  gl.uniform1f(at.uT, (held ?? now()) + 40);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
}

/* Time keeps running across page loads, wrapping every ~14 hours so the
   shader's floats stay precise. `held` is where it stopped, while it's stopped. */
const now = (): number => ((Date.now() / 1000) * SPEED) % 10000;
let held: number | null = null;

/* ── Putting them behind each page ────────────────────────────────────────── */
type Page = {
  box: HTMLElement; // (holds its canvas)
  scroller: HTMLElement;
  cols: number; // the stretch of the page that's drawn, in blocks
  rows: number;
  first: number;
  patches: Patch[];
};
type Patch = {
  box: HTMLElement;
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  col: number; // where on the page its top left corner is, in blocks
  row: number;
};

function boxIn(host: Element): HTMLElement {
  const box = document.createElement('div');
  box.className = 'tex';
  host.prepend(box);
  return box;
}
function patchOn(host: Element): Patch {
  const canvas = document.createElement('canvas');
  const box = boxIn(host);
  box.append(canvas);
  return { box, canvas, ctx: canvas.getContext('2d')!, col: 0, row: 0 };
}
function size(canvas: HTMLCanvasElement, cols: number, rows: number): void {
  if (canvas.width === cols && canvas.height === rows) return;
  canvas.width = cols;
  canvas.height = rows;
  canvas.style.width = `${cols * PX}px`;
  canvas.style.height = `${rows * PX}px`;
}

const writeups = [...document.querySelectorAll<HTMLElement>('.writeup')];
const known = new Map<Element, Page>();
function pageOf(writeup: HTMLElement | null): Page {
  const host = writeup?.querySelector('.writeup-page') ?? document.body;
  let page = known.get(host);
  if (!page) {
    const floating = [...host.querySelectorAll(FLOATING)].filter((el) => el.closest('.writeup') === writeup);
    page = { box: boxIn(host), scroller: writeup ?? document.documentElement, cols: 0, rows: 0, first: 0, patches: floating.map(patchOn) };
    known.set(host, page);
  }
  return page;
}

/* What's on show: the open write-up (for a moment there can be two), or the page they
   all lie over. That's still on show when one has only been laid out ready for a click. */
const root = document.documentElement;
function showing(): Page[] {
  const pages = writeups.filter((w) => !w.hidden).map(pageOf);
  return root.classList.contains('view-open') ? pages : [...pages, pageOf(null)];
}

/* A page's canvas: the one it has already, or else one from a page out of sight.
   (Home can still be seen while a write-up spreads over it, so it's asked last.) */
function skyOf(page: Page): Sky {
  const seen = showing();
  const claim = (sky: Sky): number => {
    if (sky.page === page) return 0;
    if (!sky.page) return 1;
    return seen.includes(sky.page) ? 4 : sky.page === pageOf(null) ? 3 : 2;
  };
  const sky = skies.reduce((a, b) => (claim(b) < claim(a) ? b : a));
  sky.page = page;
  return sky;
}

const columns = (page: Page): number => Math.ceil(page.box.clientWidth / PX);

function draw(page: Page, afresh: boolean): void {
  const sky = skyOf(page);
  const cols = columns(page);
  if (!sky.at || sky.gl.isContextLost() || !cols || document.hidden) return; // what's on screen holds still
  const screen = window.innerHeight;
  page.cols = cols;
  page.rows = Math.ceil((screen * (1 + 2 * MARGIN)) / PX);
  page.first = Math.max(0, Math.floor((page.scroller.scrollTop - screen * MARGIN) / PX));
  size(sky.canvas, page.cols, page.rows);
  drawClouds(sky, sky.at, page.first);
  sky.canvas.style.transform = `translateY(${page.first * PX}px)`;
  if (page.box.firstChild !== sky.canvas) page.box.replaceChildren(sky.canvas);
  patch(page, afresh);
}

const drawAll = (afresh = true): void => showing().forEach((page) => draw(page, afresh));

/* Phones take the graphics away from a tab in the background. So that nothing's
   missing on the way back, it's left with a plain copy of what was on show. */
function leaveCopy(page: Page): void {
  const { canvas } = skyOf(page);
  if (page.box.firstChild !== canvas) return; // it has one, or there's nothing to copy
  const copy = canvas.cloneNode() as HTMLCanvasElement;
  copy.getContext('2d')?.drawImage(canvas, 0, 0);
  page.box.replaceChildren(copy);
}

/* Each floating box shows the bit of its page's texture that it's covering. Copying
   that takes more work than drawing the lot, so it's done as seldom as possible. A
   patch has some to spare, so that as the page scrolls it can just slide along. And
   as only a few blocks in thousands change at each step, very slightly, a fresh copy
   twice a second is enough. */
function patch(page: Page, afresh: boolean): void {
  const { canvas, at } = skyOf(page);
  if (!at) return;
  const origin = page.box.getBoundingClientRect();
  for (const p of page.patches) {
    const box = p.box.getBoundingClientRect();
    if (!box.width) continue; // not showing one just now
    const x = box.left - origin.left, y = box.top - origin.top;
    const col = Math.floor(x / PX), row = Math.floor(y / PX);
    const cols = Math.ceil(box.width / PX) + 1, rows = Math.ceil(box.height / PX) + 1;
    const covered = col === p.col && cols === p.canvas.width && row >= p.row && row + rows <= p.row + p.canvas.height;
    if (afresh || !covered) {
      p.col = col;
      p.row = row - SPARE;
      size(p.canvas, cols, rows + 2 * SPARE);
      p.ctx.globalCompositeOperation = 'copy'; // over whatever it held
      p.ctx.drawImage(canvas, -p.col, page.first - p.row);
    }
    p.canvas.style.transform = `translate(${p.col * PX - x}px, ${p.row * PX - y}px)`;
  }
}

/* Whether a scroll or a resize calls for a new texture: only if something on
   screen is about to leave the drawn stretch, or the page has changed width. (A
   phone's toolbar sliding away resizes the page again and again as you scroll;
   that alone needs nothing.) */
function outgrown(page: Page): boolean {
  const screen = window.innerHeight, slack = screen * SLACK;
  const top = page.scroller.scrollTop, start = page.first * PX, end = start + page.rows * PX;
  return page.cols !== columns(page) || (start > 0 && top - slack < start) || top + screen + slack > end;
}

/* ── Keeping it going ─────────────────────────────────────────────────────── */
async function start(): Promise<void> {
  if (!document.createElement('canvas').getContext('2d')) return;
  const sky = await makeSky();
  if (!sky) return;
  skies.push(sky);
  const follow = (): void => {
    const pages = showing();
    if (pages.some(outgrown)) drawAll();
    else pages.forEach((page) => patch(page, false));
  };

  // 16 steps a second, unless animations are off. It also sits out page changes
  // (half a second is nothing at this speed), which leaves them the machine.
  let timer = 0;
  let steps = 0;
  const step = (): void => { if (!root.classList.contains('fizzing')) drawAll(++steps % REPATCH === 0); };
  const run = (): void => {
    const on = !slow && !root.classList.contains('reduce-motion');
    if (on === !!timer) return;
    held = on ? null : now();
    if (on) timer = window.setInterval(step, 1000 / FPS);
    else { clearInterval(timer); timer = 0; }
  };

  held = now();
  drawAll();
  run();
  root.classList.add('bg-texture');

  new MutationObserver(run).observe(root, { attributes: true, attributeFilter: ['class'] });
  // Last in the frame, after anything else that answers a scroll or a resize (the
  // description panel pins itself), so the patches line up with where it's all ended up.
  const soon = (): void => { requestAnimationFrame(follow); };
  document.addEventListener('scroll', soon, { capture: true, passive: true });
  window.addEventListener('resize', soon);
  // A page change shows and hides write-ups; this runs before they're painted.
  const shown = new MutationObserver(() => drawAll());
  writeups.forEach((w) => shown.observe(w, { attributes: true, attributeFilter: ['hidden'] }));

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) showing().forEach(leaveCopy);
    else drawAll();
  });

  // The second canvas can wait till the first page is up. (A page opened before it's
  // ready takes home's, so home goes plain for the moment it takes to be covered.)
  const other = await makeSky();
  if (other) skies.push(other);
}
start();
