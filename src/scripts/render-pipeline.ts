/* ============================================================================
   Render Pipeline: the three parts of that page that move.

     • drift    the picture at the top, always part way between Rhino and render
     • tryIt    "Try for yourself": menus that change what the tentacle's made of
     • cutLog   the log, and the part you drag around inside it

   Each only wakes up once its part of the page is nearly on screen, and all three
   hold still while they're out of sight. site.ts calls initPipeline once for every
   write-up; it does nothing on any other page. (The pinned window further up is
   Panopsis's, and lives in site.ts.)
   ========================================================================== */
const PICTURES = '/images/render-pipeline/';
const root = document.documentElement;
const calm = (): boolean => root.classList.contains('reduce-motion');
const all = <T extends Element = HTMLElement>(sel: string, from: ParentNode): T[] => Array.from(from.querySelectorAll<T>(sel));

const asked = new Map<string, Promise<HTMLImageElement | null>>();
function picture(name: string): Promise<HTMLImageElement | null> {
  let coming = asked.get(name);
  if (!coming) {
    coming = new Promise((done) => {
      const img = new Image();
      img.onload = () => done(img);
      img.onerror = () => { asked.delete(name); done(null); }; // (it can be asked for again)
      img.src = PICTURES + name;
    });
    asked.set(name, coming);
  }
  return coming;
}

/* Runs `wake` the first time an element comes within a screen of being seen, and
   `seen` each time it comes on or off the screen itself. */
function whenNear(el: Element, wake: () => void, seen?: (on: boolean) => void): void {
  const near = new IntersectionObserver((hits) => {
    if (!hits.some((h) => h.isIntersecting)) return;
    near.disconnect();
    wake();
  }, { root: el.closest('.writeup'), rootMargin: '100% 0px' }); // (the write-up does the scrolling: measured from the window, the margin counts for nothing)
  near.observe(el);
  if (seen) new IntersectionObserver((hits) => seen(hits[hits.length - 1].isIntersecting)).observe(el);
}

/* Smooth noise, 0 to 1. */
const smooth = (t: number): number => t * t * (3 - 2 * t);
function hash(x: number, y: number, z: number): number {
  const v = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453;
  return v - Math.floor(v);
}
function noise(x: number, y: number, z: number): number {
  const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z);
  const u = smooth(x - i), v = smooth(y - j), w = smooth(z - k);
  const row = (b: number, c: number): number => hash(i, b, c) * (1 - u) + hash(i + 1, b, c) * u;
  const sheet = (c: number): number => row(j, c) * (1 - v) + row(j + 1, c) * v;
  return sheet(k) * (1 - w) + sheet(k + 1) * w;
}

/* ── Drift ────────────────────────────────────────────────────────────────────
   The render lies over the Rhino view in clumps of small squares, and the edge
   between the two wanders, at the pace of the clouds behind the page. It never
   finishes, and it doesn't answer to the mouse.

   cover.jpg is this picture at its first moment, so nothing changes when the moving
   one takes over from it. */
const COLS = 135, ROWS = 92; // squares across the whole picture, about 4px each at the size it's shown
const CELL = 10; // canvas pixels per square
const CLUMP = 15; // squares: how big the clumps are
const STEPS = 12; // redraws a second
const PACE = 0.045; // how fast the edge wanders

