/* ============================================================================
   Single-page portfolio behaviour.

   The whole site is one page (Landing.astro): a 3×2 grid of tiles, the "more
   works" tiles below it, and every write-up embedded and hidden. This script
   drives:
     • the pixel fizzle, and the load-in (tiles assemble out of static)
     • opening, swapping and closing write-ups, in step with the browser's
       history: every "page change" is a real entry with a real address
     • the hover description panel (pinned on screen so it serves the tiles
       below the fold too), the animations toggle, the contact form's AJAX
       submit, carousels, the lightbox and the pinned window of app clips
   ========================================================================== */
import { ITALIC, facesAt } from '../type';
import { initPipeline } from './render-pipeline';

const root = document.documentElement;
const all = <T extends HTMLElement>(sel: string, from: ParentNode = document): T[] =>
  Array.from(from.querySelectorAll<T>(sel));
/* The nearest one around where something happened. (Not everything happens to an
   element: dragging selected words starts from the text itself.) */
const around = <T extends HTMLElement>(e: Event, sel: string): T | null =>
  (e.target instanceof Element ? e.target.closest<T>(sel) : null);

/* ── When not to animate ──────────────────────────────────────────────────
   Animations off (the toggle, or prefers-reduced-motion), a narrow screen (the
   grid is a stacked scroller there, and an opened project simply covers it), or
   a swipe back that the browser has already animated itself: every page change
   then jumps straight to its end state. */
const reduced = (): boolean => root.classList.contains('reduce-motion');
const narrow = window.matchMedia('(max-width: 680px)');
const compact = (): boolean => narrow.matches;
let swiped = false;
const still = (): boolean => reduced() || compact() || swiped;

/* ── The pixel fizzle ─────────────────────────────────────────────────────
   Pages change under static: a grid of flat, background-coloured cells that
   snap on and off, never fading, for a blocky corruption look. It comes in two
   shapes. The RIPPLE opens a page: a ragged ring of static travels out from the
   click, with the new page showing inside it and the old one still outside. The
   WASH covers its whole box in random waves, swaps what's underneath, and clears
   the same way: going home, changing clip in the pinned window, and (its second
   half only) the load-in.

   Each layer of static is one small <canvas>, one canvas pixel per cell, blown
   up with `image-rendering: pixelated`. So a frame of it costs next to nothing
   however much it covers, and it leaves the page once it has played. */
const PX = 22; // approx cell size, px: smaller = finer-grained corruption
const SPREAD = 440; // ripple: ms for its front to travel from the click to the far corner
const HOLD = 80; // ripple: ms a cell stays static (the width of the ring)
const JITTER = 25; // ripple: ± ms per cell, so the front stays ragged
const STAGGER = 220; // wash: ms to cover its box, and again to clear it
const BUCKETS = 18; // wash: how many random waves that takes
const LAG = 48; // the most ms one frame may move the clock on (see play)
const HURRY = 3; // how many times faster it runs once there's somewhere else to go (see change)

type Point = { x: number; y: number };
type Size = { w: number; h: number };
type Static = {
  el: HTMLCanvasElement;
  cols: number;
  rows: number;
  /* Shows exactly the cells `on` says yes to. */
  draw(on: (cell: number) => boolean): void;
};

/* The page's background as one canvas pixel (its bytes run red, green, blue, alpha).
   Asked for each time: an extension may have made the page dark. */
function ink(): number {
  const [r, g, b] = getComputedStyle(document.body).backgroundColor.match(/\d+/g) ?? [250, 250, 250];
  return new Uint32Array(Uint8Array.of(+r, +g, +b, 255).buffer)[0];
}

const sizeOf = (el: HTMLElement): Size => ({ w: el.clientWidth, h: el.clientHeight });
/* What's on screen: the ripple, and the wash that goes home, cover this. */
const screen = (): Size => ({ w: root.clientWidth, h: window.innerHeight });

function layStatic(host: HTMLElement, { w, h }: Size): Static {
  const cols = Math.max(1, Math.round(w / PX));
  const rows = Math.max(1, Math.round(h / PX));
  const el = document.createElement('canvas');
  el.className = 'fizzle';
  el.width = cols;
  el.height = rows;
  const ctx = el.getContext('2d'); // (nothing, if a privacy extension blocks canvases: pages still change, without the static)
  const cells = new Uint32Array(cols * rows);
  const image = new ImageData(new Uint8ClampedArray(cells.buffer), cols, rows);
  const bg = ink();
  host.append(el);
  return {
    el,
    cols,
    rows,
    draw(on) {
      for (let i = 0; i < cells.length; i++) cells[i] = on(i) ? bg : 0;
      ctx?.putImageData(image, 0, 0);
    },
  };
}

/* Calls frame(ms) once per screen refresh up to `total`, and always finishes on
   exactly `total`. A slow frame (an opened page being laid out and painted for
   the first time) moves the clock on by LAG at most, so the fizzle waits for it
   rather than skipping ahead. A tab in the background gets no refreshes, so
   leaving it jumps to the end; the timer is in case they stop some other way. */
function play(total: number, frame: (ms: number) => void): Promise<void> {
  return new Promise((resolve) => {
    let ms = 0;
    let last = 0;
    let next = 0;
    const end = (): void => {
      cancelAnimationFrame(next);
      clearTimeout(bail);
      document.removeEventListener('visibilitychange', end);
      frame(total);
      resolve();
    };
    const tick = (now: number): void => {
      ms += (last ? Math.min(now - last, LAG) : 16) * (hurry ? HURRY : 1);
      last = now;
      if (ms >= total) { end(); return; }
      frame(ms);
      next = requestAnimationFrame(tick);
    };
    const bail = setTimeout(end, total * 4 + 500);
    document.addEventListener('visibilitychange', end);
    if (document.hidden) end();
    else next = requestAnimationFrame(tick);
  });
}

/* The ripple. The new page lies over the old one, let through inside a circle
   that follows the ring half a HOLD behind its front, so the circle's smooth
   edge is always hidden under static. */
async function ripple(from: Point, id: string, arrive: () => void): Promise<void> {
  const page = pages.get(id)!;
  page.style.clipPath = 'circle(0)'; // none of it shows until the ring has passed
  const { w, h } = screen();
  const ring = layStatic(stage, { w, h });
  const far = Math.hypot(Math.max(from.x, w - from.x), Math.max(from.y, h - from.y)) || 1;
  const at = new Float32Array(ring.cols * ring.rows);
  for (let i = 0; i < at.length; i++) {
    const x = (((i % ring.cols) + 0.5) / ring.cols) * w;
    const y = ((Math.floor(i / ring.cols) + 0.5) / ring.rows) * h;
    at[i] = (Math.hypot(x - from.x, y - from.y) / far) * SPREAD + (Math.random() * 2 - 1) * JITTER;
  }
  arrive();
  await play(SPREAD + JITTER + HOLD, (ms) => {
    ring.draw((i) => ms >= at[i] && ms < at[i] + HOLD);
    const r = Math.max(0, (ms - HOLD / 2) / SPREAD) * far;
    page.style.clipPath = `circle(${r}px at ${from.x}px ${from.y}px)`;
  });
  page.style.clipPath = '';
  ring.el.remove();
}

/* The wash, in its two halves. */
function scatter(s: Static): Float32Array {
  return new Float32Array(s.cols * s.rows).map(() => Math.floor(Math.random() * BUCKETS) * (STAGGER / BUCKETS));
}
async function cover(s: Static): Promise<void> {
  const at = scatter(s);
  await play(STAGGER, (ms) => s.draw((i) => at[i] <= ms));
}
async function clear(s: Static): Promise<void> {
  const at = scatter(s);
  if (!reduced()) await play(STAGGER, (ms) => s.draw((i) => at[i] > ms));
  s.el.remove();
}
async function wash(host: HTMLElement, size: Size, swap: () => void): Promise<void> {
  const s = layStatic(host, size);
  await cover(s);
  swap(); // fully covered: nothing underneath can be seen changing
  await clear(s);
}

/* ── Keeping your place ───────────────────────────────────────────────────
   Turn a phone on its side and everything is laid out afresh, which can leave
   what was being read well off the screen. Browsers see to that for the page
   itself, but not for a box that scrolls inside it (a write-up), nor properly for
   a page with one over it (home, which Safari also scrolls about by itself, on
   its way to some words in the write-up). So for both, note how far down it is
   and what's across the middle of the screen, and go back to that. (Leaving out what's
   only there at some widths: home's bio, and the photo that's two halves or one whole.) */
type Place = {
  y?: number; // how far down (nothing: only the browser knows)
  box: HTMLElement; // what holds it all,
  width: number; // and how wide that was
  el: HTMLElement | null; // what was across the middle (nothing: it was at the top),
  part: number; // and how much of it was above that, 0 to 1
};
let behind: Place; // home's, while a write-up covers it

