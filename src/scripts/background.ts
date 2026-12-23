/* ============================================================================
   Page background — a slowly drifting, dithered pixel-cloud texture in place
   of the flat off-white. Chosen in /lab2 as "C07 dithered 4px · greys ·
   4 levels · 16 steps/s · speed 0.20× · strength 100% · size 1.00× · no grain".

   A WebGL fragment shader draws the clouds into a small offscreen canvas — one
   texel per 4px block, covering the stretch of page around what's on screen —
   which is exported as a BMP (see draw()) and painted (pixelated) onto every
   surface that used to show --bg. It's set on the page, not the screen: each surface's
   background is offset by where that surface sits on its page (the document,
   or an open write-up, which scrolls inside itself), so the texture scrolls
   natively with the content. (No `background-attachment: fixed` — iOS ignores
   it.)

   Buttons that fill red on hover keep their fill (CSS drops the texture
   then); the see-through text boxes show the card's texture behind them. With
   animations off (the toggle, or prefers-reduced-motion) the texture holds
   still. Without WebGL the site simply keeps its flat background.
   ========================================================================== */

const PX = 4; // block size, CSS px
const FPS = 16; // steps per second while animating
const SPEED = 0.2; // drift speed (1 = the lab's default)
const UNIT = 640; // CSS px per noise unit — the cloud size picked in the lab
const MARGIN = 0.75; // screens of texture drawn beyond each edge of the view
const SLACK = 0.25; // redraw once the view is this close (in screens) to the drawn edge

// Everything that showed the flat off-white (and the description panel's
// white). The red-filling buttons and the animations toggle swap the texture
// for their fill on hover / while on — see global.css.
const SURFACES = [
  'html', 'body', '.tile--contact', '.tile--photo', '.tile--photo .tile-media', '.tile--about',
  '.more-tile--photo', '.more-tile--photo .tile-media', '.writeup', '.writeup-bar', '.essay-tile',
  '.nav-desc', '.nav-essays', '.essay-back', '.nav-mini--anim', '.clip-themes', '.pin-pause',
].join(', ');

const FRAGMENT = `
  precision highp float;
  uniform vec2 uRes;      // canvas size, texels
  uniform float uRowOff;  // page row (in blocks) of the canvas's top row
  uniform float uT;       // time, already scaled by SPEED
  const float SCALE = ${(PX / UNIT).toFixed(6)};
  const vec3 F = vec3(0.98);                   // --bg, #fafafa
  const vec3 MID = vec3(0.958, 0.956, 0.950);
  const vec3 DEEP = vec3(0.938, 0.935, 0.927);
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
    float k = min(floor(b) + (fract(b) > bayer8(cell) ? 1.0 : 0.0), 3.0) / 3.0;
    vec3 c = k < 0.5 ? mix(F, MID, k * 2.0) : mix(MID, DEEP, k * 2.0 - 1.0);
    gl_FragColor = vec4(c.bgr, 1.0); // blue-green-red: the byte order a BMP wants
  }`;

