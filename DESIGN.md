# Design Language

A reference for this site's visual and creative DNA — for Claude/Fable to load
when building or extending project pages. Captures what's *currently* encoded
in `src/styles/global.css` and `src/scripts/site.ts`, organised into **hard
rules** (the site's signature — don't deviate without a deliberate decision)
and **heuristics** (judgment calls to make per project), followed by a full
token reference.

## Hard rules

These are load-bearing for the site's identity. A deviation should be a
deliberate creative decision, not a default.

### Palette
- `--fg: #1c1c1c` — body text / dark foreground
- `--bg: #fafafa` — page background
- `--body-color` / `--title-color: #f80d0d` — red; project body copy AND
  titles
- `--highlight: #0913ff` — blue; hover/active/interactive states
- `--accent: #5200ff` — purple; inline links only
- `#ff4d4d` — bright red; "under construction" badges/notices (distinct from
  the body/title red)
- White (`#fff`) on red/dark — badge text, nav box labels

### Typography
- `cofo-sans-pixel` (`--nav-font`) — nav labels, badges, toggle, UI chrome
- `argent-pixel-cf` (`--body-font`) — project body copy, descriptions,
  captions
- `lores-9-plus-narrow` — large display: titles, names, marquee (falls back to
  `--nav-font`)
- Convention: **UI chrome is lowercase**, **titles/names/headings are
  uppercase**
- All sizes are fluid `clamp(min, preferred, max)` — no fixed breakpoint
  jumps except the single mobile breakpoint at 680px
- Bold (700) for labels/titles/headings; regular (400) for body prose

### Hard edges
- `border-radius: 0` everywhere, no exceptions. This is a signature, not an
  oversight.
- Thin (1.5px) borders in red (`--body-color`) where borders appear at all —
  solid for active dividers (writeup bar, contact form), dashed for
  placeholders. Draw them as `border` or `outline`, never `box-shadow`: on an
  ordinary (non-Retina) screen a line this thin only comes out the same on all
  four sides that way.
- Shadows are essentially unused — the one exception is the lightbox image
  (`0 8px 48px rgba(0,0,0,0.5)`).

### Motion language
Two distinct systems, both deliberately **glitchy / non-eased** — this is a
signature, not a placeholder for "real" easing later:

- **The wash** (`wash()`) — static covers its box in random waves, what's
  underneath changes, and it clears the same way. Cells snap on and off, no
  transition (`PX=22px`, `STAGGER=220ms` each way, `BUCKETS=18`). Used for
  going home, Back and Forward between essays, changing clip, and (its second
  half) the load-in.
- **The ripple** (`ripple()`) — a ragged ring of the same static travels out
  from the clicked tile with the new page showing inside it: linear/no easing,
  `SPREAD=440ms`, `HOLD=80ms`, `±25ms` jitter. Used for opening a page.
- Ordinary UI transitions (hover states, form focus, carousel height) DO use
  `ease`, 0.15–0.5s — only the two "scene-change" systems above are
  deliberately non-eased.
- `reduced()` (prefers-reduced-motion / user toggle) and `compact()` (≤680px)
  both collapse every page change to its instant end-state (phones keep the
  load-in). Always preserve this escape hatch for new motion.

### Imagery default: uncropped
- Default for project images is **natural aspect ratio, no cropping**
  (`width: 100%; height: auto`). This was a deliberate fix — the carousel used
  to crop to 3:2 and no longer does.
- The **one sanctioned exception** is the hero/cover image
  (`.wrap-hero-img`), which is `object-fit: cover` by design — it's sized to
  fill the top-left grid cell.
- The lightbox always shows the whole picture (never crops).

## Heuristics — judgment calls per project

### Composition grammar
Standard shape for a project writeup, top to bottom:

1. Sticky marquee bar (project name, scrolling, click = home)
2. `under construction` notice, if applicable
3. Title (large, red, uppercase, `lores-9-plus-narrow`)
4. Description — one bold lead paragraph
5. Body copy beside/below the floated hero (desktop) / hero stacked above
   (mobile, ≤680px). Two modes, picked automatically:
   - **Flow pages** (no section headings) — copy wraps the hero, filling the
     space beside *and* below it (no blank gap). The default.
   - **Article pages** (body broken into `## sections`) — the lead paragraph
     runs as a clean column beside the hero (a BFC, so it never wraps
     underneath), and the next block clears below it. Switched on by
     `.project-body:has(> h2)`; you don't add a class, you just write headings.
     Smart Jewellery and Living Lamp are the reference article pages.