function placeNow(box: HTMLElement, y: number, things: HTMLElement[]): Place {
  const place: Place = { y, box, width: box.clientWidth, el: null, part: 0 };
  const middle = root.clientHeight / 2;
  let nearest = Infinity;
  if (y > 0) things.forEach((el) => {
    const { top, bottom, height } = el.getBoundingClientRect();
    const off = Math.max(top - middle, middle - bottom, height / 1e5); // of two that are across it, the smaller
    if (!height || off >= nearest) return;
    nearest = off;
    place.el = el;
    place.part = Math.min(Math.max((middle - top) / height, 0), 1);
  });
  return place;
}
/* How far down that place is now. */
function backTo({ y, box, width, el, part }: Place, now: number): number {
  if (box.clientWidth === width || !y) return y ?? now; // (the top is still the top)
  const at = el?.getBoundingClientRect();
  return at?.height ? now + at.top + at.height * part - root.clientHeight / 2 : now;
}

function initPlace(page: HTMLElement): void {
  let place: Place | null = null;
  let width = 0; // (0: it's shut)
  let until = 0; // when to stop holding it there (carousels take a moment to change height)
  let put = NaN; // how far down this last put it
  let noting = 0;
  let holding = 0;
  page.addEventListener('scroll', () => {
    if (Math.abs(page.scrollTop - put) < 1) return; // that was this, not the reader
    put = NaN;
    until = 0;
    clearTimeout(noting);
    noting = window.setTimeout(() => { place = placeNow(page, page.scrollTop, all('h2, p, li, img:not([class*="proj-split"]), .proj-text', page)); }, 150);
  }, { passive: true });
  const hold = (): void => {
    cancelAnimationFrame(holding);
    if (!place || performance.now() > until) return;
    page.scrollTop = backTo(place, page.scrollTop);
    put = page.scrollTop;
    holding = requestAnimationFrame(hold);
  };
  new ResizeObserver(() => {
    if (page.clientWidth === width) return;
    const opening = !width;
    width = page.clientWidth;
    if (!width) { place = null; put = NaN; }
    else if (place && !opening) { clearTimeout(noting); until = performance.now() + 500; hold(); }
  }).observe(page);
}

/* ── Which page is showing ────────────────────────────────────────────────
   The browser's history is the record of where the visitor is, and the page on
   screen follows it. Every write-up opened adds an entry with its own address,
   so Back, Forward, bookmarks and shared links all work; and every way of
   leaving one (the home bar, Escape, clicking off it, Back) is a step back
   through the same entries, which is why they all look the same.

   The site isn't deep: a write-up is one step above home. The exception is an
   essay opened from the Essays page, which sits a second step up (`parent`), so
   Back goes essay → Essays → home, and the home bar takes both at once. */
type Away = {
  home: false;
  view: 'project' | 'cv';
  id?: string;
  parent?: string;
  bare?: boolean; // arrived at just now: there's nothing beneath it yet (see arrive)
};

let stage: HTMLElement;
const pages = new Map<string, HTMLElement>(); // every write-up, by id
let openId: string | null = null; // the one showing (null: the home grid)
let busy = false; // a page change is under way
let hurry = false; // ...and there's already somewhere else to go after it
let next: HTMLAnchorElement | null = null; // a link clicked meanwhile
const openers = new Map<string | null, HTMLElement>(); // by page: the tile the keyboard left it from

/* How far down each page was (null: home), for Back and Forward. A reload keeps them. */
const places = ((): Map<string | null, number> => {
  try { return new Map(JSON.parse(sessionStorage.getItem('places') ?? '[]')); } catch { return new Map(); }
})();
function keepPlaces(): void {
  places.set(null, openId ? backTo(behind, window.scrollY) : window.scrollY);
  if (openId) places.set(openId, pages.get(openId)!.scrollTop);
  try { sessionStorage.setItem('places', JSON.stringify([...places])); } catch { /* storage is blocked: a reload starts at the top */ }
}

const away = (): Away | null => (history.state?.home === false ? history.state : null);
function wanted(): string | null {
  const state = away();
  const id = state && (state.view === 'cv' ? 'cv' : state.id);
  return id && pages.has(id) ? id : null;
}

/* Keep the tab title in step with what's open (null: home), so moving around in-app
   matches the per-project <title> the /p/ pages ship. And the page's official address
   with it: that's the one an iPhone shares and bookmarks, not the address bar's. */
const SITE_TITLE = 'Raphael Murray-Browne';
// Home's own title (index.astro) leads with the site name, Tremayah, so Google's
// site-name check sees it on the home page (see LandingLayout's structured data).
const HOME_TITLE = `Tremayah — ${SITE_TITLE}`;
function label(id: string | null): void {
  const name = id && pages.get(id)!.querySelector('.writeup-title')?.textContent?.trim();
  document.title = name ? `${name} — ${SITE_TITLE}` : HOME_TITLE;
  const official = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (official) official.href = new URL(addressOf(id), official.href).href;
}

function show(id: string, y = 0): void {
  const page = layOut(id);
  if (y) page.scrollTop = y;
  openId = id;
  turned = performance.now();
  label(id);
  clipsShown(page);
  stillsShown(page);
}
/* Puts a write-up on the page. Its pictures come in several widths (see
   scripts/pictures.mjs), and the browser has to pick before it knows how much
   room each one gets; so the first time, now there's a layout to measure, tell
   it, and one in a column isn't fetched at full-screen size. (The other half of
   `sizes` is for the window being resized after that, to either layout.)
   They can be tabbed to as well, and enlarged from there (see onKeydown). */
function layOut(id: string): HTMLElement {
  const page = pages.get(id)!;
  page.hidden = false;
  if ('sized' in page.dataset) return page;
  page.dataset.sized = '';
  all<HTMLImageElement>('.project-body img:not([alt=""])', page).forEach((img) => {
    img.tabIndex = 0;
    img.setAttribute('role', 'button');
  });
  const waiting = all<HTMLImageElement>('.project-body img[srcset][loading="lazy"]', page);
  const widths = waiting.map((img) => img.clientWidth);
  waiting.forEach((img, i) => {
    if (!widths[i]) return;
    const share = `${Math.ceil((100 * widths[i]) / window.innerWidth)}vw`;
    img.sizes = compact() ? `${narrow.media} ${share}, 100vw` : `${narrow.media} 100vw, max(${share}, ${widths[i]}px)`;
  });
  return page;
}
function hide(id: string | null): void {
  const page = id && pages.get(id);
  if (!page) return;
  places.set(id, page.scrollTop);
  page.scrollTop = 0; // it opens at its top next time (unless by Back or Forward)
  clipsHidden(page);
  page.hidden = true;
}

/* The page behind keeps its place while a write-up covers it, so closing lands
   the visitor back where they were. Where scrollbars take up room, hiding the
   page's own would shift the grid along: --scrollbar holds that gap open. */
function lockScroll(on: boolean): void {
  if (on) {
    behind = placeNow(stage, window.scrollY, all('.landing-grid .tile:not(.tile--about), .more-tile'));
    root.style.setProperty('--scrollbar', `${Math.max(0, window.innerWidth - root.clientWidth)}px`);
  }
  root.classList.toggle('view-open', on);
  if (!on) window.scrollTo(0, backTo(behind, window.scrollY)); // (the browser may have moved it meanwhile)
}
/* ...and what it covers can't be tabbed to, or read out. */
function setBehind(on: boolean): void {
  all('.landing-grid, .more-grid').forEach((el) => { el.inert = on; });
}

/* Every page change runs through here, one at a time: this is what keeps the
   fizzle robust under rapid clicks. Go somewhere else meanwhile, with a click or
   Back or Forward, and the static hurries out of the way to take you there. */
async function change(work: () => Promise<void> | void): Promise<void> {
  busy = true;
  hurry = !!next;
  closeLightbox();
  findLost();
  root.classList.add('fizzing');
  try {
    await work();
  } finally {
    root.classList.remove('fizzing');
    busy = hurry = swiped = false;
    settle();
  }
  sync(); // (not if that failed, or it could go round and round for ever)
  if (next && !busy) { // (busy again: it was clicked after pressing Back, so that goes first)
    const link = next;
    next = null;
    follow(link);
  }
}

/* Once a page has arrived, the keyboard goes with it: Space and the arrows
   scroll a write-up, and coming back to a page returns to the tile that was
   opened from it. */
function settle(): void {
  const page = openId ? pages.get(openId) : null;
  setBehind(!!page);
  const from = openers.get(openId);
  if (from) { from.focus({ preventScroll: true }); setDesc(from); }
  else if (page && !page.contains(document.activeElement)) page.focus({ preventScroll: true });
  if (!page) openers.clear();
  else openers.delete(openId);
  const clips = page && clipSets.get(page);
  if (clips) refreshClips(clips); // they hold off playing during the fizzle
  if (page) fetchRest(page);
}

const openView = (id: string, from: Point, y?: number): Promise<void> => change(async () => {
  const arrive = (): void => { lockScroll(true); show(id, y); };
  if (still()) arrive();
  else await ripple(from, id, arrive);
});

/* One write-up for another: the Essays page ⇄ an essay. From a click the new one
   ripples in over the old, like opening a project; by Back or Forward it's the
   wash, like going home. */
const swapView = (id: string, from: Point | null, y?: number): Promise<void> => change(async () => {
  const old = openId;
  if (still()) { show(id, y); hide(old); return; }
  if (!from) { await wash(stage, screen(), () => { hide(old); show(id, y); }); return; }
  const page = pages.get(id)!;
  page.style.zIndex = '7'; // over the page it's replacing (6), under the static (8)
  await ripple(from, id, () => show(id, y));
  page.style.zIndex = '';
  hide(old);
});