function drift(img: HTMLImageElement): void {
  const canvas = document.createElement('canvas');
  canvas.className = 'drift';
  canvas.width = COLS * CELL;
  canvas.height = ROWS * CELL;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  let ready = false, seen = false, going = false, last = 0, layers: HTMLCanvasElement[] = [];
  let time = 6.3; // starts at a moment when the whole claw is render
  const on = new Uint8Array(COLS * ROWS); // which squares show the render

  // One square is rendered if it's far enough to the left, give or take the noise. The
  // claw is there, so it's nearly always the render that shows it.
  const rendered = (i: number, j: number): boolean => {
    const x = i / CLUMP + time * 0.35, y = j / CLUMP, z = time;
    const n = noise(x, y, z) * 0.62 + noise(x * 2.3 + 7, y * 2.3, z * 1.6 + 3) * 0.38;
    return (0.63 - i / COLS) * 1.05 + (n - 0.5) * 1.5 > 0;
  };
  function draw(afresh: boolean): void {
    for (let j = 0; j < ROWS; j++) {
      let from = 0, what = -1; // squares that change the same way are drawn in one go
      for (let i = 0; i <= COLS; i++) {
        let next = -1;
        if (i < COLS) {
          const now = rendered(i, j) ? 1 : 0;
          if (afresh || now !== on[j * COLS + i]) next = now;
          on[j * COLS + i] = now;
        }
        if (next === what) continue;
        if (what >= 0) ctx!.drawImage(layers[what], from * CELL, j * CELL, (i - from) * CELL, CELL, from * CELL, j * CELL, (i - from) * CELL, CELL);
        from = i;
        what = next;
      }
    }
  }
  function step(now: number): void {
    if (!seen || calm() || document.hidden) { going = false; last = 0; return; }
    requestAnimationFrame(step);
    if (last && now - last < 1000 / STEPS) return;
    time += last ? Math.min(0.2, (now - last) / 1000) * PACE : 0;
    last = now;
    draw(false);
  }
  const go = (): void => { if (ready && seen && !going && !calm()) { going = true; requestAnimationFrame(step); } };
  whenNear(img, async () => {
    const both = await Promise.all([picture('drift/rhino.webp'), picture('drift/render.webp')]);
    if (!both[0] || !both[1]) return; // the still one stays
    layers = both.map((pic) => {
      const c = document.createElement('canvas');
      c.width = canvas.width;
      c.height = canvas.height;
      const x = c.getContext('2d')!;
      x.imageSmoothingQuality = 'high';
      x.drawImage(pic!, 0, 0, c.width, c.height);
      return c;
    });
    draw(true);
    img.after(canvas);
    ready = true;
    go();
  }, (is) => { seen = is; go(); });
  document.addEventListener('visibilitychange', go);
  new MutationObserver(go).observe(root, { attributeFilter: ['class'] }); // (animations switched back on)
}

/* ── Try for yourself ─────────────────────────────────────────────────────────
   One picture made of layers. The base is the whole scene; every other material is a
   render of one part, cut out to its own shape and laid over it. So 13 renders make
   all 256 versions in a setting, and only the ones that get chosen are ever fetched.

   The files are try/<setting>.webp for the base and try/<setting>-<part>-<material>.webp
   for the rest. A part's first material in the menu is the one in the base, so it has
   no file. Neon also has try/<setting>-spill-glow.webp: the light it throws around it. */
type Box = readonly [x: number, y: number, w: number, h: number];
const FRAME = { w: 2306, h: 1026 }; // the base picture
const BOXES: Record<string, Box> = { wing: [702.8, 15.9, 906.9, 535.2], vertebra: [850.5, 204.9, 436.8, 821.1], tendon: [776.6, 158.8, 559.1, 867.2], claw: [734.6, 277.9, 209.7, 199.3] }; // where each part's cut-outs go on it
const LAYERS = ['wing', 'vertebra', 'tendon', 'claw']; // bottom to top
const SQUARE = 14; // the size of the squares a change spreads in

