/* ============================================================================
   Lighter copies of the site's pictures, made as part of every build (it's
   switched on in astro.config.mjs).

   In the finished pages, each <img> of something in public/images gets
     • its size written in, so the page holds its place open and nothing jumps
       about when it arrives;
     • a choice of copies at different widths, as WebP, for the browser to pick
       from: a phone fetches one to suit a phone, and nobody fetches a heavy
       JPEG. Its src stays the original, which is what the lightbox and link
       previews show.

   So there's nothing to do when adding a picture: write <img src="/images/…">
   as ever. `npm run dev` shows the originals as they are.

   The copies land in /_img/<width>/… of the built site. They're also kept in
   node_modules/.astro/pictures, so only new or changed pictures are redone.
   ========================================================================== */
import { createHash } from 'node:crypto';
import { mkdir, readFile, readdir, rename, writeFile } from 'node:fs/promises';
import { availableParallelism } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

// The widths to make, below a picture's own (which it always comes in). The
// covers get finer steps: they're what the home page is waiting for.
const WIDTHS = [1600, 1280, 960, 640];
const COVER_WIDTHS = [1600, 1440, 1280, 1120, 960, 800, 640, 480];
const WEBP = { quality: 82, effort: 5, smartSubsample: true };
const WORTH = 0.9; // a copy is only kept if it's this much lighter than the next width up

const KEPT = fileURLToPath(new URL('../node_modules/.astro/pictures/', import.meta.url));
const IMG = /<img\b(?:[^>"']|"[^"]*"|'[^']*')*>/g;

// A tile's photo, or the same photo again at the top of its write-up.
const isCover = (tag) => /\bclass="(?:tile-img|wrap-hero-img)"/.test(tag);

/* How wide a picture is going to be shown: the browser picks a copy by this
   before it has laid the page out. A cover fills a cell of the grid and is
   cropped to it, so what counts is the cell's width, or the width that comes
   with its height if that's more (the numbers are the grid's own, in
   global.css). Anything else may be as wide as the screen, until site.ts says
   better: it works out each one's real share as its write-up opens. */
function shownAt(tag, ratio) {
  if (!isCover(tag)) return '100vw';
  const phone = `calc((100vw - 1.5rem) * ${+Math.max(1, ratio / 1.5).toFixed(3)})`;
  return `(max-width: 680px) ${phone}, max(32vw, (max(50vh, 23rem) - 4rem) * ${+ratio.toFixed(3)})`;
}

/* Runs `work` on every item, as many at a time as the machine has cores. */
async function each(items, work) {
  const queue = [...items].values();
  await Promise.all(Array.from({ length: availableParallelism() }, async () => {
    for (const item of queue) await work(item);
  }));
}

export default function pictures() {
  return {
    name: 'pictures',
    hooks: {
      'astro:build:done': async ({ dir, logger }) => {
        const sharp = await import('sharp').then((m) => m.default, () => null);
        if (!sharp) { logger.warn('no sharp to resize with: the pictures go out as they are'); return; }
        const dist = fileURLToPath(dir);
        const fileOf = (url) => join(dist, decodeURIComponent(url.replaceAll('&amp;', '&')));
        const saved = { from: 0, to: 0, copies: 0, made: 0 };

        /* One copy, from last time if the picture hasn't changed since. */
        async function copy(original, name, width) {
          const file = join(KEPT, `${name}-${width}.webp`);
          try { return await readFile(file); } catch { /* not made yet */ }
          // (Turned the right way up, for a phone photo that only says it's on its
          // side; and in its own colours, if they go beyond the usual range.)
          const data = await sharp(original).autoOrient().resize({ width }).keepIccProfile().webp(WEBP).toBuffer();
          await mkdir(KEPT, { recursive: true });
          await writeFile(`${file}.part`, data); // (so that a build stopped half way can't leave half a picture to be trusted next time)
          await rename(`${file}.part`, file);
          saved.made++;
          return data;
        }

        /* All the copies of one picture worth having. */
        async function copiesOf(src, widths) {
          const original = await readFile(fileOf(src));
          const url = src.replaceAll(' ', '%20'); // (a srcset is split at its spaces)
          const { autoOrient: { width, height }, format, pages = 1 } = await sharp(original).metadata();
          const set = [];
          if (pages === 1) { // (an animation is left alone)
            const name = createHash('sha1').update(JSON.stringify(WEBP)).update(original).digest('hex');
            let bytes = original.length;
            for (const w of [width, ...widths.filter((w) => w < width)]) { // widest first
              const own = w === width;
              // Full size, a WebP goes out as it is: squeezing it twice would only cost it detail.
              const data = own && format === 'webp' ? null : await copy(original, name, w);
              if (!data || data.length > bytes * WORTH) {
                if (own) set.push(`${url} ${w}w`);
                continue;
              }
              bytes = data.length;
              const lighter = url.replace(/^\/images/, `/_img/${w}`).replace(/(?<!\.webp)$/i, '.webp'); // lamp.jpg.webp, hinge.webp
              await mkdir(dirname(fileOf(lighter)), { recursive: true });
              await writeFile(fileOf(lighter), data);
              set.push(`${lighter} ${w}w`);
              saved.copies++;
              if (own) saved.to += data.length - original.length;
            }
          }
          saved.from += original.length;
          saved.to += original.length;
          return { width, height, srcset: set.length > 1 || (set[0] && !set[0].startsWith(url)) ? set.reverse().join(', ') : '' };
        }

        // The site itself is every page with the stage on it. (The unlisted
        // pages that stand alone, like /christmas, look after their own.)
        const pages = new Map();
        for (const file of await readdir(dist, { recursive: true })) {
          if (!file.endsWith('.html')) continue;
          const html = await readFile(join(dist, file), 'utf8');
          if (html.includes('class="stage"')) pages.set(join(dist, file), html);
        }
        const srcOf = (tag) => /\ssrc="(\/images\/[^"]+\.(?:jpe?g|png|webp))"/i.exec(tag)?.[1];
        const found = new Map();
        for (const html of pages.values()) {
          for (const [tag] of html.matchAll(IMG)) {
            const src = srcOf(tag);
            if (src && (isCover(tag) || !found.has(src))) found.set(src, isCover(tag) ? COVER_WIDTHS : WIDTHS);
          }
        }
        await each([...found], async ([src, widths]) => {
          const pic = await copiesOf(src, widths).catch((e) => { logger.warn(`${src} goes out as it is: ${e.message}`); });
          found.set(src, pic);
        });

        for (const [file, html] of pages) {
          await writeFile(file, html.replace(IMG, (tag) => {
            const pic = found.get(srcOf(tag));
            if (!pic || /\s(?:srcset|width|height)=/.test(tag)) return tag;
            const choice = pic.srcset && ` srcset="${pic.srcset}" sizes="${shownAt(tag, pic.width / pic.height)}"`;
            return tag.replace(/\ssrc=/, `${choice} width="${pic.width}" height="${pic.height}" src=`);
          }));
        }
        const mb = (bytes) => `${(bytes / 1e6).toFixed(1)}MB`;
        logger.info(`${found.size} pictures, ${mb(saved.from)} → ${mb(saved.to)} at full size, in ${saved.copies} copies (${saved.made} new)`);
      },
    },
  };
}
