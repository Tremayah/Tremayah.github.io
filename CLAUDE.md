# Project notes for Claude

## Where things are (since 27 Nov 2026)

- This repo lives at `~/Claude Habitat/Website/portfolio`, outside iCloud. Raphael's plain-text pages, landing-page
  images and webpage PDFs sit beside it in `~/Claude Habitat/Website/Portfolio Website (git)/` (the Plain Text mirror
  below is its `Plain Text/` folder). Never move either into Desktop or Documents, and never use a `.nosync` rename.
- `~/Claude Habitat/_INDEX.md` maps the rest of Claude's projects.

Raphael Murray-Browne's portfolio. Astro static site → GitHub Pages. (One unlisted page also uses a small database: see
The Christmas list.)

## Addresses (important — read this)

- **The site we build here is LIVE at <https://tremayah.com/>.** That's the custom domain (set
  in `public/CNAME`, DNS pointed at GitHub Pages, HTTPS enforced). `tremayah.github.io` still
  resolves and redirects to it.
- **`raphaelmurraybrowne.com` was the OLD WordPress site — it's gone (taken down Oct 2026).**
  There's nothing left to scavenge there; Raphael's own words now come from his Google Docs and
  the Plain Text mirror. Nothing in this repo references it — don't reintroduce links to it.

tremayah.com is the only address that exists. Don't invent others.