function tryIt(el: HTMLElement): void {
  const canvas = el.querySelector<HTMLCanvasElement>('.try-picture')!;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  canvas.width = FRAME.w;
  canvas.height = FRAME.h;
  const buttons = (kind: string): HTMLButtonElement[] => all<HTMLButtonElement>(`button[data-${kind}]`, el);
  const first = Object.fromEntries(LAYERS.map((p) => [p, el.querySelector<HTMLElement>(`[data-materials="${p}"] button`)!.dataset.material!]));
  const chosen = { ...first };
  let part = 'wing', setting = 'corridor', turn = 0, fading = 0;

  const fileOf = (p: string, material: string): string => `try/${setting}-${p}-${material}.webp`;
  async function compose(): Promise<HTMLCanvasElement | null> {
    const picked = LAYERS.filter((p) => chosen[p] !== first[p]).map((p): [Box, string, GlobalCompositeOperation] => [BOXES[p], fileOf(p, chosen[p]), 'source-over']);
    if (chosen.tendon === 'glow') picked.push([BOXES.tendon, fileOf('spill', 'glow'), 'screen']);
    const [base, ...cuts] = await Promise.all([picture(`try/${setting}.webp`), ...picked.map(([, file]) => picture(file))]);
    if (!base) return null;
    const c = document.createElement('canvas');
    c.width = FRAME.w;
    c.height = FRAME.h;
    const x = c.getContext('2d')!;
    x.drawImage(base, 0, 0, FRAME.w, FRAME.h);
    picked.forEach(([box, , how], i) => {
      if (!cuts[i]) return;
      x.globalCompositeOperation = how;
      x.drawImage(cuts[i]!, ...box);
    });
    return c;
  }
  /* The new picture spreads out from the part that changed, in clumps of squares. */
  async function show(from?: Box): Promise<void> {
    const mine = ++turn;
    const next = await compose();
    if (!next || mine !== turn) return; // (something else was chosen meanwhile)
    if (!from || calm() || document.hidden) { ctx!.drawImage(next, 0, 0); return; }
    const cx = from[0] + from[2] / 2, cy = from[1] + from[3] / 2, far = Math.hypot(Math.max(cx, FRAME.w - cx), Math.max(cy, FRAME.h - cy));
    const squares: [when: number, x: number, y: number][] = [];
    for (let y = 0; y < FRAME.h; y += SQUARE) {
      for (let x = 0; x < FRAME.w; x += SQUARE) squares.push([(Math.hypot(x - cx, y - cy) / far) * 0.62 + noise(x / 84, y / 84, mine) * 0.5, x, y]);
    }
    squares.sort((a, b) => a[0] - b[0]);
    const start = performance.now(), lo = squares[0][0], hi = squares[squares.length - 1][0];
    let n = 0;
    const step = (now: number): void => {
      if (mine !== turn) { ctx!.drawImage(next, 0, 0); return; }
      const upTo = lo + (hi - lo) * Math.min(1, (now - start) / 560);
      for (; n < squares.length && squares[n][0] <= upTo; n++) ctx!.drawImage(next, squares[n][1], squares[n][2], SQUARE, SQUARE, squares[n][1], squares[n][2], SQUARE, SQUARE);
      if (n < squares.length) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  const press = (b: HTMLElement, on: boolean): void => { b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); };
  function menus(): void {
    buttons('part').forEach((b) => press(b, b.dataset.part === part));
    buttons('setting').forEach((b) => press(b, b.dataset.setting === setting));
    all('[data-materials]', el).forEach((list) => {
      const p = list.dataset.materials!;
      list.hidden = p !== part;
      all('button', list).forEach((b) => press(b, b.dataset.material === chosen[p]));
    });
    const said = LAYERS.map((p) => `${p}, ${el.querySelector(`[data-materials="${p}"] .on`)!.textContent!.trim()}`).join('; ');
    canvas.setAttribute('aria-label', `The winged tentacle: ${said}`);
  }
  /* The part's outline: up while its button is pointed at, and for a moment once it's
     picked. Then it gets out of the way, so what's changing can be seen. */
  const outline = (p: string | null): void => { el.dataset.outline = p ?? ''; };
  buttons('part').forEach((b) => {
    b.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') { clearTimeout(fading); outline(b.dataset.part!); } });
    b.addEventListener('pointerleave', () => outline(null));
    b.addEventListener('click', () => {
      part = b.dataset.part!;
      menus();
      outline(part);
      clearTimeout(fading);
      fading = window.setTimeout(outline, 1400, null);
      all('button', el.querySelector(`[data-materials="${part}"]`)!).forEach((m) => { if (m.dataset.material !== first[part]) picture(fileOf(part, m.dataset.material!)); }); // likely next
    });
  });
  buttons('material').forEach((b) => b.addEventListener('click', () => { chosen[part] = b.dataset.material!; outline(null); menus(); show(BOXES[part]); }));
  buttons('setting').forEach((b) => b.addEventListener('click', () => { setting = b.dataset.setting!; menus(); show([FRAME.w / 2, FRAME.h / 2, 0, 0]); }));
  menus();
  whenNear(el, () => show().then(() => el.classList.add('ready')));
}

/* ── Cut from a log ───────────────────────────────────────────────────────────
   The lamp's body was rendered twice, once in a pale wood and once in a dark one.
   Comparing the two gives the light on every pixel, and the gloss on top of it. For
   each pixel, the browser works out where that bit of the part sits in the tree, what
   the wood is like there (rings, fibres, knots, sapwood), and puts it in that light.
   So the grain is worked out afresh as the part is dragged.

   log/part.bin is the part's shape, cut down to 7,000 triangles: how many corners and
   triangles it has (two 32-bit numbers), each corner in fiftieths of a millimetre
   (three 16-bit numbers), then the triangles (three 16-bit numbers each). */
const TREE = 400; // mm, the log's radius
const REACH = 300; // ...how far from the middle the part can go
const RING = 17; // ...how thick a ring is, more or less. Smaller gives more rings
const VIEW = { w: 1512, h: 1026 }; // the two renders
const MIDDLE = [-52, 0]; // where the part's middle is, in the render's own millimetres
const ACROSS = [0.47196, 0.88162]; // the direction in the scene that runs left to right in the picture
const CAMERA = [1.520772, 2.840769, -1.440446e-07, -0.1020964, -1.438545, 0.7701083, 4.459387, -1.18913, -0.8279355, 0.4432256, -0.3436244, 1.641745, -0.827934, 0.4432248, -0.3436237, 1.643741]; // the render's camera, row by row

const WOOD = `
  float h3(vec3 p){p=fract(p*.3183099+vec3(.71,.113,.419));p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
  float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
  float fb(vec3 p){return n3(p)*.53+n3(p*2.03+7.1)*.29+n3(p*4.1+3.7)*.18;}
  // A branch, growing out from the middle of the tree: how old the wood is there.
  float branch(vec2 q,float z,float turn,float at){vec3 d=normalize(vec3(cos(turn),sin(turn),.42)),b=vec3(q,z-at);float s=dot(b,d);return s<0.?1e3:s*.80+length(b-d*s)*2.7;}
  // p is measured from the middle of the tree, in mm. Answers the wood's colour there, and in w how high its surface stands.
  vec4 wood(vec3 p){
    vec2 q=p.xy+(vec2(fb(p/vec3(170.,170.,460.)),fb(p/vec3(170.,170.,460.)+31.))-.5)*50.+(vec2(n3(p/vec3(34.,34.,170.)),n3(p/vec3(34.,34.,170.)+9.))-.5)*6.;
    float r=length(q)*(1.+.05*sin(atan(q.y,q.x)*2.+.6)),knot=min(branch(q,p.z,.35,150.),min(branch(q,p.z,2.5,40.),branch(q,p.z,4.3,215.)));
    float age=-13.*log(exp(-r/13.)+exp(-knot/13.)),in_knot=smoothstep(-5.,7.,r-knot)*smoothstep(12.,45.,r);
    float t=age/${RING.toFixed(1)}+1.25*n3(vec3(age*.03,1.7,4.)),k=floor(t),f=t-k,w=fwidth(t),old=h3(vec3(k,3.,8.));
    float late=pow(smoothstep(.12,.95,f),2.2)*(1.-smoothstep(.96-min(w,.08),1.,f))*mix(.55,1.,old);
    late+=(1.-f)*.22*smoothstep(.35,1.,n3(vec3(t*5.5,k,2.)));                       // fainter lines inside each ring
    late=mix(late,.33,smoothstep(.30,.85,w));
    float px=length(fwidth(q)),fine=1.-smoothstep(.35,1.1,px*1.2),up=fwidth(p.z),along=mix(.42,1.,smoothstep(.15,1.6,up/(px+1e-4))); // fibres show as lines along the grain, and as fine dots across it
    float fibre=n3(vec3(q*.55,p.z*.010))*.46+n3(vec3(q*1.5,p.z*.020))*.36+mix(.5,n3(vec3(q*4.2,p.z*.045)),fine)*.18;
    float streak=smoothstep(.70,.92,n3(vec3(q*1.15+40.,p.z*.016)))*mix(.35,1.,late),tone=fb(p/vec3(70.,70.,260.)),figure=n3(vec3(q*.035,p.z*.055+tone*2.));
    float a=atan(q.y,q.x),ray=smoothstep(.74,.95,n3(vec3(a*70.,r*.11,p.z*.30)))*(1.-late);
    float sap=smoothstep(-7.,7.,r-272.-(n3(vec3(cos(a)*2.,sin(a)*2.,p.z*.006))-.5)*40.);
    vec3 c=mix(mix(vec3(.590,.315,.145),vec3(.780,.525,.285),sap),mix(vec3(.215,.066,.022),vec3(.500,.250,.100),sap),clamp(late,0.,1.));
    c*=(1.+(fibre-.5)*mix(.95,.72,sap)*along)*(1.+(tone-.5)*.50)*(1.+(figure-.5)*.20)*(1.-streak*.42)*(1.+ray*.16);
    c*=mix(vec3(1.06,.95,.84),vec3(.97,1.02,1.04),n3(p/vec3(95.,95.,300.)+5.));
    c=mix(c,vec3(.200,.070,.026)*(.75+.9*(1.-late))*(.8+.5*fibre),in_knot*.85);
    return vec4(c,late*.55+(fibre-.5)*1.1*along-streak*.6);
  }`;
const PART_VERTEX = `in vec3 a;uniform mat4 camera;uniform float backdrop;out vec3 at;
  void main(){at=a;gl_Position=backdrop>.5?vec4(a.xy,.9999,1.):camera*vec4(a/1000.,1.);}`;
const PART_PIXEL = `in vec3 at;uniform sampler2D pale,dark;uniform vec2 size,pith;uniform float backdrop;out vec4 colour;const vec3 PALE=vec3(.70,.455,.265),DARK=vec3(.40,.185,.075);${WOOD}
  void main(){vec2 uv=gl_FragCoord.xy/size;uv.y=1.-uv.y;vec3 a=texture(pale,uv).rgb,b=texture(dark,uv).rgb;if(backdrop>.5){colour=vec4(mix(a,b,.6),1.);return;}
    vec4 w=wood(vec3(at.xy-pith,at.z));a=pow(a,vec3(2.2));b=pow(b,vec3(2.2));
    vec3 lit=(a-b)/(PALE-DARK),shine=max(b-lit*DARK,0.);                               // the two renders give the light, and the gloss on top of it
    float bump=clamp((dFdy(w.w)-dFdx(w.w))*.45,-.24,.24);
    vec3 c=lit*w.rgb*(1.+bump)+shine*(1.+bump*1.4);
    colour=vec4(pow(max(c,0.),vec3(1./2.2)),1.);}`;
const END_VERTEX = `in vec3 a;uniform float halfway;out vec2 at;void main(){at=a.xy*halfway;gl_Position=vec4(a.xy,0.,1.);}`;
const END_PIXEL = `in vec2 at;uniform vec2 across,away;out vec4 colour;const float TREE=${TREE.toFixed(1)};${WOOD}
  void main(){vec2 l=across*at.x+away*at.y;float g=atan(at.y,at.x),r=length(at),edge=TREE+(fb(vec3(cos(g)*2.2,sin(g)*2.2,2.))-.5)*26.+(n3(vec3(cos(g)*22.,sin(g)*22.,5.))-.5)*10.,inner=edge-15.-6.*n3(vec3(cos(g)*9.,sin(g)*9.,1.));
    vec4 w=wood(vec3(l,512.));vec3 c=w.rgb*1.24;
    c*=1.+(n3(vec3(l*.42,3.))-.5)*.16;                                                      // cut fibres
    float rays=n3(vec3(g*95.,r*.012,6.));c*=1.+(rays-.5)*.16;
    float saw=length(at-vec2(-900.,1150.));c*=1.+(n3(vec3(saw*.16,1.,9.))-.5)*.13+(n3(vec3(saw*.9,2.,9.))-.5)*.08; // the saw went through in an arc
    float check=0.;for(int i=0;i<4;i++){float n=float(i),x=2.1+n*1.71+n*n*.23,from=float[4](70.,205.,150.,260.)[i],bend=(n3(vec3(r*.021,n,3.))-.5)*16.+(n3(vec3(r*.09,n,5.))-.5)*5.;
      float s=sin(g-x)*r+bend,along=cos(g-x)*r;float wide=max(0.,(along-from)/(TREE-from))*3.6;check=max(check,(1.-smoothstep(wide*.5,wide*.5+1.4,abs(s)))*smoothstep(from,from+30.,along));}
    c*=1.-check*.86;
    c*=1.-.28*smoothstep(inner-46.,inner,r);
    float cork=fb(vec3(cos(g)*30.,sin(g)*30.,r*.10)),plates=n3(vec3(cos(g)*22.,sin(g)*22.,r*.05));
    vec3 bark=mix(vec3(.030,.017,.011),vec3(.215,.125,.080),cork*.75+plates*.35);bark=mix(bark,vec3(.36,.17,.085),(1.-smoothstep(inner+1.,inner+6.,r))*.8);
    c=mix(c,bark,smoothstep(inner-1.2,inner+1.2,r));
    c*=1.+clamp((dFdy(w.w)-dFdx(w.w))*.30,-.2,.2)*step(r,inner);
    c*=.97+.20*(at.y-at.x)/TREE;
    c=pow(max(c,0.),vec3(1./2.2));
    float aa=fwidth(r),in_=1.-smoothstep(edge-aa,edge+aa,r);colour=vec4(c*in_,in_);}`;

type Gl = { gl: WebGL2RenderingContext; at: (name: string) => WebGLUniformLocation | null };
function program(canvas: HTMLCanvasElement, vertex: string, pixel: string, alpha: boolean): Gl | null {
  const gl = canvas.getContext('webgl2', { antialias: true, alpha });
  const made = gl?.createProgram();
  if (!gl || !made) return null;
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, pixel]] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, `#version 300 es\nprecision highp float;${source}`);
    gl.compileShader(shader);
    gl.attachShader(made, shader);
  }
  gl.bindAttribLocation(made, 0, 'a');
  gl.linkProgram(made);
  if (!gl.getProgramParameter(made, gl.LINK_STATUS)) return null;
  gl.useProgram(made);
  gl.enableVertexAttribArray(0);
  return { gl, at: (name) => gl.getUniformLocation(made, name) };
}
const ALL_OF_IT = new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]); // one triangle that covers the canvas
const AWAY = [-ACROSS[1], ACROSS[0]];