function setup(): void {
  const canvas = document.createElement('canvas');
  const gl = canvas.getContext('webgl', { antialias: false });
  if (!gl) return;
  const shader = (type: number, src: string): WebGLShader | null => {
    const s = gl.createShader(type);
    if (!s) return null;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null;
  };
  type Uniforms = Record<'uRes' | 'uRowOff' | 'uT', WebGLUniformLocation | null>;
  function build(): Uniforms | null {
    const vs = shader(gl!.VERTEX_SHADER, 'attribute vec2 a; void main() { gl_Position = vec4(a, 0.0, 1.0); }');
    const fs = shader(gl!.FRAGMENT_SHADER, FRAGMENT);
    const prog = gl!.createProgram();
    if (!vs || !fs || !prog) return null;
    gl!.attachShader(prog, vs);
    gl!.attachShader(prog, fs);
    gl!.linkProgram(prog);
    if (!gl!.getProgramParameter(prog, gl!.LINK_STATUS)) return null;
    gl!.useProgram(prog);
    gl!.bindBuffer(gl!.ARRAY_BUFFER, gl!.createBuffer());
    gl!.bufferData(gl!.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl!.STATIC_DRAW); // one full-screen triangle
    const loc = gl!.getAttribLocation(prog, 'a');
    gl!.enableVertexAttribArray(loc);
    gl!.vertexAttribPointer(loc, 2, gl!.FLOAT, false, 0, 0);
    return {
      uRes: gl!.getUniformLocation(prog, 'uRes'),
      uRowOff: gl!.getUniformLocation(prog, 'uRowOff'),
      uT: gl!.getUniformLocation(prog, 'uT'),
    };
  }
  let uniforms = build();
  if (!uniforms) return;

  const root = document.documentElement;
  const surfaces = [...document.querySelectorAll<HTMLElement>(SURFACES)];
  surfaces.forEach((el) => el.classList.add('bg-surface'));
  root.classList.add('bg-texture');

  const scrolling = (): HTMLElement => (document.scrollingElement as HTMLElement) ?? root;
  const openWriteups = (): HTMLElement[] => [...document.querySelectorAll<HTMLElement>('.writeup:not([hidden])')];
  const animated = (): boolean => !root.classList.contains('reduce-motion');
  // Time keeps running across page loads (the project pages are separate
  // documents), wrapping every ~14 hours so the shader's floats stay precise.
  const now = (): number => ((Date.now() / 1000) * SPEED) % 10000;
  let frozenAt = now();
  let covered = { start: 0, end: 0, cols: 0 }; // the stretch of page on show

  /* Each surface's offset on its page: the document, or — inside an open
     write-up — that write-up's scrolling content. A write-up's own background
     uses `background-attachment: local`, so it needs no offset at all. */
  function place(): void {
    for (const el of surfaces) {
      if (el === root || el === document.body || el.classList.contains('writeup')) continue;
      if (!el.getClientRects().length) continue; // hidden — placed when shown
      const r = el.getBoundingClientRect();
      const page = el.parentElement?.closest<HTMLElement>('.writeup');
      let x = r.left + window.scrollX, y = r.top + window.scrollY;
      if (page) {
        const p = page.getBoundingClientRect();
        x = r.left - (p.left + page.clientLeft) + page.scrollLeft;
        y = r.top - (p.top + page.clientTop) + page.scrollTop;
      }
      const tx = String(Math.round(x)), ty = String(Math.round(y));
      if (el.style.getPropertyValue('--tx') !== tx) el.style.setProperty('--tx', tx);
      if (el.style.getPropertyValue('--ty') !== ty) el.style.setProperty('--ty', ty);
    }
  }

  // How far down every scroller that's on show has scrolled: the document, plus
  // any open write-up. If they're far apart, only the open write-up counts — the
  // grid is hidden behind it (a phone keeps the page where it was when a project
  // opens). Never negative: Safari's scrollTop is, while it bounces at the top.
  function views(): number[] {
    const tops = [scrolling(), ...openWriteups()].map((s) => Math.max(0, s.scrollTop));
    const apart = Math.max(...tops) - Math.min(...tops) > window.innerHeight * 1.5;
    return apart ? tops.slice(-1) : tops;
  }

  // The stretch of page to draw: those views, with a margin either side.
  function range(): [number, number] {
    const vh = window.innerHeight, m = vh * MARGIN, tops = views();
    return [Math.max(0, Math.min(...tops) - m), Math.max(...tops) + vh + m];
  }

  const columns = (): number => Math.ceil(root.clientWidth / PX);

  // Renders the clouds for the stretch of page around the view into the
  // (offscreen) canvas, and says which stretch that is.
  type Stretch = { start: number; end: number; size: string; cols: number; rows: number };
  function render(): Stretch | null {
    if (!uniforms || gl!.isContextLost()) return null; // what's on screen holds still
    const [from, to] = range();
    const start = Math.floor(from / PX) * PX;
    const cols = columns(), rows = Math.ceil((to - start) / PX);
    if (!cols || rows <= 0) return null;
    if (canvas.width !== cols || canvas.height !== rows) { canvas.width = cols; canvas.height = rows; }
    gl!.viewport(0, 0, cols, rows);
    gl!.uniform2f(uniforms.uRes, cols, rows);
    gl!.uniform1f(uniforms.uRowOff, start / PX);
    gl!.uniform1f(uniforms.uT, (animated() ? now() : frozenAt) + 40);
    gl!.drawArrays(gl!.TRIANGLES, 0, 3);
    return { start, end: start + rows * PX, size: `${cols * PX}px ${rows * PX}px`, cols, rows };
  }

  // The canvas as an uncompressed 32-bit BMP. There's nothing to encode, so
  // making it costs only the GPU read-back (~1 ms). Rows run bottom-up in both
  // a BMP and readPixels, so they go in as they come; the shader has already
  // written each pixel's channels in BMP's blue-green-red order.
  let pixels = new Uint8Array(0);
  function bmp({ cols, rows }: Stretch): Blob {
    const size = cols * rows * 4;
    if (pixels.length !== size) pixels = new Uint8Array(size);
    gl!.readPixels(0, 0, cols, rows, gl!.RGBA, gl!.UNSIGNED_BYTE, pixels);
    const head = new DataView(new ArrayBuffer(54));
    head.setUint16(0, 0x4d42, true); // "BM"
    head.setUint32(2, 54 + size, true); // file size
    head.setUint32(10, 54, true); // where the pixels start
    head.setUint32(14, 40, true); // BITMAPINFOHEADER
    head.setInt32(18, cols, true);
    head.setInt32(22, rows, true); // positive: bottom-up
    head.setUint16(26, 1, true); // planes
    head.setUint16(28, 32, true); // bits per pixel (compression 0: none)
    head.setUint32(34, size, true);
    return new Blob([head.buffer, pixels], { type: 'image/bmp' });
  }

  // Puts a rendered texture on every surface, on top of the one it replaces. A
  // browser may take a frame or two to load or decode a background image even
  // when the page has already loaded it, and paints nothing until then — on its
  // own, the texture would blink out to the flat colour. With the last one still
  // underneath, all that shows is a step 1/16 s old. Set on the surfaces
  // themselves (non-inherited — see global.css), so only they restyle.
  let shown: { url: string; s: Stretch } | null = null;
  function show(url: string, s: Stretch): void {
    const layer = (name: string, url: string, s: Stretch): [string, string][] =>
      [[`--${name}`, `url("${url}")`], [`--${name}-size`, s.size], [`--${name}-top`, String(s.start)]];
    const props = [...layer('tex', url, s), ...(shown ? layer('tex-was', shown.url, shown.s) : [])];
    for (const el of surfaces) {
      for (const [k, v] of props) if (el.style.getPropertyValue(k) !== v) el.style.setProperty(k, v);
    }
    shown = { url, s };
    covered = { start: s.start, end: s.end, cols: s.cols };
  }

  // Draws the texture and shows it: 16 times a second while animating, and
  // whenever the view nears the edge of what's drawn. The frame goes over as a
  // BMP behind a short blob: URL, loaded before it's swapped in, which costs the
  // page ~3 ms. (Not a data: URL: Safari loads those late, so the page blinked,
  // and its ~100 KB of text is slow to parse into every surface's style. Not
  // canvas.toBlob: Chrome only encodes that PNG in idle time, which here took
  // about a second per step. And it waits for `load`, not img.decode(), which
  // only settles once frames are drawn.)
  let inFlight: { at: number } | null = null;
  const held: { url: string; img: HTMLImageElement }[] = [];
  function draw(): void {
    // One at a time: if the last is still loading, skip this one (a draw stuck
    // for a whole second is given up on).
    if (inFlight && performance.now() - inFlight.at < 1000) return;
    const s = render();
    if (!s) return;
    const mine = { at: performance.now() };
    inFlight = mine;
    const url = URL.createObjectURL(bmp(s));
    const img = new Image();
    img.onload = () => {
      if (inFlight !== mine) { URL.revokeObjectURL(url); return; } // given up on
      inFlight = null;
      show(url, s);
      // Hold on to the two images on the surfaces and the one before them (they
      // may still be painting it until their restyle); free anything older.
      held.push({ url, img });
      while (held.length > 3) URL.revokeObjectURL(held.shift()!.url);
      cover(); // in case the view moved on while it loaded
    };
    img.onerror = () => {
      if (inFlight === mine) inFlight = null;
      URL.revokeObjectURL(url);
    };
    img.src = url;
  }

  // Redraws only if something on screen is about to leave the drawn stretch, or
  // the page has changed width. (A phone's toolbar sliding away fires `resize`
  // again and again as you scroll; that alone needs no new texture.)
  function cover(): void {
    const vh = window.innerHeight, slack = vh * SLACK;
    const out = views().some((top) => Math.max(0, top - slack) < covered.start || top + vh + slack > covered.end);
    if (out || covered.cols !== columns()) draw();
  }

  // The graphics context can be taken away (phones do it to background tabs).
  // Drawing with a lost one would paint the page black, so the last texture stays
  // put (see render) until the context comes back and everything's set up again.
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); uniforms = null; });
  canvas.addEventListener('webglcontextrestored', () => { uniforms = build(); draw(); });

  // The animation loop. It stops itself when animations are switched off (the
  // texture then holds still; scrolling and views still keep it placed and
  // covered) and is restarted by the class observer below when they're back.
  let running = false;
  function tick(): void {
    running = animated();
    if (!running) return;
    setTimeout(tick, 1000 / FPS);
    if (document.hidden) return;
    place();
    draw();
  }

  document.addEventListener('scroll', () => { place(); cover(); }, { capture: true, passive: true });
  addEventListener('resize', () => { place(); cover(); });
  // A view opening or closing unhides / hides its write-up.
  new MutationObserver(() => requestAnimationFrame(() => { place(); cover(); }))
    .observe(document.body, { subtree: true, attributes: true, attributeFilter: ['hidden'] });
  // html.view-open and the animations toggle (html.reduce-motion). Switching
  // animations off just freezes the clock — the texture on screen is the
  // latest step already, so there's nothing to redraw.
  new MutationObserver(() => {
    if (!animated()) frozenAt = now();
    else if (!running) tick();
    place();
    cover();
  }).observe(root, { attributes: true, attributeFilter: ['class'] });

  place();
  draw();
  tick();
}

setup();