6. Supporting media — pick from the primitives below based on what the
   material actually contains; don't force content into a primitive it
   doesn't fit.

### Layout primitives (pick based on content shape)
- `.carousel` — ≥2 related shots the reader should flick through (e.g.
  prototype iterations). Natural aspect ratio, swipeable, with arrows and a
  counter.
  Full-width it's a feature; a tall/portrait set will dominate the page (two
  screens tall), so for those prefer the **carousel-beside-text** row below.
- **Carousel beside text** — a `.carousel` in a row's media slot:
  `<figure class="proj-media proj-media--carousel"><div class="carousel">…</div></figure>`
  inside a `.proj-row` (compact slider on one side, a paragraph on the other,
  vertically centred; stacks full-width on mobile). The right home for a
  portrait set you want small. Living Lamp's hinge/snapped-tap row is the
  reference.
- `.hero-pair` / `.hero-trio` — 2 or 3 images side by side, cropped to a
  shared 3:2 ratio — use when images are genuinely comparable/same subject and
  cropping to match doesn't lose information.
- `.img-grid` — 3-column square grid — for collections where uniformity
  matters more than each image's native framing.
- Standalone `<img>` — a single figure (e.g. a scale drawing, diagram) —
  natural aspect ratio, centered, `cursor: zoom-in` for the lightbox.
- `.proj-split` / `.proj-aside` — **text beside image**, the main pacing
  levers. `.proj-split` pairs one image with a paragraph in a shared row;
  `.proj-aside` is a constrained text column set beside floated media (`--r`
  variant aligns right). Use these freely to break the full-width stack — see
  Pacing & rhythm.
- `.proj-row` / `.proj-posters` — bespoke full-bleed layouts for a deliberate
  hero or section break. Full-bleed is punctuation: use it for emphasis, not as
  a default.
- **Pinned window** (`.clips` › `.clip-themes` + `.pin`) — **new: Raphael
  chose it on 22 Dec 2026, for Panopsis.** For a piece of software shown as
  short clips of it running. Steps of words (`.pin-step`) scroll on the left;
  an app window (`.pin-window`) stays pinned on the right and plays the clip
  for the step whose top has passed the middle of the screen. Changing step
  swaps the clip under the site's own fizzle (`wash()` on the frame).
  Under the window: a square per step (filled up to the current one), a
  caption naming the clip and theme (`simpler · night`), and a pause button.
  Above it all, a sticky **theme box** (just under the home bar): a radio
  group, one choice per theme of the app, each with a small swatch of that
  theme's colours, red 1.5px border, the chosen one filled red, nav font,
  lowercase. Choosing a theme swaps every clip and poster, and the playing
  clip carries on from the same moment, so it reads as the app changing
  theme. Only the app inside the frame changes colour; the page never does.
  Phones (≤680px): no window; each step shows its own clip inline (chip,
  clip, words), and only the clip most in view plays. Animations off: no clip
  plays, each shows its poster (the clip's end state). Weight: no `src` or
  `poster` in the markup; site.ts (`clipsShown`) sets them, for the chosen
  theme only, once the write-up is open and the step is near, and unloads
  them when it shuts, so the home page (which embeds every write-up) loads
  no video. Clips live in `public/images/<slug>/<clip>-<theme>.mp4` with a
  `.webp` poster beside each; record at the frame's shape, 1120 × 760.
- **For Render Pipeline** — **new: Raphael chose these on 26 Dec 2026.**
  - **Run-through** (`.clips.run`). The pinned window with stills in place of
    clips, and a switch of models in place of themes. Every picture of one
    model comes from one camera, so only the step changes. Two red dots, one
    by the picture and one on the edge of the next step, line up as it
    changes.
  - **Tags** (`.tags`). Red lines from the parts of a picture to their names,
    in hundredths of the picture's width. Names are paper-coloured with a red
    edge. Up to 680px they become numbers, with the names underneath. They
    never catch a click.
  - **Drift** (`.drift`). A canvas over the hero, part way between two
    pictures of the same thing. The edge between them wanders in clumps of
    small squares, slowly, and takes no notice of the cursor.
  - **Keys** (`.key`). Buttons that look like buttons. Anything raised (a
    thick red bottom edge) can be pressed, and the one that's down and red is
    what's chosen.
  - **Deck** (`.try` › `.deck`). A wide picture with a row of keys joined on
    underneath. Everything that can change the picture is in the deck, and
    nothing on the picture itself can be pressed.
  - **Log** (`.log`). Words with something small to drag under them in the
    left third, and what it changes, large, in the rest.
  - **Copy box** (`.skill`). A text file to take away: its name and one key on
    top, and the text under them, which scrolls. For something worth copying
    whole, like a prompt or a skill.
  - **Shots** (`.shots`). One big picture and two small ones, each with a name
    on a paper label in its corner.
- `.proj-credits` — small left-aligned text at the foot of a page, for the
  sources of material that isn't Raphael's (a paper, open-licence pictures).

When source material doesn't cleanly fit any of these (process diagrams, video
stills, side-by-side comparisons with annotations), **flag it** rather than
forcing it into the nearest primitive.