/* The end of the log is drawn once and kept as a picture. */
function drawEnd(canvas: HTMLCanvasElement): boolean {
  const size = 900, scratch = document.createElement('canvas');
  scratch.width = scratch.height = canvas.width = canvas.height = size;
  const p = program(scratch, END_VERTEX, END_PIXEL, true);
  if (!p) return false;
  const { gl, at } = p;
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, ALL_OF_IT, gl.STATIC_DRAW);
  gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
  gl.viewport(0, 0, size, size);
  gl.uniform1f(at('halfway'), TREE * 1.1);
  gl.uniform2f(at('across'), ACROSS[0], ACROSS[1]);
  gl.uniform2f(at('away'), AWAY[0], AWAY[1]);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  canvas.getContext('2d')!.drawImage(scratch, 0, 0);
  gl.getExtension('WEBGL_lose_context')?.loseContext();
  return true;
}
/* The part, ready to be drawn from anywhere in the tree. */
function drawPart(canvas: HTMLCanvasElement, shape: ArrayBuffer, pale: HTMLImageElement, dark: HTMLImageElement): ((u: number, v: number) => void) | null {
  canvas.width = VIEW.w;
  canvas.height = VIEW.h;
  const p = program(canvas, PART_VERTEX, PART_PIXEL, false);
  if (!p) return null;
  const { gl, at } = p;
  const [corners, triangles] = new Uint32Array(shape, 0, 2);
  const buffer = (kind: number, data: BufferSource): WebGLBuffer => { const b = gl.createBuffer()!; gl.bindBuffer(kind, b); gl.bufferData(kind, data, gl.STATIC_DRAW); return b; };
  const behind = buffer(gl.ARRAY_BUFFER, ALL_OF_IT);
  const points = buffer(gl.ARRAY_BUFFER, Float32Array.from(new Int16Array(shape, 8, corners * 3), (n) => n / 50));
  buffer(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(shape, 8 + corners * 6, triangles * 3));
  [pale, dark].forEach((img, i) => {
    gl.activeTexture(gl.TEXTURE0 + i);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  });
  gl.uniform1i(at('dark'), 1);
  gl.uniform2f(at('size'), VIEW.w, VIEW.h);
  gl.uniformMatrix4fv(at('camera'), true, new Float32Array(CAMERA));
  gl.viewport(0, 0, VIEW.w, VIEW.h);
  const backdrop = at('backdrop'), pith = at('pith');
  const from = (b: WebGLBuffer): void => { gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0); };
  return (u, v) => {
    if (gl.isContextLost()) return;
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniform2f(pith, MIDDLE[0] - ACROSS[0] * u - AWAY[0] * v, MIDDLE[1] - ACROSS[1] * u - AWAY[1] * v);
    from(behind);
    gl.uniform1f(backdrop, 1);
    gl.disable(gl.DEPTH_TEST);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    from(points);
    gl.uniform1f(backdrop, 0);
    gl.enable(gl.DEPTH_TEST);
    gl.drawElements(gl.TRIANGLES, triangles * 3, gl.UNSIGNED_SHORT, 0);
  };
}
function cutLog(el: HTMLElement): void {
  const view = el.querySelector<HTMLCanvasElement>('.log-view canvas')!;
  const map = el.querySelector<SVGSVGElement>('.log-end svg')!, grip = el.querySelector<SVGGElement>('.log-grip')!, says = el.querySelector<HTMLElement>('.log-where')!;
  let u = -60, v = 170, due = false; // mm across and up from the middle of the tree
  let draw: ((u: number, v: number) => void) | null = null;
  function move(x: number, y: number): void {
    const out = Math.hypot(x, y), k = out > REACH ? REACH / out : 1;
    u = x * k;
    v = y * k;
    grip.setAttribute('transform', `translate(${u.toFixed(1)} ${(-v).toFixed(1)})`);
    says.textContent = out < 22 ? 'through the heart' : out < REACH * 0.72 ? 'part way out' : 'out by the bark';
    grip.setAttribute('aria-valuenow', String(Math.round(Math.min(1, out / REACH) * 100)));
    grip.setAttribute('aria-valuetext', says.textContent);
    if (due) return;
    due = true;
    requestAnimationFrame(() => { due = false; draw?.(u, v); });
  }
  whenNear(el, async () => {
    const [shape, pale, dark] = await Promise.all([
      fetch(`${PICTURES}log/part.bin`).then((r) => (r.ok ? r.arrayBuffer() : null)).catch(() => null),
      picture('log/pale.webp'),
      picture('log/dark.webp'),
    ]);
    if (!shape || !pale || !dark || !drawEnd(el.querySelector<HTMLCanvasElement>('.log-end canvas')!)) return;
    const start = (): void => { draw = drawPart(view, shape, pale, dark); draw?.(u, v); };
    start();
    if (!draw) return; // no WebGL: two still pictures, and nothing to drag
    view.addEventListener('webglcontextlost', (e) => e.preventDefault()); // phones take the graphics away from a tab in the background
    view.addEventListener('webglcontextrestored', start);
    el.classList.add('live');
    move(u, v);
  });
  const where = (e: PointerEvent): [number, number] => {
    const box = map.getBoundingClientRect(), k = (TREE * 2.2) / box.width;
    return [(e.clientX - box.left - box.width / 2) * k, -(e.clientY - box.top - box.height / 2) * k];
  };
  let held: [number, number] | null = null;
  map.addEventListener('pointerdown', (e) => {
    if (e.button || !draw) return;
    e.preventDefault();
    const [x, y] = where(e);
    held = grip.contains(e.target as Node) ? [x - u, y - v] : [0, 0]; // (press anywhere else on the log and the part comes to you)
    map.setPointerCapture(e.pointerId);
    el.classList.add('used', 'holding');
    if (!held[0] && !held[1]) move(x, y);
    grip.focus({ preventScroll: true });
  });
  grip.addEventListener('touchstart', (e) => e.preventDefault(), { passive: false }); // a finger on the part drags it, and doesn't scroll the page
  map.addEventListener('pointermove', (e) => { if (held) { const [x, y] = where(e); move(x - held[0], y - held[1]); } });
  (['pointerup', 'pointercancel'] as const).forEach((type) => map.addEventListener(type, () => { held = null; el.classList.remove('holding'); }));
  grip.addEventListener('keydown', (e) => {
    const to = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key];
    if (!to || !draw) return;
    e.preventDefault();
    e.stopPropagation();
    el.classList.add('used');
    move(u + to[0] * (e.shiftKey ? 30 : 10), v + to[1] * (e.shiftKey ? 30 : 10));
  });
}