const closeView = (): Promise<void> => change(async () => {
  fetchTiles();
  const swap = (): void => {
    hide(openId);
    openId = null;
    turned = performance.now();
    label(null);
    setBehind(false);
    lockScroll(false);
    if (!reduced()) all<HTMLImageElement>('.tile-img').filter((img) => !img.complete).forEach(holdPlace);
  };
  if (still()) { swap(); return; }
  await wash(stage, screen(), swap);
});

/* Brings the screen into line with the history entry we're on. */
function sync(): void {
  if (busy) { hurry = true; next = null; return; } // whichever came last wins
  const id = wanted();
  if (id === openId) return;
  if (!id) { closeView(); return; }
  if (openId) { swapView(id, null, places.get(id)); return; }
  openView(id, middle(), places.get(id));
}
const middle = (): Point => { const { w, h } = screen(); return { x: w / 2, y: h / 2 }; };

/* Opening one from a click. The ripple starts in the middle of whatever part of
   the tile is on screen. */
function originOf(el: HTMLElement): Point {
  if (!el.getClientRects().length) return middle(); // its page has gone since it was clicked
  const box = el.getBoundingClientRect();
  const { w, h } = screen();
  const mid = (a: number, b: number, max: number): number =>
    (Math.min(Math.max(a, 0), max) + Math.min(Math.max(b, 0), max)) / 2;
  return { x: mid(box.left, box.right, w), y: mid(box.top, box.bottom, h) };
}
const entry = (id: string, parent?: string): Away => ({ home: false, view: id === 'cv' ? 'cv' : 'project', id, parent });
const addressOf = (id?: string | null): string => (id ? `/p/${id}/` : '/'); // (none: home's)
const parentOf = (id: string): string | undefined => (id.includes('/') ? id.split('/')[0] : undefined); // an essay's: the Essays page

function open(id: string, from: HTMLElement): void {
  if (busy || leaving || id === openId || !pages.has(id)) return;
  arrive?.();
  const origin = originOf(from);
  const go = (step: 'pushState' | 'replaceState', to: string, parent?: string): void =>
    history[step](entry(to, parent), '', addressOf(to));
  const here = away();
  const parent = parentOf(id);
  if (!parent || here?.parent === parent) go(here ? 'replaceState' : 'pushState', id, parent);
  else {
    // It goes on top of the Essays page. (Which it's nearly always clicked on, but
    // that may have been left since: see `next`.)
    if (openId !== parent) go(here ? 'replaceState' : 'pushState', parent);
    go('pushState', id, parent);
  }
  if (openId) swapView(id, origin);
  else openView(id, origin);
}

/* Leaving one. The step back arrives as a popstate, which does the rest; until
   it does, a second click mustn't take another step (and leave the site). */
let leaving = 0;
function leave(home: boolean): void {
  next = null;
  const state = away();
  if (!state || leaving) return;
  arrive?.();
  const to = home ? undefined : state.parent; // (undefined: the home grid)
  const steps = home && state.parent ? 2 : 1;
  if (!isBeneath(to, steps)) {
    history.replaceState(to ? entry(to) : { home: true }, '', addressOf(to));
    sync();
    return;
  }
  leaving = window.setTimeout(() => { leaving = 0; }, 1000); // in case it never comes
  history.go(-steps);
}
/* Whether that page is really there to step back to. A link to a section of the page
   that's open (#…) puts another entry in between. And Chrome can lose the ones that went
   beneath a page on arrival: a tab 50 steps deep has room for no more, and drops
   untouched ones first. Stepping back would then leave the site. (A browser too old to
   say keeps them.) */
function isBeneath(id: string | undefined, steps: number): boolean {
  const { navigation } = window as Partial<Window>;
  if (!navigation?.currentEntry) return true;
  const there = navigation.entries()[navigation.currentEntry.index - steps];
  return !!there?.sameDocument && new URL(there.url!).pathname === addressOf(id);
}

/* Arriving straight at /p/<id>/, home goes beneath it (and an essay's Essays page), so
   Back works as it would have from the grid. That means changing the address and back,
   though, and a link to some words on the page (#:~:text=…, as Google's can be) comes to
   nothing if it's done before the browser has found them. It looks when the page is first
   drawn, and again once everything's in. So this waits for both (see init), unless a click
   needs it sooner. */
let arrive: (() => void) | undefined;

function initHistory(initial: string | undefined, type: Promise<void>): void {
  const returning = !!history.state; // a reload, or Back from another site
  if (!initial) {
    // The home grid: mark this entry as the base, whatever an older build left on
    // it. A broken link lands here too (404.astro), and swaps its address for home's.
    history.replaceState({ home: true }, '', location.pathname === '/' ? null : '/');
  } else if (wanted() !== initial || away()!.bare) {
    // Just arrived. (A reload is already marked, with those entries still beneath it,
    // so it's left alone.)
    const parent = parentOf(initial);
    history.replaceState({ ...entry(initial, parent), bare: true }, '');
    arrive = () => {
      arrive = undefined;
      const here = location.href;
      history.replaceState({ home: true }, '', '/');
      if (parent) history.pushState(entry(parent), '', addressOf(parent));
      history.pushState(entry(initial, parent), '', here);
    };
  }

  const moved = (e?: PopStateEvent & { hasUAVisualTransition?: boolean }): void => {
    clearTimeout(leaving);
    leaving = 0;
    // A link to a section of the page that's open. The browser has gone there by itself,
    // on a new entry: all there is to do is mark which page that's for.
    if (!history.state && openId && location.pathname === addressOf(openId)) {
      history.replaceState(entry(openId, parentOf(openId)), '');
    }
    // A swipe: the browser has already slid one page across the other itself.
    swiped = !!e?.hasUAVisualTransition;
    sync();
    if (!busy) swiped = false;
  };
  window.addEventListener('popstate', moved);
  // Browsers from before 2023 hold that back until every last picture is in, and
  // meanwhile nothing would close. So until then, look.
  const looking = setInterval(() => {
    if (document.readyState === 'complete') clearInterval(looking);
    else if (!busy && wanted() !== openId) moved();
  }, 100);

  // Home's place is kept here too. Left to the browser, going Back or Forward would
  // move the page behind mid-fizzle, so it only gets a say when there's no record
  // (storage is blocked, or a phone threw the tab away and has forgotten).
  const takeOver = (): void => { history.scrollRestoration = 'manual'; };
  const putBack = (): void => { takeOver(); window.scrollTo(0, places.get(null)!); };
  behind = { y: returning ? places.get(null) : 0, box: stage, width: stage.clientWidth, el: null, part: 0 };
  if (!returning) takeOver();
  else if (places.has(null)) {
    putBack();
    // On a phone the contact card grows once its typeface is in. That place was taken
    // with it grown, so Chrome mustn't scroll on to make up for the difference.
    root.style.overflowAnchor = 'none';
    type.then(() => wait(100)).then(() => { root.style.overflowAnchor = ''; });
  } else window.addEventListener('load', () => setTimeout(takeOver));
  const handOver = (): void => { history.scrollRestoration = 'auto'; keepPlaces(); };
  window.addEventListener('pagehide', handOver);
  document.addEventListener('visibilitychange', () => (document.hidden ? handOver() : takeOver()));
  window.addEventListener('pageshow', (e) => { if (e.persisted) putBack(); });
}

/* ── Clicks and keys ──────────────────────────────────────────────────────
   Everything that opens or leaves a page is a real link, so ⌘-click, middle
   click and "copy link" work, and so does the site without this script. A plain
   click on one is caught here and played as a page change instead. (Each has a
   tabindex because Safari's Tab key passes over links without one.) */
const linkOf = (e: Event): HTMLAnchorElement | null => around(e, '[data-open], [data-home], [data-back]');
// Got to with the keyboard, rather than the mouse. (Safari before 15.4 can't say, and throws.)
const byKeyboard = (el: Element): boolean => { try { return el.matches(':focus-visible'); } catch { return false; } };
// ⌘ and friends mean something to the browser: a new tab, a download, the menu.
const plain = (e: MouseEvent): boolean => !(e.metaKey || e.ctrlKey || e.shiftKey || e.altKey);
let selecting = false; // some text was selected when this click began
const hasSelection = (): boolean => !(getSelection()?.isCollapsed ?? true);

function onClick(e: MouseEvent): void {
  const target = e.target as Element;
  const link = linkOf(e);
  if (link) {
    if (!plain(e)) return;
    e.preventDefault();
    if (!busy) { follow(link); return; }
    next = link.pathname === location.pathname ? null : link; // (null: we're on the way there already)
    if (next) hurry = true;
    return;
  }

  // Anywhere else on an open write-up goes home, unless it's something with a
  // job of its own, or part of a page made for reading (data-no-click-close).
  if (!openId || busy || !target.closest('.writeup')) return;
  if (target.closest('a, button, label, input, .carousel-counter')) return;
  const img = target.closest<HTMLImageElement>('.project-body img');
  if (img) { openLightbox(img); return; }
  if (target.closest('[data-no-click-close]')) return;
  if (selecting || hasSelection()) return; // selecting text, or letting go of it
  leave(true);
}

function follow(link: HTMLAnchorElement): void {
  if ('home' in link.dataset) { leave(true); return; }
  if ('back' in link.dataset) {
    if (link.getClientRects().length) leave(false); // (or it's gone, along with the page it was on)
    return;
  }
  if (byKeyboard(link)) openers.set(openId, link);
  open(link.dataset.open!, link);
}