The site icons (`public/favicon.*`, `apple-touch-icon.png`, `icon-192/512.png`) are the bold
Lo-Res 9 Plus Narrow "T" from the homepage name, redrawn as its 6×6 pixel grid in
`--title-color` **with every corner rounded** — outer and inner, at 0.28 of a pixel, as the
font draws it (measured against the browser's render: 99.6% pixel match). Don't square the
corners off: that reads as a different font. (A placeholder until Raphael designs a proper logo.)

## What this is

A **single-page app** with one canonical home (`/`) plus a deep-linkable page per
openable project at `/p/<slug>/`. A 3×2 grid of tiles fills the viewport; opening a project
swaps the URL via the History API (no real navigation — same app, write-up revealed in place).
The files that matter:

- `src/components/Landing.astro` — **the whole app**: builds the grid from the `cells` array
  (one tile per cell) and embeds every openable write-up, hidden.
  Takes an optional `openId` prop → `data-open-initial` on the stage, so a deep link arrives
  with that write-up already showing. `FORMSUBMIT_ALIAS` and `UNDER_CONSTRUCTION` live up top.
  Two pieces of it have their own files: `TileFace.astro` (what a project tile shows) and
  `HomeBar.astro` (the scrolling name).
- `src/pages/index.astro` — thin wrapper: `<LandingLayout><Landing /></LandingLayout>`.
- `src/pages/p/[slug].astro` — pre-renders a real page per openable id (`getStaticPaths` over
  `src/openable.ts`), passing `openId` + the project's own title/description/OG image.
- `src/openable.ts` — single source of truth for the openable/deep-linkable ids.
- `src/scripts/site.ts` — all behaviour (see the model below). The browser's history is the
  record of what's open, and the page follows it (`wanted` → `sync`); cold deep links open
  instantly.
- `src/scripts/background.ts` — the drifting dithered texture (WebGL, drawn small, 16 times a
  second); `Texture.astro` puts it on a page.
- `src/type.ts` — the Adobe Fonts kit, and the faces the first screen waits for;
  `Typefaces.astro` loads them.
- `scripts/pictures.mjs` — a build step that makes lighter copies of every picture (see What
  keeps it fast).
- `src/styles/global.css` — all styling; design tokens in `:root` (`--grid-gap`, `--grid-pad`,
  `--cap` caption-band height, `--stage-h` stage height, `--marquee-h`, colours).

## Behaviour model (current — README goes deeper)

- **Grid.** Cell 0 = the contact card. Cells 1, 2 and 4 = project tiles; cell 3 = the about
  tile. Cell 5 = a 2×2 **nav box**: the top row (both columns) is the **description panel**;
  bottom-left is the **Essays** card (`.nav-essays`, opens like a project). Bottom-right is a
  **links quad** (`.nav-quad`) — its own 2×2 of small `.nav-mini` tiles: **Instagram**,
  **LinkedIn**, the **cv** page button, and the **animations on/off toggle**.
- **Tags.** Every project caption carries a chip on its right — blue **university** / orange
  **personal**, from the `scope` frontmatter field (defaults to university). Both kinds share
  the one landing page; there is no separate personal-projects view.
  Two optional chips sit left of it: `stage` (concept / prototype / product), then `format`, how the
  project was run (so far only green **design sprint**, on Hiri Hut). New values go in the enum in
  `src/content.config.ts` and need a colour in `global.css`; restart the dev server to see them.
- **Hover** anything carrying a `data-desc` → its blurb shows in the nav description panel (no
  typing animation), and the panel empties again when the pointer leaves. A blurb may carry a
  blank line (`\n\n`) to break itself in two; the animations toggle's blurb names its own
  current state. On desktop the panel **sticks to the top** — `initStickyDesc` leaves it in
  flow until it would scroll off, then fixes it a grid-pad from the top (`.nav-desc-slot` holds
  its place in the grid), so the tiles below the fold have somewhere to show their blurbs.
  Not `position: sticky`: the stage is `overflow: hidden`, which would be its scrollport and
  never scrolls, and a sticky box can't leave its parent's area anyway. Parked, it carries
  `z-index: 5` — above the rest of the nav cell (which would otherwise scroll over it), below
  an open write-up (6) and the fizzle overlays. On **touch screens** (`@media (hover: none)`)
  nothing can hover, so the panel is hidden outright and the Essays card + links quad take the
  whole nav cell — side by side in a wide cell, stacked in a portrait one (a container query on
  the cell, above the mobile breakpoint only).
- **Opening a project** (`openView`): the *whole* screen fizzles (a ripple from the clicked
  tile) and the project's **hero image appears in the TOP-LEFT**, with the copy wrapping around
  it — the same layout for every project, regardless of which tile was clicked. Tiles, cards and
  bars are real links (`<a href data-open>`, `data-home`, `data-back`), so ⌘-click, "copy link"
  and visitors without JavaScript all work; a plain click is caught and played as a page change.
  The page behind keeps its scroll, so closing lands where you were. The opened write-up carries a sticky
  **home bar** at the top (the scrolling name); click it (or anywhere off a link/image) to go
  home. **cv** opens the same way but full-page (no hero). The clicked tile does **not** persist
  any more (no "sliced title").
- **more works** = the homepage scrolls; scrolling down reveals extra `.more-grid` tiles below.
  No buttons either end — the page just scrolls, and the pinned description panel follows.
  Panopsis (a personal project) lives here alongside the university work.
- **Essays** (`/p/essays/`) is a grid of tiles (title · word count · month written), built in
  `Landing.astro` from `src/content/essays/*.md` via `src/essays.ts` — newest first by the
  `written: "YYYY-MM"` frontmatter (`order` breaks same-month ties); word count is computed
  from the body, excluding headings, the italic byline/AI note and everything from an
  `AI Use`/`References` heading on. Each essay is its own write-up at `/p/essays/<slug>/`
  (`src/pages/p/essays/[essay].astro`) with the home bar plus a sticky `← essays` back button.
  It's the one place history goes two deep (home → Essays → essay, state `parent: 'essays'`):
  the back button / Escape / browser Back step up one level (`swapView`), the home bar jumps
  both (`history.go(-2)`). Essay pages and the Essays page carry `data-no-click-close`, so a
  stray click on the text doesn't close them. Essay text is Raphael's own, verbatim from his
  Google Docs — don't paraphrase or summarise it on the page. The plain-text export doesn't
  cover `src/content/essays/` (it only reads `projects/`).
- **Short viewports.** The stage is `--stage-h`: the screen's height, but never under `46rem`.
  (`--screen` is `100dvh`, or `100vh` in browsers too old for that: use it, not either unit. The
  stage alone takes `100svh`, which holds still while a tablet's toolbar slides away.) Below
  ~736px the rows are shorter than the contact card and about copy need and both clip
  (an ordinary ~660px laptop window was already losing the message box). Short screens get a
  stage a little taller than the window and a little scrolling instead. `.more-grid` rows read
  the same token, and an open `.writeup` is pinned to `--screen` so it can't run past the fold
  while page scroll is locked.
- **Robustness:** every page change runs through `change()`, one at a time under a `busy` lock,
  so spam-clicking can't overlap waves. A link clicked meanwhile (`next`), or Back, isn't lost:
  the static runs `HURRY` times faster to its end, then goes there. The second half of a double
  click or tap is dropped instead (`stray`), or it would act on whatever has just arrived.
  Animations honour `prefers-reduced-motion` and the toggle
  (`html.reduce-motion` → instant, no wave). On narrow screens (`≤680px`) the grid becomes a
  single-column scroller and an opened view is a full-screen overlay (`compact()` → instant).
- **The fizzle**: flat, background-coloured cells snapping on and off. Each layer is one small
  `<canvas>` with a pixel per cell (`layStatic`), so it costs the same however much it covers.
  `ripple` opens a page: a ring of static travels out from the tile, and the new page shows
  inside it through a `clip-path` circle whose edge the ring hides. `wash` (`cover`, swap,
  `clear`, in random waves) goes home and changes clip, and its second half is the load-in.
  `play` is the clock: a slow frame holds the animation up rather than skipping it ahead.
  Tunables: `PX` (cell size), `SPREAD`, `HOLD`, `JITTER`, `STAGGER`, `BUCKETS`.
- **Keeping your place.** Turn a phone on its side, or drag the window narrower, and what's across the
  middle of the screen stays there (`placeNow`, `backTo`): in a write-up (`initPlace`), and at home,
  whose place is noted when a write-up covers it and put back after. Browsers only do this for the page
  itself, not for a box that scrolls inside it.
- **Pictures in a write-up** enlarge with a click, or with Enter once tabbed to (`layOut` makes
  them reachable). On an Android phone, Back shuts one again (`CloseWatcher`). One lost to a bad
  connection is asked for again (`onLost`), since the page is never reloaded, and so are the
  typefaces (`refetchType`, `Typefaces.astro`). On a device saving its battery the clips won't
  start by themselves, so they count as paused and the button says "play" (`startClip`). They wait to be
  asked for someone saving data, too (`saving`).
- **The texture** (`background.ts`) is faint see-through shading over the page's own background,
  not pale paint, so words stay readable if an extension or a phone has made the page dark. The
  static reads its colour off the page (`ink`) for the same reason.
- **Broken links** land on home (`404.astro`), at home's address.
- **Printing** a write-up gives clean pages: the name once, every carousel picture, no clips or
  buttons (`@media print`, at the foot of `global.css`).

## What keeps it fast

Worth knowing before changing how pages load or open:

- **A shut write-up costs nothing.** They're all in the page, but `hidden`, so the browser never
  lays them out. Anything added to one must stay still until it's open (as the clips do).
- **One file per page.** The stylesheet and scripts are written into the HTML
  (`astro.config.mjs`), so only photos and typefaces are fetched.
- **The photos on screen go first.** GitHub Pages sends everything at once and ignores
  `fetchpriority`, so the rest are held back until those are in: `html.photos-first` keeps them
  from the browser, `fetchTiles` lets them go. An open write-up's other pictures then arrive two
  at a time (`fetchRest`), ahead of a home page waiting behind it.
- **The build resizes pictures.** Write `<img src="/images/…">` as ever: the built page gets its
  size and a choice of WebP copies (`/_img/<width>/…`). `npm run dev` shows the originals, and
  so do Macs too old for WebP (`initWebp`), which is one reason to add photos as JPEGs.
- **Typefaces never hold the page up.** The kit loads in the background (`Typefaces.astro`), and the
  first screen's files are fetched alongside it, at addresses read out of the kit when the site is
  built. So after changing the kit, push something to rebuild. The kit asks for a second file in turn,
  from `p.typekit.net`, which only counts visits. Nothing may wait for that one or mind losing it: ad
  blockers often stop it, and a stylesheet `<link>` then says that the whole kit has failed.
- **The click is prepared for.** Resting on a tile fetches its first pictures (`warm`); pressing
  the mouse lays the page out unseen (`onPress`), so the ripple starts without a hitch.
- **What moves by itself repaints nothing else.** The page being read holds the texture's graphics
  canvas itself: Safari paints a mere copy in with everything around it, photos and all, 16 times
  a second. And the sliding name is twelve small pieces, as Safari works out one very wide piece
  again at every frame.
- **Nothing shows until `html.ready`**, so tiles don't flash before their static. If the script
  breaks they appear after 2.5s anyway; with scripts off, straight away.

Projects are markdown in `src/content/projects/*.md` — the **source of truth**; the site builds
from them.

**The Plain Text mirror is disconnected (since 7 Dec 2026, Raphael's call).** It used to run from
a pre-commit hook, copying each project to `…/Plain Text/<slug>/<slug>.txt` via
`scripts/export-plain-text.js`. The hook is renamed to `.git/hooks/pre-commit.disabled`, so
committing no longer touches the Plain Text folder, and nothing there is kept in step with the
site. Don't run the export or fold `.txt` edits into the `.md` unless he asks. The script and
the folder are left as they were, and renaming the hook back to `pre-commit` reconnects it.

## The Christmas list (`/christmas/`, unlisted)

Live since 11 Dec 2026. `src/pages/christmas.astro` is self-contained like `/cv-design`: noindex, linked from nowhere,
not in the sitemap. Keep its address out of the README, which is the public repo's front page.

**Raphael mustn't see the marks** (who has crossed off or written what). Nothing is fetched until "I am not Raphy" is
pressed, so on the live page don't press it. Don't read the live database, open the console's **Data** tab, or repeat
what's in it to him, unless he asks.

- **The page.** The list is plain HTML, from the `LIST` array at the top of the file, in Raphael's own words. The
  cross-offs and notes are the only thing on tremayah.com that visitors can save. Raphael's words are red, theirs blue.
- **The database.** A Firebase Realtime Database in Belgium: project `tremayah-christmas`, free plan, in Raphael's
  Google account. No SDK: an `EventSource` streams every change, and each mark is one `fetch`. Its address is in the
  page on purpose; the rules are what protect it, not secrecy.
- **What's stored.** `christmas-2026/<item id>/crossed` is the name of whoever crossed it off (`""` if they didn't say).
  `christmas-2026/<item id>/notes/<id Firebase makes>` is `{ text, by }`. Nothing else is accepted.
- **The rules.** `firebase/christmas.rules.json` is our copy; editing it does nothing until it's pasted into the console's
  **Rules** tab and published. Marks can be added or removed, never overwritten, and only for the listed item ids. Names
  stop at 40 characters, notes at 300. There are no logins, so anyone with the link can put an item back.
- **The cat.** Raphael's own render, copied as is from `~/Documents/Personal Projects/Low Poly Cat/Renders/`.
  `cat-still.png` is one frame of it, shown to people with reduced motion on.

**Adding an item**, in this order, so it's never on the page before the database will take it:

1. Add it to `LIST` with a new id. Never change an existing id: it's the database key, so its marks would be lost.
2. Add the id to both `.write` lines in `firebase/christmas.rules.json`, then publish those rules in the console.
3. Before the page goes live, check that id alone: `PUT` a name to `<database>/christmas-2026/<id>/crossed.json`, then
   `DELETE` it (200 both times; 401 means the rules don't have the id).
4. Push the page to `main`. Browsers keep the old page for up to 10 minutes, so an old copy isn't a failed deploy.

**Testing anything else** goes against a stand-in, never the real list: `PUBLIC_CHRISTMAS_DB=http://localhost:<port> npm
run dev`. There isn't one in the repo; it's a throwaway Node server answering `GET` (including the event stream), `PUT`,
`POST` and `DELETE` the way Firebase does.

**Reusing or retiring it.** For another year, change `christmas-2026` in both the page (`ROOT`) and the rules. To retire
it, delete the page, `public/images/christmas/` and `firebase/`; Raphael deletes the Firebase project himself.

## Gotchas

- **GitHub Pages source must be "GitHub Actions"**, not "Deploy from a branch" — otherwise
  GitHub runs its own Jekyll build alongside the real workflow and serves the README as the
  homepage. (This already bit us once.)
- **FormSubmit needs a one-time activation**: the first message submitted triggers a
  confirmation email to `CONTACT_EMAIL`; only Raphael can click it. The dev sandbox may also
  block outbound requests to formsubmit.co, so verify markup/JS, not delivery.
- **The preview throttles `requestAnimationFrame` and smooth-scroll**, so animation *timing*
  and rAF-driven state can't be observed there — assert on `preview_eval` DOM measurements and
  end states, not on mid-animation reads. `preview_screenshot` can also return a stale frame.
- The Astro **dev toolbar** (dark pill, bottom-centre) is dev-only and never ships.
- **Chromium drops `history.replaceState` while a page is closing**, so how far down each page
  was, home included, is kept in `sessionStorage` (`places` in `site.ts`), not in the history.
- **Home isn't always beneath a `/p/` page.** It's put there on arrival (`arrive` in `site.ts`), but
  not until the page has been drawn and everything's in: a link to some words on it (`#:~:text=…`,
  as Google's can be) comes to nothing if the address changes before the browser has found them.
  And Chrome loses it from a tab that's 50 steps deep. So `leave` looks before it steps back
  (`isBeneath`), or going home would leave the site.
- **Browsers from before 2023 hold `popstate` back** until every picture has arrived, so until
  then `initHistory` looks for itself (`looking`). Don't tidy it away.
- **Safari gives a lost preload straight back.** Ask again for a file that a `<link rel="preload">` failed to
  get and it fails again at once, without going to the network. Ask at a slightly different address
  (`refetchType` adds a `&`).
- **Safari 15 has no container units** (`cqi`). `@supports not (width: 1cqi)`, near the foot of
  `global.css`, is its fallback: anything newly sized in `cqi` needs a line there too.
- **Privacy extensions and hardened browsers take things away**: canvases, storage, CSS
  animations, even `document.fonts`. The site does without each one, but only because nothing
  waits on it: anything that does needs a way out (a timer, a `catch`), or the page stays blank
  or jams.
- **An iPhone changes whatever it isn't told to leave alone**, and Safari on a Mac shows none of it. It enlarges
  the wider paragraphs when held sideways (`text-size-adjust`), draws its own look over any button with a
  coloured background (`appearance: none`) and zooms in on a text box whose type is under 16px.
- **Safari's Tab key passes over links** unless they have a `tabindex`, so every tile, card, bar
  and button that's really a link carries `tabindex="0"`.
- **Windows' high-contrast themes drop fills and gradients.** So whatever fills in when the keyboard
  reaches it also has a see-through outline (`2px solid transparent`), which they colour in. Don't write
  `outline: none` there.
- **`.more-grid` needs its `isolation: isolate`.** Without it, the dates on its tiles show
  through an open write-up.

## Reading PDF mockups / design specs

Raphael may send project-page designs as a tall PDF. **Don't view a tall page directly** — it's
downscaled to a fixed budget and fine text/measurements blur. Use the **`pdf-tiles`** skill
(`.claude/skills/pdf-tiles/`): `sh .claude/skills/pdf-tiles/tile.sh <file.pdf>`, then Read the
`pdf-tiles/tile_*.png` strips in order (each rendered at the display width, so it stays sharp;
`pdf-tiles/tiles.txt` lists the y-range of each). Needs poppler (`pdftoppm`), already installed.

## Commands

`npm run dev` (→ :4321) · `npm run build` (→ ./dist) · `npm run preview`

## Safety

Force-pushing / `git reset --hard` on `main` affects the live site — never do it without
explicit confirmation. The `backup-single-page` branch / `v1-single-page` tag are an old
historical snapshot (pre-current-design), not a restore target.