### Section headings
- `## Heading` renders as a **red-box / white-text chip** — the title red
  (`--title-color`), echoing the "under construction" chip (the bright `#ff4d4d`
  stays reserved for UC). This is the default; using headings is what turns a
  writeup into a paced, titled "article" (see the two modes under Composition
  grammar). Keep them short and uppercase reads naturally.
- A heading **hugs the block it introduces**: a `.proj-row` / `.proj-full` /
  `.carousel` / grid / hero-pair immediately after an `h2` automatically drops
  the big top margin it would otherwise carry. Don't hand-tune the gap, and
  don't put a stray paragraph in just to absorb it.

### Pacing & rhythm
The page should read as a paced sequence of text and image, not a slab of prose
followed by a gallery. Generous vertical breathing room is part of the look —
lean on `--gap-lg` between movements.

- **Interleave, don't batch.** Distribute media through the writeup so a visual
  lands every screen or two of scrolling. Never stack all the prose first and
  all the images last — the most common failure.
- **Cap the prose run.** No more than ~2 short paragraphs (or a paragraph + a
  short list) between visual breaks. Keep paragraphs to ~3–4 lines at the
  body's reading width; break longer ones unless the thought genuinely can't be
  split.
- **No back-to-back media.** Two image blocks separated by one sentence read as
  a dump — put a real beat of text between them, or merge them into a single
  carousel/grid.
- **Vary the block type.** Don't repeat the same full-width stack down the page.
  Rotate the text↔image relationship: floated hero → text beside image →
  full-bleed row → carousel → grid. Changing *how* text and image relate is
  what creates rhythm.
- **Full-width solo images are punctuation, not the default.** Reserve them for
  a genuine hero or section break — a handful per page at most. Most images
  belong in a carousel, grid, or beside text.
- **Text-beside-image is the main pacing lever.** `.proj-split` / `.proj-aside`
  break the full-width stack and let prose and media share a row — use them
  freely, not "sparingly".

### Voice & copy
- **Verbatim-first**: use the project owner's own words from prior write-ups
  wherever they exist. Typo fixes only (e.g. "it's" → "its" where it's clearly
  a typo, not a style choice).
- Report back **every word that isn't verbatim** — what was changed, what was
  newly written, and why — so authorship stays clear.
- The frontmatter `description` is a short tagline in the same voice, not
  marketing copy.

### "Under construction" system
- `.uc-badge` (tiles) / `.uc-badge--small` (nav buttons) / `.uc-notice`
  (writeups) — bright red `#ff4d4d`, white text, `--nav-font`, lowercase.
- Applied to anything not yet finished. Removing it is a status change (the
  project is genuinely complete), not a styling change — treat it as a
  deliberate decision.

---

## Reference: full token inventory