/* The second half of a double click (or tap) was meant for what the first half was
   on. If that has gone by then it lands on whatever is there instead, and could shut
   the page the first half opened, or open Instagram. So a click is dropped, before
   anything hears of it, if the run of clicks it's part of began before things last
   changed. (`detail` counts a mouse's clicks, but not a finger's taps, so for those
   it goes by how near they are in time and place. A `detail` of 0 is the keyboard's.) */
let turned = -Infinity; // when what's under the pointer last changed
let began = 0; // when this run of clicks did
let again = false; // the latest press isn't the first of its run
let pressed = { at: -Infinity, x: 0, y: 0 }; // that press
// (<=: a tap's press and click arrive together, within the one millisecond Safari's clock can tell.)
const stray = (e: MouseEvent): boolean => again && e.detail > 0 && began <= turned && performance.now() - pressed.at < 1000;

function onMousedown(e: MouseEvent): void {
  const at = performance.now();
  again = e.detail > 1 || (at - pressed.at < 350 && Math.hypot(e.clientX - pressed.x, e.clientY - pressed.y) < 40);
  if (!again) began = at;
  pressed = { at, x: e.clientX, y: e.clientY };
  if (stray(e)) e.preventDefault(); // or it would select a word, or put the keyboard in a box
}
function dropStray(e: MouseEvent): void {
  if (!stray(e)) return;
  e.preventDefault();
  e.stopPropagation();
}

function onKeydown(e: KeyboardEvent): void {
  const press = (e.key === 'Enter' || e.key === ' ') && !e.repeat;
  if (lightbox?.classList.contains('lb-open')) {
    if (press || e.key === 'Escape') { e.preventDefault(); closeLightbox(); }
  } else if (press && e.target instanceof HTMLImageElement && byKeyboard(e.target)) {
    e.preventDefault(); // Space would scroll
    openLightbox(e.target);
  } else if (e.key === 'Escape') leave(false); // one step: an essay goes back to the Essays page, the rest go home
}

/* Pressing the mouse on a tile lays its write-up out there and then, unseen, so
   that's over with when the click lands a moment later and the ripple starts
   without a hitch. Let go somewhere else and it's put away again. */
function onPress(e: PointerEvent): void {
  selecting = hasSelection();
  const id = linkOf(e)?.dataset.open;
  const page = id && pages.get(id);
  if (!page || !page.hidden || e.pointerType !== 'mouse' || e.button || !plain(e) || busy || still()) return;
  page.style.clipPath = 'circle(0)';
  layOut(id);
  const letGo = (): void => {
    document.removeEventListener('pointerup', letGo);
    document.removeEventListener('pointercancel', letGo);
    setTimeout(() => { // the click, if there is one, comes first
      if (openId === id) return;
      page.hidden = true;
      page.style.clipPath = '';
    });
  };
  document.addEventListener('pointerup', letGo);
  document.addEventListener('pointercancel', letGo);
}

/* Resting on a tile, or tabbing to it, gets its write-up's first pictures on
   their way before the click. */
function warm(e: Event): void {
  const id = around(e, '[data-open]')?.dataset.open;
  const page = id && pages.get(id);
  if (!page || 'warm' in page.dataset) return;
  page.dataset.warm = '';
  all<HTMLImageElement>('img[loading="lazy"]', page).slice(0, 2).forEach((img) => { img.loading = 'eager'; });
}

/* Once a write-up is open, the rest of its pictures come in two at a time from
   the top, so they're there by the time they're scrolled to (or printed). Not for
   someone who's asked their browser to save data, though: they still get each one
   as they reach it. */
