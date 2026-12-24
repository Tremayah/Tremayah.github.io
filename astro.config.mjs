// @ts-check
import { defineConfig } from 'astro/config';
import headingIds from './scripts/headings.mjs';
import pictures from './scripts/pictures.mjs';

// https://astro.build/config
export default defineConfig({
  site: 'https://tremayah.com',
  output: 'static',
  integrations: [pictures()], // lighter copies of every picture, made at the end of a build
  markdown: { rehypePlugins: [headingIds] },
  // The stylesheet and scripts go inside each page rather than beside it: they're
  // small, and every page needs all of both before it can show anything.
  build: { inlineStylesheets: 'always' },
  vite: { build: { assetsInlineLimit: 64 * 1024 } },
});