### Color tokens (`:root`, `src/styles/global.css`)
| Token | Value | Use |
|---|---|---|
| `--fg` | `#1c1c1c` | body text / dark foreground |
| `--bg` | `#fafafa` | page background |
| `--body-color` | `#f80d0d` | project body copy, red accents |
| `--title-color` | `#f80d0d` | project/writeup titles (same red) |
| `--highlight` | `#0913ff` | hover/active/interactive blue |
| `--accent` | `#5200ff` | inline link color (purple) |
| `--nav-font` | `'cofo-sans-pixel', sans-serif` | UI/nav/badges |
| `--body-font` | `'argent-pixel-cf', sans-serif` | body copy |
| `--grid-gap` | `clamp(0.5rem, 1.5vw, 1.25rem)` | gap between grid tiles |
| `--grid-pad` | `clamp(0.75rem, 2vw, 1.5rem)` | padding around grid |
| `--cap` | `clamp(1.5rem, 2.3vw, 2rem)` | caption band height |
| `--marquee-h` | `clamp(2rem, 4.4vw, 3rem)` | sticky home bar height |
| `--tag-app` | `var(--fg)` | the **app** chip (software in use; Panopsis) |
| `--tag-skill` | `#7b2fd6` | the **skill** chip (a Claude skill; Render Pipeline) |

Other hard-coded colors: `#ff4d4d` (UC badges), `#fff` (text on red/dark),
`#f1f1f1` (placeholder bg), `rgba(28,28,28,0.55)` (carousel controls),
`rgba(0,0,0,0.90)` (lightbox overlay), `rgba(0,0,0,0.5)` (lightbox shadow).

### Typography scale
All fluid via `clamp()`:

| Element | Size |
|---|---|
| `.uc-badge--small` | `clamp(0.45rem, 0.7vw, 0.6rem)` |
| `.uc-badge` | `clamp(0.6rem, 0.95vw, 0.85rem)` |
| placeholder label | `clamp(0.75rem, 1.3vw, 1.1rem)` |
| `.tile-name` | `clamp(0.85rem, 1.4vw, 1.2rem)` |
| anim toggle | `clamp(0.55rem, 0.85vw, 0.72rem)` |
| nav box | `clamp(0.6rem, 1vw, 0.95rem)` |
| description panel | `clamp(0.6rem, 0.95vw, 0.82rem)` |
| contact email/message | `clamp(0.65rem, 1.05vw, 0.85rem)` (0.92rem ≤680px) |
| contact info list (beside name) | `clamp(0.6rem, 0.92vw, 0.82rem)` (0.82rem ≤680px) |
| contact welcome note (≤680px only) | `clamp(1.4rem, 6vw, 2.4rem)` |
| send button | `clamp(0.85rem, 1.45vw, 1.2rem)` |
| `.uc-notice` | `clamp(0.7rem, 1.2vw, 0.9rem)` |
| `.project-desc` | `clamp(0.85rem, 1.5vw, 1.15rem)` |
| `.project-body` | `clamp(0.85rem, 1.5vw, 1.1rem)` |
| `.writeup-title` | `clamp(1.6rem, 3.6vw, 3.2rem)` |
| writeup marquee item | `clamp(1.1rem, 2.8vw, 2rem)` |
| contact name | `clamp(1.6rem, 4.3vw, 3.75rem)` (`clamp(2.4rem, 9vw, 3.6rem)` ≤680px; name + info stay side-by-side) |
| project `h2` | red-box chip, `clamp(0.62rem, 1vw, 0.8rem)`, uppercase, `--nav-font` |
| project `h3` | `0.65rem`, uppercase |

Letter-spacing: `-0.04em` (contact name), `-0.03em` (titles/marquee),
`-0.01em` (project body). Line-height ranges from 1 (UI labels) to 1.6
(project body) to 1.7 (UC badge).

### Spacing / grid
- Landing grid: **3 columns × 2 rows**, `gap: var(--grid-gap)`,
  `padding: var(--grid-pad)`, cell height
  `calc((var(--stage-h) - 2 * var(--grid-pad) - var(--grid-gap)) / 2)`.
- Nav box (bottom-right cell): 2×2 grid, same gap, reserves `var(--cap)` at
  the bottom to align with tile captions.
- "More works" grid: 3 columns, same row height as the landing grid.
- Caption band (`.tile-name`): fixed height `var(--cap)`, shared baseline
  across tiles/nav/send button.
- Writeup layout gaps: `--gap-sm: clamp(20px, 2.4vw, 36px)`,
  `--gap-lg: clamp(54px, 12vw, 240px)` (used for full-bleed breakouts).