const saving = !!(navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
let firstPhotos: Promise<unknown> = Promise.resolve(); // the ones on screen as the site loaded: they go first
async function fetchRest(page: HTMLElement): Promise<void> {
  if (saving) return;
  await firstPhotos;
  const queue = all<HTMLImageElement>('img[loading="lazy"]', page).values();
  const lane = async (): Promise<void> => {
    for (const img of queue) {
      if (page.hidden) return;
      if (!img.clientWidth) continue; // not shown in this layout
      img.loading = 'eager';
      await answer(img);
    }
  };
  await Promise.all([lane(), lane()]);
  fetchTiles();
}
/* The home page's photos: the three at the top, then the rest. If the site was
   come to at a write-up, they wait for its own pictures, or for it to be left. */
let tiles: Promise<void> | undefined;
const fetchTiles = (): Promise<void> => tiles ??= (async () => {
  const fetchAll = (sel: string): Promise<void>[] =>
    all<HTMLImageElement>(sel).map((img) => { img.loading = 'eager'; return answer(img); });
  await Promise.race([Promise.all(fetchAll('.landing-grid .tile-img')), wait(PATIENCE)]);
  root.classList.remove('photos-first');
  fetchAll('.more-tile .tile-img');
})();

/* The page is never reloaded, so a picture lost to a bad connection would stay lost
   for the whole visit. It gets a second go by itself, and nothing hears of the first.
   If that fails too there's another at each page change, and when the connection's back. */
const lost = new Set<HTMLImageElement>();
const refetch = (img: HTMLImageElement): void => { if (img.isConnected && img.complete && !img.naturalWidth) img.src = img.src; };
const findLost = (): void => { lost.forEach((img) => { lost.delete(img); refetch(img); }); refetchType(); };
function onLost(e: Event): void {
  const img = e.target;
  if (!(img instanceof HTMLImageElement)) return;
  if ('retried' in img.dataset) { lost.add(img); return; }
  img.dataset.retried = '';
  e.stopPropagation();
  setTimeout(refetch, 1000, img);
}
/* So would the first screen's typefaces. (Their stylesheet sees to itself: Typefaces.astro.
   But it won't ask for a file again, so this adds the face by hand once it has come. The
   & is for Safari, which hands back the same failure if it's asked for the same address.) */
function refetchType(): void {
  if (!document.fonts) return; // (some hardened browsers)
  all<HTMLLinkElement>('link[data-family]').forEach(({ href, dataset: { family, weight, style } }) => {
    const faces = [...document.fonts].filter((f) => f.family.replace(/["']/g, '') === family && f.weight === weight && f.style === style);
    if (!faces.some((f) => f.status === 'error') || faces.some((f) => f.status === 'loaded')) return;
    new FontFace(family!, `url("${href}&")`, { weight, style }).load().then((f) => document.fonts.add(f), () => {});
  });
}
function initLost(): void {
  document.addEventListener('error', onLost, true);
  document.fonts?.addEventListener('loadingerror', () => setTimeout(refetchType, 1000));
  window.addEventListener('online', findLost);
  // Any that failed before this was listening:
  all<HTMLImageElement>('img:not([loading="lazy"])').forEach(refetch);
  refetchType();
}
/* The lighter copies of the pictures (scripts/pictures.mjs) are WebP, which Safari can't
   show on a Mac from before macOS 11. If one pixel of it won't load, it's the originals. */
function initWebp(): void {
  const pixel = new Image();
  pixel.addEventListener('error', () => all('img[srcset]').forEach((img) => img.removeAttribute('srcset')));
  pixel.src = 'data:image/webp;base64,UklGRiQAAABXRUJQVlA4IBgAAAAwAQCdASoBAAEADMDOJaQAA3AA/uuuAAA=';
}

/* ── Carousels (inside write-ups) ─────────────────────────────────────────
   A scroll-snap strip, so it can be swiped or scrolled as well as stepped
   through with the buttons. Pictures can have different shapes, so the strip
   takes the height of the one showing (CSS animates the change): every image
   shows whole, uncropped. */
function initCarousel(car: HTMLElement): void {
  const imgs = Array.from(car.querySelectorAll<HTMLImageElement>(':scope > img'));
  if (imgs.length === 0) return;
  const track = document.createElement('div');
  track.className = 'carousel-track';
  for (const img of imgs) {
    const slide = document.createElement('div');
    slide.className = 'carousel-slide';
    slide.append(img);
    track.append(slide);
  }
  const button = (cls: string, label: string, glyph: string, step: number): HTMLButtonElement => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = `carousel-btn ${cls}`;
    b.setAttribute('aria-label', label);
    b.textContent = glyph;
    b.addEventListener('click', () => go(at + step));
    return b;
  };
  const counter = document.createElement('div');
  counter.className = 'carousel-counter';

  let at = 0;
  let gliding = false; // on its way to `at` after a button; the slides passed on the way don't count
  const size = (): void => {
    const h = imgs[at].getBoundingClientRect().height;
    if (h) track.style.height = `${h}px`;
  };
  const turnTo = (i: number): void => {
    at = i;
    counter.textContent = `${at + 1} / ${imgs.length}`;
    size();
  };
  const go = (i: number): void => {
    turnTo((i + imgs.length) % imgs.length);
    gliding = true;
    track.scrollTo({ left: track.clientWidth * at, behavior: reduced() ? 'auto' : 'smooth' });
  };
  track.addEventListener('scroll', () => {
    const near = Math.round(track.scrollLeft / (track.clientWidth || 1));
    if (near === at) gliding = false;
    else if (!gliding && imgs[near]) turnTo(near);
  }, { passive: true });
  for (const taken of ['pointerdown', 'wheel', 'touchstart']) {
    track.addEventListener(taken, () => { gliding = false; }, { passive: true });
  }

  car.append(track, button('carousel-prev', 'Previous image', '‹', -1), button('carousel-next', 'Next image', '›', 1), counter);
  turnTo(0);
  // The pictures change size when they load, when the window does, and when a
  // write-up that was shut opens. Follow them, and stay on the same slide.
  let width = 0;
  const watch = new ResizeObserver(() => {
    size();
    if (track.clientWidth === width) return;
    width = track.clientWidth;
    track.scrollLeft = width * at;
  });
  imgs.forEach((img) => watch.observe(img));
}

/* ── Lightbox ─────────────────────────────────────────────────────────────
   Clicking a write-up image (or Enter, with the keyboard on it) opens it full
   screen; clicking again, or Escape, shuts it. Built the first time it's needed. */
let lightbox: HTMLElement | null = null;
let enlarged: HTMLImageElement | null = null; // the picture the keyboard was on
let backShuts: { onclose: () => void; destroy(): void } | undefined; // see openLightbox
function openLightbox(img: HTMLImageElement): void {
  enlarged = byKeyboard(img) ? img : null;
  if (!lightbox) {
    lightbox = document.createElement('div');
    lightbox.className = 'lightbox-overlay';
    lightbox.tabIndex = -1;
    lightbox.setAttribute('role', 'dialog');
    lightbox.setAttribute('aria-modal', 'true');
    lightbox.setAttribute('aria-label', 'Enlarged image');
    lightbox.addEventListener('click', closeLightbox);
    document.body.append(lightbox);
  }
  const big = document.createElement('img');
  big.className = 'lightbox-img';
  big.alt = img.alt;
  big.width = +(img.getAttribute('width') ?? img.naturalWidth);
  big.height = +(img.getAttribute('height') ?? img.naturalHeight);
  if (img.clientWidth > big.width) { big.width *= 3; big.height *= 3; } // blown up on the page (a test render): it mustn't get smaller
  big.style.imageRendering = getComputedStyle(img).imageRendering; // ...or lose its hard pixels
  big.style.setProperty('--ratio', String(big.width / big.height || 1));
  // Start with the size already on the page, then trade up to the original.
  big.src = img.currentSrc || img.src;
  if (big.src !== img.src) {
    const full = new Image();
    full.src = img.src;
    full.decode().then(() => { big.src = full.src; }, () => {});
  }
  lightbox.replaceChildren(big);
  lightbox.hidden = false;
  lightbox.classList.remove('lb-out');
  lightbox.classList.add('lb-open');
  stage.inert = true;
  turned = performance.now();
  lightbox.focus({ preventScroll: true });
  // On an Android phone, Back shuts it too, rather than going home. (Only Chrome has these.)
  const { CloseWatcher } = window as Window & { CloseWatcher?: new () => NonNullable<typeof backShuts> };
  if (CloseWatcher) (backShuts = new CloseWatcher()).onclose = closeLightbox;
}
function closeLightbox(): void {
  if (!lightbox || !lightbox.classList.contains('lb-open')) return;
  lightbox.classList.replace('lb-open', 'lb-out');
  // Gone once it has faded. (By the clock: with animations blocked, as some
  // extensions do, the fade never says that it's done.)
  setTimeout(() => { if (lightbox!.classList.contains('lb-out')) lightbox!.hidden = true; }, 180);
  stage.inert = false;
  turned = performance.now();
  backShuts?.destroy();
  if (openId) (enlarged ?? pages.get(openId)!).focus({ preventScroll: true });
}

/* ── Description panel (nav box, top row) ─────────────────────────────────
   Pointing at anything with a data-desc, or tabbing to it, shows that blurb in
   the panel — no animation, the text just swaps — and the panel empties again
   as soon as the pointer leaves, so it only ever describes what's under the
   cursor right now.
   A blurb may carry a blank line (\n\n): .nav-desc-text is `white-space:
   pre-line`, so it renders as a paragraph gap rather than a literal newline. */
let descPanels: HTMLElement[] = [];
let descSource: HTMLElement | null = null; // whose blurb is currently showing

function setDesc(el: HTMLElement | null): void {
  descSource = el;
  const text = el?.dataset.desc?.trim() ?? '';
  descPanels.forEach((p) => { p.textContent = text; });
}
const describes = (e: Event): HTMLElement | null => around(e, '[data-desc]');

function initDescPanel(): void {
  descPanels = all('[data-desc-panel] .nav-desc-text');
  if (descPanels.length === 0) return;
  // `pointerover` reaches the document for every element the pointer moves onto,
  // so the nearest blurb around it (if any) is always the one that shows: a
  // nested one takes over, and hands back to the one that encloses it.
  document.addEventListener('pointerover', (e) => {
    if (e.pointerType !== 'touch' && describes(e) !== descSource) setDesc(describes(e));
  });
  root.addEventListener('pointerleave', () => setDesc(null));
  document.addEventListener('keyup', (e) => { if (e.key === 'Tab') setDesc(describes(e)); });
}

/* ── Animations on/off toggle (accessibility) ─────────────────────────────
   Starts out honouring prefers-reduced-motion. The switch drives
   html.reduce-motion, which the fizzle, the background and CSS all respect. Its
   blurb says what it does, then — after a blank line — which way it's currently
   thrown, so the state is spelled out in words and not left entirely to the
   tile's red/grey. */
const animDesc = (on: boolean): string =>
  `Toggle page change animations.\n\nAnimations are currently ${on ? 'ON' : 'OFF'}.`;

function initAnimToggle(): void {
  const switches = all<HTMLInputElement>('[data-anim-switch]');
  if (switches.length === 0) return;
  const apply = (on: boolean): void => {
    root.classList.toggle('reduce-motion', !on);
    switches.forEach((s) => {
      s.checked = on;
      const tile = s.closest<HTMLElement>('[data-desc]');
      if (!tile) return;
      tile.dataset.desc = animDesc(on);
      if (descSource === tile) setDesc(tile); // it's the blurb on show: rewrite it in place
    });
    clipSets.forEach((c) => refreshClips(c));
  };
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  apply(!prefersReduced.matches);
  prefersReduced.addEventListener('change', () => apply(!prefersReduced.matches));
  switches.forEach((s) => s.addEventListener('change', () => apply(s.checked)));
}

/* ── Sticking the description panel to the top ────────────────────────────
   The panel is the only place a blurb appears, and half the projects live in
   the "more works" grid below the fold — so it has to follow you down the page.
   It rides along in its slot until that slot reaches the top of the screen,
   then parks there (a grid-pad in, so it keeps the page's margin) while
   everything else keeps scrolling under it.

   `position: sticky` can't do this twice over: the stage is `overflow: hidden`,
   which would be the panel's scrollport and never scrolls, and a sticky box is
   confined to its parent's area anyway — it could never leave the nav cell. So
   the panel stays in normal flow until the moment it would scroll off, and only
   then becomes `position: fixed` (.nav-desc-slot holds its place in the grid).
   Switching at exactly that point means it's genuinely in flow while it travels
   and genuinely fixed once parked — no per-frame repositioning to lag behind
   the scroll.

   Not on mobile, and not on any touch screen: there's no hover there, so the
   panel is hidden outright (see the `hover: none` query in global.css) and a
   box floating over the page would be in the way for nothing. */
function initStickyDesc(): void {
  const panel = document.querySelector<HTMLElement>('.tile--nav > .nav-desc');
  const slot = document.querySelector<HTMLElement>('.nav-desc-slot');
  const grid = document.querySelector<HTMLElement>('.landing-grid');
  if (!panel || !slot || !grid) return;

  // Where the panel sits in the page, and where it parks. Measured from the
  // slot, which stays in the grid whether the panel is fixed or not — so this
  // is valid at any scroll position, and only has to be redone when the layout
  // itself changes.
  let home = { top: 0, left: 0, width: 0, height: 0, dock: 0 };
  let pinned = false;

  const measure = (): void => {
    const r = slot.getBoundingClientRect();
    home = {
      top: r.top + window.scrollY, // page coordinates, so scrolling doesn't move it
      left: r.left,
      width: r.width,
      height: r.height,
      dock: parseFloat(getComputedStyle(grid).paddingTop) || 0,
    };
  };
  // A zero-sized slot means the panel is hidden (touch screens) — nothing to pin.
  const wantsPin = (): boolean =>
    home.width > 0 && !compact() && window.scrollY > home.top - home.dock;
  const apply = (on: boolean): void => {
    pinned = on;
    panel.classList.toggle('is-pinned', on);
    const box = { left: home.left, top: home.dock, width: home.width, height: home.height };
    for (const [k, v] of Object.entries(box)) panel.style.setProperty(k, on ? `${v}px` : '');
  };

  const refresh = (): void => { measure(); apply(wantsPin()); };
  refresh();
  window.addEventListener('scroll', () => {
    const on = wantsPin();
    if (on !== pinned) apply(on); // only writes at the two crossings, not per frame
  }, { passive: true });
  window.addEventListener('resize', refresh);
  // The slot tracks every layout change the panel has to follow — including a
  // page that loads in a hidden or zero-width viewport and only gets its real
  // size later, which a resize listener alone can miss. (refresh() only ever
  // touches the panel, so this can't re-trigger itself.)
  new ResizeObserver(refresh).observe(slot);
}

/* ── Contact form ─────────────────────────────────────────────────────────
   Posts to FormSubmit's AJAX endpoint so the page never navigates away. The
   send button (inside the message box) IS the status display, via data-state:
   red "send" → blue working dots → blue "sent"/"error" → fades back to red
   "send"/"retry". (No separate status line.) */
function initContactForm(form: HTMLFormElement): void {
  const submit = form.querySelector<HTMLButtonElement>('.contact-submit');
  const label = form.querySelector<HTMLElement>('.contact-submit-label');
  const setState = (state: string, text?: string): void => {
    if (submit) submit.dataset.state = state;
    if (label && text != null) label.textContent = text;
  };

  // The name + blurb are click targets: clicking either jumps focus straight
  // into the message box (a gentle nudge toward the one thing to do here).
  const message = form.querySelector<HTMLTextAreaElement>('.contact-message');
  all('[data-focus-message]', form.closest('.contact-card') ?? form)
    .forEach((el) => el.addEventListener('click', (e) => {
      // ...unless it's the mailto link in the bio's closing line — that's a
      // deliberate choice of the other route, not a stray click on the blurb.
      if (around(e, 'a')) return;
      message?.focus();
    }));

  // The button says what pressing it will actually do. With something written
  // but no email address filled in, the message arrives with no way to reply —
  // so it reads "send anonymously" rather than leaving that in the small print.
  // Same type size; the button just widens to fit (see .contact-submit).
  const email = form.querySelector<HTMLInputElement>('.contact-email');
  const idleLabel = (): string =>
    message?.value.trim() && !email?.value.trim() ? 'send anonymously' : 'send';
  const syncIdleLabel = (): void => {
    // Only while idle — mid-send the button is showing the status instead.
    if (!label || submit?.dataset.state !== 'idle') return;
    label.textContent = idleLabel();
  };
  message?.addEventListener('input', syncIdleLabel);
  email?.addEventListener('input', syncIdleLabel);
  syncIdleLabel(); // the browser may have put back what was typed before a reload...
  window.addEventListener('pageshow', syncIdleLabel); // ...or be about to

  // Show the blue result for a beat, then fade back to the red idle state.
  const status = form.querySelector<HTMLElement>('.contact-status');
  let settling = 0;
  const finish = (resultText: string, idleText: () => string): void => {
    setState('result', resultText);
    if (status) status.textContent = resultText;
    settling = window.setTimeout(() => {
      setState('idle', idleText());
      if (status) status.textContent = '';
    }, 1500);
  };

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (submit?.dataset.state === 'working') return;
    if (message && !message.value.trim()) { // nothing but spaces: ask for one, as for an empty box
      message.value = '';
      message.reportValidity();
      return;
    }
    clearTimeout(settling); // sending again before the last result has faded
    const sent = message?.value;
    setState('working'); // blue + 3-dot animation (label hidden via CSS)
    const giveUp = new AbortController();
    const timer = setTimeout(() => giveUp.abort(), 30000);
    // The form's own address answers with a page, for when there's no script. This
    // one answers with data.
    fetch(form.action.replace('.co/', '.co/ajax/'), {
      method: 'POST',
      headers: { Accept: 'application/json' },
      body: new FormData(form),
      signal: giveUp.signal,
    })
      .then(async (res) => {
        // FormSubmit also reports a message it didn't deliver with a 200, and
        // says so in the reply: {"success": "false", …}.
        const reply = await res.json().catch(() => ({}));
        if (!res.ok || String(reply.success) === 'false') throw new Error(reply.message);
        if (message?.value === sent) form.reset(); // (unless they've carried on writing)
        finish('sent', idleLabel);
      })
      .catch(() => finish('error', () => 'retry'))
      .finally(() => clearTimeout(timer));
  });
}

/* ── Pinned window: the app clips (Panopsis) ─────────────────────────────────
   A write-up with [data-clips] has a theme box, steps of words, and a window
   pinned beside them that plays the clip for the step in view (on a phone each
   step plays its own clip inline instead). Nothing loads while the write-up is
   shut — it's embedded, hidden, in the home page — so the videos carry no src
   and no poster in the markup: both are set here, for the chosen theme only,
   once the write-up is open and the step is near, and dropped again when it
   shuts. Every clip follows one script in every theme, so a theme change picks
   the playing clip up at the same moment. Changing step swaps clips under the
   site's own pixel fizzle. With animations off nothing plays: each clip shows
   its poster, the clip's end state, and the fizzle is skipped. */
const CLIP_DIR = '/images/panopsis/';
const THEME_LABEL: Record<string, string> = { viscera: 'viscera', haze: 'haze', night: 'night', black: 'black', onebit: '1-bit' };
// The chosen theme and the pause both last as long as the page does, the way
// the animations switch does (neither is saved between visits).
let clipTheme = 'haze';
let clipsPaused = saving; // (they're a megabyte or two each: someone saving data can press play)

type Clips = {
  page: HTMLElement; // the write-up: its own scroller
  root: HTMLElement;
  pin: HTMLElement | null;
  steps: HTMLElement[];
  win: HTMLVideoElement[]; // the window's clips, one per step
  inline: HTMLVideoElement[]; // each step's own clip (phones)
  frame: HTMLElement | null; // the window's frame (what fizzles)
  at: number; // the step in view
  shown: number; // the step the window shows
  fizzing: boolean;
  open: boolean;
};
const clipSets = new Map<HTMLElement, Clips>();
const pendingSwap = new WeakMap<HTMLVideoElement, HTMLVideoElement>();

const clipName = (v: HTMLVideoElement): string => v.dataset.clip ?? '';
const clipSrc = (v: HTMLVideoElement): string => `${CLIP_DIR}${clipName(v)}-${clipTheme}.mp4`;
const clipPoster = (v: HTMLVideoElement): string => `${CLIP_DIR}${clipName(v)}-${clipTheme}.webp`;
const clipCaption = (name: string): string => `${name} · ${THEME_LABEL[clipTheme] ?? clipTheme}`;

function setPoster(v: HTMLVideoElement): void {
  const p = clipPoster(v);
  if (v.getAttribute('poster') !== p) v.setAttribute('poster', p);
}
function unloadClip(v: HTMLVideoElement): void {
  const next = pendingSwap.get(v);
  if (next) { pendingSwap.delete(v); unloadClip(next); next.remove(); }
  if (!v.dataset.src) return;
  v.pause();
  v.removeAttribute('src');
  delete v.dataset.src;
  v.load(); // drops the download and goes back to the poster
}
/* A phone or a laptop that's saving its battery won't start one by itself. Then
   they're as good as paused: the posters show, and the button says "play". */
function startClip(v: HTMLVideoElement): void {
  v.play().catch((e: Error) => {
    if (e.name !== 'NotAllowedError' || document.hidden) return;
    unloadClip(v);
    setClipsPaused(true);
  });
}
/* Load (if need be) and play a clip, or just show its poster: with animations
   off, while paused before it has loaded, when it's off screen, or while its
   page is still fizzling in (settle() starts it once that's done). */
function runClip(v: HTMLVideoElement, onScreen: boolean): void {
  setPoster(v);
  if (reduced() || !onScreen) { unloadClip(v); return; }
  if (clipsPaused) { if (!v.paused) v.pause(); return; }
  if (busy && !v.dataset.src) return;
  const src = clipSrc(v);
  if (v.dataset.src !== src) { v.src = src; v.dataset.src = src; }
  if (v.paused) startClip(v);
}

function clipBars(c: Clips): void {
  c.root.dataset.theme = clipTheme;
  all<HTMLInputElement>('.clip-theme input', c.root).forEach((r) => {
    r.checked = r.value === clipTheme;
    r.parentElement?.classList.toggle('on', r.checked);
  });
  all<HTMLButtonElement>('.pin-pause', c.root).forEach((b) => {
    b.textContent = clipsPaused ? 'play' : 'pause';
    b.setAttribute('aria-pressed', String(clipsPaused));
  });
  c.steps.forEach((s) => {
    const cap = s.querySelector<HTMLElement>('.pin-cap');
    if (cap) cap.textContent = clipCaption(s.dataset.clip ?? '');
  });
  const win = c.pin?.querySelector<HTMLElement>('.pin-window');
  if (win) {
    const cap = win.querySelector<HTMLElement>('.pin-cap');
    if (cap) cap.textContent = clipCaption(c.steps[Math.max(0, c.shown)]?.dataset.clip ?? '');
    all('.pin-count i', win).forEach((d, i) => d.classList.toggle('on', i <= c.shown));
  }
}

/* The window shows step i: its clip on, every other clip unloaded. */
function showStep(c: Clips, i: number, onScreen: boolean): void {
  c.shown = i;
  c.win.forEach((v, k) => {
    v.classList.toggle('on', k === i);
    if (k !== i) unloadClip(v);
  });
  const v = c.win[i];
  if (v) runClip(v, onScreen);
  const next = c.win[i + 1];
  if (next) setPoster(next); // the next step's poster, ready for the fizzle
  clipBars(c);
}
async function goStep(c: Clips, i: number, onScreen: boolean, instant: boolean): Promise<void> {
  c.at = i;
  if (c.fizzing) return; // the fizzle under way shows c.at when it's covered
  if (instant || reduced() || !c.frame) { showStep(c, i, onScreen); return; }
  c.fizzing = true;
  await wash(c.frame, sizeOf(c.frame), () => { if (c.open) showStep(c, c.at, onScreen); });
  c.fizzing = false;
  if (!c.open) return;
  if (c.at !== c.shown) goStep(c, c.at, onScreen, false);
  else refreshClips(c); // it may have been scrolled out of sight meanwhile
}

/* Where the reader is: on a desktop, the step whose top has passed the middle
   of the screen drives the window; on a phone, the inline clip most in view
   (and at least 60% of it) plays, one at a time. */
function refreshClips(c: Clips, instant = false): void {
  if (!c.open) return;
  const pr = c.page.getBoundingClientRect();
  if (compact()) {
    c.win.forEach(unloadClip);
    let best = -1, bestShare = 0;
    c.inline.forEach((v, i) => {
      const r = (v.parentElement ?? v).getBoundingClientRect();
      if (r.top < pr.bottom + pr.height && r.bottom > pr.top - pr.height / 2) setPoster(v);
      const seen = Math.max(0, Math.min(r.bottom, pr.bottom) - Math.max(r.top, pr.top));
      const share = r.height ? seen / r.height : 0;
      if (share > bestShare) { bestShare = share; best = i; }
    });
    c.inline.forEach((v, i) => {
      if (i === best && bestShare >= 0.6) runClip(v, true);
      else unloadClip(v);
    });
    return;
  }
  c.inline.forEach(unloadClip);
  const mid = pr.top + c.page.clientHeight / 2;
  let at = 0;
  c.steps.forEach((s, i) => { if (s.getBoundingClientRect().top < mid) at = i; });
  const box = c.pin?.getBoundingClientRect();
  const onScreen = !!box && box.top < pr.bottom + pr.height / 2 && box.bottom > pr.top;
  if (at !== c.at || c.shown < 0) goStep(c, at, onScreen, instant || c.shown < 0);
  else if (!c.fizzing) { const v = c.win[c.shown]; if (v) runClip(v, onScreen); }
}

/* A new theme: every clip on show swaps to the same clip in that theme. A
   playing one carries on from the moment it had reached: the new clip loads
   hidden underneath, seeks there, then takes its place. */
function swapClipTheme(c: Clips, list: HTMLVideoElement[], v: HTMLVideoElement): void {
  setPoster(v);
  if (!v.dataset.src) return;
  const old = pendingSwap.get(v);
  if (old) { pendingSwap.delete(v); unloadClip(old); old.remove(); }
  const at = v.currentTime, playing = !v.paused;
  const nv = v.cloneNode(false) as HTMLVideoElement;
  nv.removeAttribute('src');
  delete nv.dataset.src;
  nv.muted = true;
  nv.playsInline = true;
  nv.preload = 'auto';
  nv.style.visibility = 'hidden';
  setPoster(nv);
  v.before(nv); // under v (later siblings paint on top) until it's ready
  pendingSwap.set(v, nv);
  let done = false;
  const take = (): void => {
    if (done || pendingSwap.get(v) !== nv) return;
    done = true;
    pendingSwap.delete(v);
    nv.style.visibility = '';
    const k = list.indexOf(v);
    if (k >= 0) list[k] = nv;
    v.pause();
    v.removeAttribute('src');
    v.load();
    v.remove();
    if (playing && !clipsPaused && c.open) startClip(nv);
  };
  nv.addEventListener('loadedmetadata', () => {
    const d = nv.duration || 0;
    nv.currentTime = d ? Math.min(at + 0.25, d - 0.05) : at;
  }, { once: true });
  nv.addEventListener('seeked', take, { once: true });
  setTimeout(take, 4000); // never leave the old clip stuck if the seek stalls
  const src = clipSrc(nv);
  nv.src = src;
  nv.dataset.src = src;
}
function setClipTheme(theme: string): void {
  if (!THEME_LABEL[theme] || theme === clipTheme) return;
  clipTheme = theme;
  clipSets.forEach((c) => {
    clipBars(c);
    if (!c.open) return;
    [c.win, c.inline].forEach((list) => [...list].forEach((v) => {
      if (v.getAttribute('poster') || v.dataset.src) swapClipTheme(c, list, v);
    }));
  });
}
function setClipsPaused(paused: boolean): void {
  clipsPaused = paused;
  clipSets.forEach((c) => {
    clipBars(c);
    if (!c.open) return;
    if (paused) [...c.win, ...c.inline].forEach((v) => v.pause());
    else refreshClips(c);
  });
}

function initClips(page: HTMLElement): void {
  const box = page.querySelector<HTMLElement>('[data-clips]');
  if (!box) return;
  const c: Clips = {
    page,
    root: box,
    pin: box.querySelector<HTMLElement>('[data-pin]'),
    steps: all('.pin-step', box),
    win: all<HTMLVideoElement>('.pin-window .pin-video', box),
    inline: all<HTMLVideoElement>('.pin-clip .pin-video', box),
    frame: box.querySelector<HTMLElement>('.pin-window .pin-frame'),
    at: -1, shown: -1, fizzing: false, open: false,
  };
  clipSets.set(page, c);
  all<HTMLInputElement>('.clip-theme input', box).forEach((r) =>
    r.addEventListener('change', () => { if (r.checked) setClipTheme(r.value); }));
  keepPlace(page, box); // (choosing a theme used to scroll the page)
  all<HTMLButtonElement>('.pin-pause', box).forEach((b) =>
    b.addEventListener('click', () => setClipsPaused(!clipsPaused)));
  page.addEventListener('scroll', () => refreshClips(c), { passive: true });
  window.addEventListener('resize', () => refreshClips(c));
  narrow.addEventListener('change', () => refreshClips(c, true));
}
function clipsShown(page: HTMLElement): void {
  const c = clipSets.get(page);
  if (!c) return;
  c.open = true;
  c.at = c.shown = -1;
  clipBars(c);
  refreshClips(c, true);
}
function clipsHidden(page: HTMLElement): void {
  const c = clipSets.get(page);
  if (!c) return;
  c.open = false;
  [...c.win, ...c.inline].forEach(unloadClip);
}

/* ── Stills: one frame, several pictures (Render Pipeline) ───────────────────
   The pinned window again, with stills in place of clips and a switch of models in
   place of themes. Every picture says what it's of, in data-object and data-step. The
   block carries the same two for what's chosen, and the picture on show is the one
   that matches both. So a new model or step is only ever new lines in the page.

   The pictures sit in the page inside the step they belong to, which is where a phone
   shows them (and paper, and a page whose scripts haven't run). On anything wider
   they're all moved into the pinned window, where a change plays the site's own wash.
   Only the chosen model's pictures are laid out, so nobody fetches the others. */
type Stills = {
  page: HTMLElement; // the write-up: its own scroller
  root: HTMLElement;
  view: HTMLElement; // the window's frame
  homes: Map<HTMLElement, HTMLElement>; // each picture (and its red lines), and where in the steps it came from
  steps: HTMLElement[];
  shown: string; // what the frame is showing
  changing: boolean;
};
const stillSets = new Map<HTMLElement, Stills>();

/* Are the steps showing their own pictures (phones, paper), or the window all of them? */
let onPaper = false;
const apart = (): boolean => compact() || onPaper;
const chosen = (s: Stills): string => `${s.root.dataset.object} ${s.root.dataset.step}`;
const pictures = (s: Stills): HTMLImageElement[] => all<HTMLImageElement>('[data-frame] img', s.root);
const isChosen = (s: Stills, img: HTMLElement): boolean => `${img.dataset.object} ${img.dataset.step}` === chosen(s);

/* The pictures (and the red lines over them) into the window, or back to their steps. */
function houseStills(s: Stills): void {
  s.homes.forEach((home, el) => {
    const to = apart() ? home : s.view;
    if (el.parentElement !== to) to.append(el);
  });
}
function placeStills(s: Stills): void {
  const { object, step } = s.root.dataset;
  pictures(s).forEach((img) => {
    const mine = img.dataset.object === object;
    const on = mine && (apart() || img.dataset.step === step);
    img.classList.toggle('near', mine);
    img.classList.toggle('on', on);
    img.tabIndex = on ? 0 : -1; // only what's on show can be tabbed to
  });
  s.root.dataset.showing = step; // (the red lines come and go by this)
  const at = s.steps.findIndex((el) => el.dataset.step === step);
  all('.pin-count i', s.root).forEach((d, i) => d.classList.toggle('on', i <= at));
  all('[data-for-object]', s.root).forEach((el) => { el.hidden = el.dataset.forObject !== object; });
  all('.pin-cap', s.root).forEach((el) => {
    el.textContent = `${el.closest<HTMLElement>('.pin-step')?.dataset.step ?? step} · ${object}`;
  });
  s.shown = chosen(s);
}
/* Bring the frame up to date. The picture on show stays up until the next one has
   arrived, so there's never an empty frame to look at. Then it changes under a wash,
   or at once: on a phone, or with animations off. */
async function showStill(s: Stills, instant = false): Promise<void> {
  if (s.changing || chosen(s) === s.shown) return; // (a change under way picks up the latest when it ends)
  if (apart()) { placeStills(s); return; }
  s.changing = true;
  const next = pictures(s).find((img) => isChosen(s, img));
  next?.classList.add('near');
  if (next && !next.complete) await Promise.race([answer(next), wait(1200)]);
  if (instant || still()) placeStills(s);
  else await wash(s.view, sizeOf(s.view), () => placeStills(s));
  s.changing = false;
  if (chosen(s) !== s.shown) showStill(s, instant);
}
/* The step whose top has passed the middle of the screen, as for the clips. */
function stepStills(s: Stills, instant = false): void {
  if (compact() || s.page.hidden) return;
  const mid = s.page.getBoundingClientRect().top + s.page.clientHeight / 2;
  let at = s.steps[0];
  s.steps.forEach((el) => { if (el.getBoundingClientRect().top < mid) at = el; });
  s.root.dataset.step = at.dataset.step!;
  showStill(s, instant);
}
/* A switch stuck to the top of the screen (this one, and the clips' themes): a browser
   that moves the focus to one of its buttons scrolls to where the button would be if it
   wasn't stuck. So the page is put back where it was. */
function keepPlace(page: HTMLElement, box: HTMLElement): void {
  all('.clip-themes', box).forEach((themes) => {
    let y: number | null = null;
    const keep = (): void => { y = page.scrollTop; };
    themes.addEventListener('pointerdown', keep);
    themes.addEventListener('keydown', (e) => { if (e.key.startsWith('Arrow')) keep(); });
    themes.addEventListener('click', (e) => { // (one for the label, then one for its button; arrow keys send the second)
      if (y !== null) page.scrollTop = y;
      else keep(); // (nothing was pressed first: a screen reader's click, or voice control's)
      if (e.target instanceof HTMLInputElement) y = null;
    });
  });
}
function initStills(page: HTMLElement): void {
  const box = page.querySelector<HTMLElement>('[data-stills]');
  if (!box) return;
  const s: Stills = {
    page,
    root: box,
    view: box.querySelector<HTMLElement>('.pin-window [data-frame]')!,
    homes: new Map(all('.pin-step :is([data-frame] img, .tags)', box).map((el) => [el, el.parentElement!] as const)),
    steps: all('.pin-step', box),
    shown: '',
    changing: false,
  };
  stillSets.set(page, s);
  const radios = all<HTMLInputElement>('.clip-theme input', box);
  const read = (): void => radios.forEach((r) => {
    r.parentElement!.classList.toggle('on', r.checked);
    if (r.checked) box.dataset.object = r.value;
  });
  radios.forEach((r) => r.addEventListener('change', () => {
    // On a phone, one model's list of names can be a line longer than another's. So the
    // step across the middle of the screen is put back where it was.
    const here = s.steps.find((el) => el.getBoundingClientRect().bottom > root.clientHeight / 2) ?? box;
    const was = here.getBoundingClientRect().top;
    read();
    showStill(s);
    page.scrollTop += here.getBoundingClientRect().top - was;
  }));
  keepPlace(page, box);
  read(); // (a browser may remember the choice from last time)
  houseStills(s);
  placeStills(s);
  page.addEventListener('scroll', () => stepStills(s), { passive: true });
  narrow.addEventListener('change', () => { houseStills(s); placeStills(s); stepStills(s, true); });
  ['beforeprint', 'afterprint'].forEach((type) => window.addEventListener(type, () => {
    onPaper = type === 'beforeprint';
    houseStills(s);
    placeStills(s);
  }));
}
/* A write-up has just been put on the page: start from the step that's in view. */
function stillsShown(page: HTMLElement): void {
  const s = stillSets.get(page);
  if (s) stepStills(s, true);
}

/* ── Load-in ──────────────────────────────────────────────────────────────
   Tiles assemble out of static rather than flick in: each starts covered, and
   clears once everything it holds has arrived (its photo decoded, its words in
   the right type). None waits longer than PATIENCE; a photo that's later than
   that comes out of static of its own when it does arrive. */
const PATIENCE = 1500; // ms
const wait = (ms: number): Promise<void> => new Promise((done) => { setTimeout(done, ms); });

/* Settles once the kit's stylesheet is in and the first screen's faces are too
   (or, if something's blocking them, as soon as that's clear). */
async function typefaces(): Promise<void> {
  await (window as Window & { kit?: Promise<void> }).kit; // (see Typefaces.astro)
  const load = (faces: typeof ITALIC[]): Promise<unknown> =>
    Promise.allSettled(faces.map((f) => document.fonts.load(`${f.style} ${f.weight} 1em ${f.family}`)));
  await load(facesAt(location.pathname));
  if (!saving) load([ITALIC]); // or an essay's words would shift when it's first opened
}

const heard = (img: HTMLImageElement, ...events: string[]): Promise<unknown> =>
  new Promise((done) => { events.forEach((e) => img.addEventListener(e, done, { once: true })); });
/* Settles once a picture has arrived and is ready to be drawn. (Never, if it's lost for good.) */
async function arrival(img: HTMLImageElement): Promise<void> {
  if (!img.complete || !img.naturalWidth) await heard(img, 'load');
  await img.decode().catch(() => {});
}
/* Settles once a picture has arrived, or won't be. */
async function answer(img: HTMLImageElement): Promise<void> {
  if (!img.complete) await heard(img, 'load', 'error');
}

/* Static in place of a photo until it arrives. */
function holdPlace(img: HTMLImageElement): void {
  if (img.parentElement!.querySelector('.fizzle')) return; // it has some
  const s = layStatic(img.parentElement!, sizeOf(img.parentElement!));
  s.draw(() => true);
  arrival(img).then(() => clear(s));
}

async function assemble(tile: HTMLElement, type: Promise<void>): Promise<void> {
  const s = layStatic(tile, sizeOf(tile));
  s.draw(() => true);
  const img = tile.querySelector('img');
  let late = !!img;
  const photo = img && arrival(img).then(() => { late = false; });
  await Promise.race([Promise.all([photo, type]), wait(PATIENCE)]);
  if (late) holdPlace(img!);
  await clear(s);
}

/* ── Init ─────────────────────────────────────────────────────────────────── */
function init(): void {
  stage = document.querySelector<HTMLElement>('.stage')!;
  if (!stage) return;
  all('.writeup', stage).forEach((page) => {
    pages.set(page.dataset.for!, page);
    initClips(page);
    initStills(page);
    initPipeline(page);
    initPlace(page);
  });
  all('.carousel', stage).forEach(initCarousel);
  initLost(); // pictures that don't arrive get another go
  initWebp(); // ...and old Macs get the ones they can show
  initDescPanel(); // hovering a tile fills the nav box's description panel...
  initStickyDesc(); // ...which is pinned on screen, so it serves the tiles below the fold
  initAnimToggle(); // animations on/off (accessibility): sets html.reduce-motion
  all<HTMLFormElement>('.contact-form', stage).forEach(initContactForm);

  document.addEventListener('pointerdown', onPress);
  document.addEventListener('mousedown', onMousedown);
  document.addEventListener('click', dropStray, true); // before anything else hears of it
  // (Not on the document: an iPhone only reports a tap on a plain part of a page if
  // something around it, below the body, is listening.)
  all('.stage, .more-grid').forEach((el) => el.addEventListener('click', onClick));
  document.addEventListener('keydown', onKeydown);
  document.addEventListener('pointerover', warm);
  document.addEventListener('focusin', warm);
  // They're links, but they press like buttons: a slip of the mouse mustn't
  // start dragging one instead of opening it. (See global.css too.)
  document.addEventListener('dragstart', (e) => { if (linkOf(e)) e.preventDefault(); });

  // A /p/<id>/ page arrives with its write-up already showing (see Landing.astro).
  const initial = stage.dataset.openInitial;
  const place = (initial && wanted() === initial && places.get(initial)) || 0; // where it was, if this is a reload
  const type = typefaces().catch(() => {}); // (some hardened browsers have no document.fonts: it's not worth waiting for there)
  initHistory(initial, type);
  if (initial) {
    show(initial, place);
    setBehind(true);
  }

  // The photos on screen come first. Once they're in, or taking too long, the others.
  firstPhotos = initial
    ? Promise.race([Promise.all(all<HTMLImageElement>('img', pages.get(initial)).slice(0, 2).map(answer)), wait(PATIENCE)])
    : fetchTiles();

  // Nothing shows until html.ready (global.css): the home tiles once they're
  // under static, anything that isn't going to fizzle in once its type is here.
  if (initial || reduced()) {
    Promise.race([type, wait(PATIENCE)]).then(() => {
      // Its words have only now taken their real height. So go again to where it was, or to
      // the section that the link was for.
      const page = pages.get(initial!);
      if (place) page!.scrollTop = place;
      else if (location.hash && page?.scrollTop) page.querySelector(':target')?.scrollIntoView();
      root.classList.add('ready');
      if (!busy) settle(); // the keyboard can't be handed to a page that's still hidden
      // (Nothing's drawn in a tab in the background, or a page Chrome is loading ahead of
      // time for an address it sees coming, until it's looked at. So this waits for that too.)
      const drawn = (): void => { requestAnimationFrame(() => setTimeout(() => arrive?.(), 1000)); };
      if (document.readyState === 'complete') drawn();
      else window.addEventListener('load', drawn);
    });
    return;
  }
  all('.landing-grid .tile, .more-tile').forEach((tile) => assemble(tile, type));
  root.classList.add('ready');
}
init();