/* ── Get the skill ───────────────────────────────────────────────────────────
   One button that copies the text under it. If the browser won't let it, the text is
   left selected, ready to be copied by hand. */
function copyText(el: HTMLElement): void {
  const button = el.querySelector<HTMLButtonElement>('[data-copy]')!, says = button.querySelector('span')!, text = el.querySelector('pre')!;
  let back = 0;
  button.addEventListener('click', async () => {
    let done = true;
    try {
      await navigator.clipboard.writeText(text.textContent!.trim() + '\n');
    } catch {
      getSelection()?.selectAllChildren(text);
      done = document.execCommand('copy');
      if (done) getSelection()?.removeAllRanges();
    }
    says.textContent = done ? 'copied' : 'selected';
    button.classList.add('on');
    clearTimeout(back);
    back = window.setTimeout(() => { says.textContent = 'copy'; button.classList.remove('on'); }, 2000);
  });
}

export function initPipeline(page: HTMLElement): void {
  const demo = page.querySelector<HTMLElement>('.try');
  if (!demo) return;
  const hero = page.querySelector<HTMLImageElement>('.wrap-hero-img');
  if (hero) drift(hero);
  tryIt(demo);
  all('.log', page).forEach(cutLog);
  all('.skill', page).forEach(copyText);
}