- Single breakpoint: **680px** (mobile = `compact()`), single-column stack,
  tile heights 68vw (photo) / 52vw (placeholder) / 88vw (nav).
- One narrow exception: a scoped **681–1024px** rule sizes the contact name
  against the cell width (`cqi`, via `container-type` on `.tile--contact`)
  instead of the viewport, so the name + info list don't overflow the narrow
  grid cell on iPad-portrait widths. Desktop (≥1025px) is unaffected.

### Motion details
- **Static** (`layStatic()`): cells of about 22px (`PX`), flat `--bg`, on one
  small canvas per layer with `image-rendering: pixelated`.
- **The wash**: `STAGGER=220ms` to cover and again to clear, in `BUCKETS=18`
  random waves.
- **The ripple**: `SPREAD=440ms` from the click to the far corner whatever the
  distance, `HOLD=80ms` ring width, `JITTER=±25ms`, linear/no easing.
- Both are clocked by `play()`: once per screen refresh, held up by a slow frame
  rather than skipping ahead, and straight to the end in a background tab. Click
  through to somewhere else meanwhile and the rest runs 3× as fast (`HURRY`).
- Ordinary transitions: hover/focus/carousel-height etc. use `ease`,
  0.15–0.5s.
- Keyframes: marquee scroll (one name every 18.6s, linear), send-button dots
  (`1.05s infinite ease-in-out`, staggered), lightbox in/out (`0.18s` /
  `0.15s ease`).
- `html.reduce-motion` turns transitions off and collapses keyframes to `0.001ms`/1 iteration.
  `compact()` (≤680px) also disables the page-change fizzle and hero float-wrap.

### Imagery rules
- Tile images (`.tile-img`): `object-fit: cover`, fills tile.
- Hero (`.wrap-hero-img`): `object-fit: cover`, floats left on desktop (the
  size of the top-left grid cell), full-width stacked on mobile. **The only
  sanctioned crop.**
- Carousel: natural aspect ratio (`width: 100%; height: auto`), JS sets
  per-slide track height, `transition: height 0.3s ease`.
- `.hero-pair` / `.hero-trio`: cropped to 3:2, `object-fit: cover`.
- `.img-grid`: cropped to 1:1 (square), `object-fit: cover`.
- Lightbox: whole picture, max `90vw`/`1200px`/90% of the screen's height, dark overlay
  `rgba(0,0,0,0.9)`.
- Image placeholders: `aspect-ratio: 3/2`, diagonal-stripe pattern, dashed red
  border.

### Composition reference (writeup shell)
- `.writeup`: covers the screen (`position: fixed; inset: 0`), `z-index: 6`,
  its own scroller, `background: var(--bg)`. The page behind stays where it was.
- `.writeup-bar`: sticky top, `z-index: 2`, height `var(--marquee-h)`, red
  bottom border, scrolling marquee of Raphael's name, click → home.
- `.writeup-title`: `lores-9-plus-narrow`, red, uppercase, large.
- `.project-desc`: bold lead paragraph, body font.
- `.project-body`: justified, body font, red text, `h2`/`h3` uppercase bold,
  links in `--accent` purple.
- Hero floats left (desktop; stacks on mobile). Flow pages wrap copy around it;
  article pages (`.project-body:has(> h2)`) run the lead paragraph as a column
  beside it and clear the next block below.

### Z-index layers (ascending)
`-1` (the texture) → `auto` (grid/body) → `2` (writeup-bar, tile dates) → `3`
(UC badges) → `4` (static on a tile) → `5` (the pinned description panel) → `6`
(writeup) → `7` (a writeup rippling in over another) → `8` (full-screen static)
→ `200` (lightbox).

`.stage` and `.more-grid` each keep their own stack (`isolation: isolate`), the
stage's above the other's: that's what keeps every part of the lower tiles under
an open writeup.

### Other conventions
- `box-sizing: border-box`, `margin: 0; padding: 0` reset globally.
- `min-width: 0; min-height: 0` on flex/grid children to prevent overflow.
- Cursors: `pointer` (interactive), `default` (placeholders), `zoom-in`
  (images), `zoom-out` (lightbox).
- `overflow-x: hidden` on the page; `.stage`/`.tile` clip with
  `overflow: hidden`.
