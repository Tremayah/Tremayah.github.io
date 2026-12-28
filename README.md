# tremayah.com

Portfolio of Raphael Murray-Browne — product designer. Built with [Astro](https://astro.build)
and deployed to GitHub Pages. **Live at <https://tremayah.com/>** — the custom domain is set in
`public/CNAME` with DNS pointed at GitHub Pages and HTTPS enforced; `tremayah.github.io`
redirects there too.

## Architecture

A **single-page** site: a 3×2 grid of tiles fills the viewport, and every write-up opens over
it in place. Each write-up also has its own address (`/p/<slug>/`) that can be linked to, and
the browser's Back and Forward work as they would between ordinary pages.

- **Cell 0** is the contact card; **cells 1, 2 and 4** are project tiles — each caption carries
  a tag chip on its right, blue *university* / orange *personal*, read from the project's
  `scope` frontmatter; **cell 3** is the about tile; **cell 5** is a 2×2 **nav box**: a
  *description panel* across the top, with the **Essays** card and a links quad (Instagram,
  LinkedIn, **cv**, and the *animations on/off* toggle) below.
- **Hovering** a tile shows its blurb in the description panel, which empties again when the
  pointer leaves. On desktop the panel **sticks to the top of the screen** as you scroll, so it
  still has somewhere to show a blurb once you've scrolled down to the tiles below the fold.
  On touch screens, where nothing can hover, it's hidden and the Essays card and links take the
  whole cell.
- **Clicking a project** sends a ripple of glitchy pixel static out from its tile, with the
  write-up showing behind it. Every project opens to the **same layout**: its hero image
  lands in the **top-left tile** and the copy wraps around it, with a sticky scrolling-name
  **home bar** along the top. Click the bar (or anywhere off a link/image, or press Escape) to
  fizzle back home, to wherever you'd scrolled to.
- **cv** opens a full-page CV the same way as a project. The page scrolls freely to reveal more
  tiles below the fold — no buttons at either end. University and personal projects share the
  one grid, told apart by the caption tags.
- An **animations** toggle (the links quad's fourth tile) honours `prefers-reduced-motion` and, when
  off, makes every transition instant. On narrow screens (≤ 680px) the grid becomes a
  single-column scroller and an opened project is a full-screen overlay. On **short** screens the
  grid keeps a workable height (`--stage-h`, never under 46rem) and the page scrolls a little
  rather than squashing the contact card and the bio out of their cells.

### How the pieces fit together

```
src/
  components/
    Landing.astro        The whole site: builds the 3×2 grid from the `cells`
                         array (one tile per cell), the tiles below it from
                         `moreWorks`, and embeds every write-up, hidden. Also
                         holds the contact card and the 2×2 nav box.
    TileFace, HomeBar    Two pieces of it: a project tile's face, and the
                         scrolling name.
    Texture, Typefaces   What every page's background and lettering need.
  layouts/
    LandingLayout.astro  The page shell: <head>, typefaces, scripts.
  pages/
    index.astro          "/": a thin wrapper around Landing.astro.
    p/                   The same, for each write-up's own address.
    404.astro            The same again: a broken link lands on home.
  openable.ts            Which write-ups can be opened.
  styles/
    global.css           All styling, in one place (tokens in :root).
  scripts/
    site.ts              All behaviour: the pixel fizzle (`ripple` opens a page,
                         `wash` goes home), opening and closing in step with the
                         browser's history, the hover description panel and its
                         pinning, the animations toggle, the contact form,
                         carousels, the lightbox and the app clips. One `busy`
                         lock keeps rapid clicks from overlapping.
    background.ts        The drifting background texture.
  content/
    projects/*.md        The project write-ups (the content itself).
    essays/*.md          The essays.
  content.config.ts      Validates each one's frontmatter.
scripts/
  pictures.mjs           Makes lighter copies of the pictures at every build.
  headings.mjs           Gives write-ups' headings ids that don't clash.
```

### Adding a project

Drop a new `.md` file into `src/content/projects/`. Frontmatter fields: `title`,
`description`, `year`, `category`, `tags`, `scope` (`"personal"` for personal work — drives
the caption tag chip; omit for university), `stage` and `format` (two more optional tag chips:
how far it got, and whether it was a `"design sprint"`), `order` (controls position in the grid — lower
numbers first), and `cover` (the tile/article image; an optional `tile` gives the tile its own). **Projects without a `cover` are
hidden from the landing grid** — handy for stubs that aren't ready yet.

To actually put a project on the grid, give it a slot in the `cells` array near the top of
`src/components/Landing.astro` (one tile per cell) or add it to the `moreWorks` array
(rendered into `.more-grid` below the fold), and add its id to `src/openable.ts` so its
write-up is embedded and deep-linkable.

The Plain Text mirror (`scripts/export-plain-text.js`, which copied each project to a
`Plain Text/<slug>/<slug>.txt` file on every commit) is **disconnected** as of 7 Dec 2026: its
pre-commit hook is renamed to `.git/hooks/pre-commit.disabled`. The markdown is the only copy
that matters. Rename the hook back to `pre-commit` to turn the mirror on again.

- **Image galleries** inside a project's Markdown: `<div class="img-grid">` (3-up square
  crops), `<div class="hero-pair">` (2-up 3:2), or `<div class="hero-trio">`. Any image in a
  project body opens in the lightbox when clicked (or tabbed to, then Enter), so give each one an
  `alt` that says what it shows. A `<div class="carousel">` of `<img>` tags becomes a swipeable
  slideshow.
- **Pictures** go in `public/images/` and need no resizing: every build gives the page lighter
  copies to choose from, to suit each screen. (`npm run dev` shows the originals.)

### Fonts

Loaded from Adobe Fonts (the kit's address is in `src/type.ts`). The two main
families are set via CSS custom properties in `src/styles/global.css` — `--nav-font` (tile
titles / labels) and `--body-font` (write-up + form copy); the contact name uses
`lores-9-plus-narrow` directly. To use a new font, first add it to the kit at fonts.adobe.com,
then reference its CSS family name. Rebuild the site after any change to the kit: pages fetch the
first screen's font files early, from addresses noted down when they're built.

### Contact form

The top-left tile is a contact card: a `lores-9-plus-narrow` name, a short blurb, and
a message box. Clicking the name or blurb jumps focus into the message field. The form posts
directly to [FormSubmit](https://formsubmit.co)'s AJAX endpoint (`https://formsubmit.co/ajax/<alias>`),
so the page never navigates away. The **send button lives inside the message box and doubles as
the status display** (`initContactForm` in `site.ts`): red "send" → blue working dots → blue
"sent"/"error" → fades back to "send"/"retry". The destination is `FORMSUBMIT_ALIAS`, near the
top of `src/components/Landing.astro`.

> **First send needs activation:** FormSubmit emails a one-time confirmation link to
> `CONTACT_EMAIL` the very first time the form is submitted. Until someone clicks that link,
> messages won't be delivered — so send one test message and confirm it once after going live.

### Unlisted pages and the database

A few pages are deliberately linked from nowhere, marked `noindex` and left out of the sitemap. Each keeps its
own CSS and JS in its one `.astro` file, so nothing in the main site depends on them.

One of them lets visitors save things that everyone else can see. The site itself is static and can't store anything,
so that page talks to a **Firebase Realtime Database** straight from the browser, with no server of ours and no SDK. Its
access rules are kept in `firebase/`, but that's only a copy: a change takes effect when it's published in the Firebase
console. Pushing to `main` deploys the page, **not** the rules. The details, and how to test without touching the real
data, are in `CLAUDE.md`.

## Commands

| Command           | Action                               |
| :---------------- | :----------------------------------- |
| `npm install`     | Install dependencies                 |
| `npm run dev`     | Dev server at `localhost:4321`       |
| `npm run build`   | Build to `./dist/`                   |
| `npm run preview` | Preview the production build locally |

## Deployment

Pushing to `main` runs the GitHub Actions workflow in `.github/workflows/`, which builds with
Astro and deploys `./dist/` to GitHub Pages. `public/CNAME` holds the custom domain.

> **Note:** the repo's GitHub Pages source must be set to **"GitHub Actions"** (Settings →
> Pages → Build and deployment → Source) — not "Deploy from a branch". The latter makes
> GitHub run its own Jekyll build alongside this workflow and serve *that* instead, which
> renders this README as the homepage rather than the built site.

## Older versions

Two earlier redesigns were explored and abandoned before landing on the current single-page
grid: an early "pixel girl" landing splash, and a multi-page version with per-project routes
and view transitions. A snapshot of the **pixel-girl-era single-page site** is preserved on
the `backup-single-page` branch / `v1-single-page` tag, in case anything from it is ever
worth revisiting — it predates the current grid design by several redesigns, so treat it as
historical reference rather than something to restore over `main`.
