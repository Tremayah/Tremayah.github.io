import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const projects = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/projects' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    year: z.number(),
    category: z.string(),
    tags: z.array(z.string()).optional().default([]),
    // University work vs personal project — drives the caption-band tag chip
    // on the landing/more-works tiles. Omit for university work.
    scope: z.enum(['university', 'personal']).optional().default('university'),
    // How far the project got: a concept (design/render only), a working
    // prototype, or a resolved product. Drives a SECOND caption-band chip,
    // shown to the left of the scope one. Optional — omit it (e.g. the Essays
    // text tile) and no stage chip is rendered. 'app' is for software that's in
    // use rather than a stage of an object (Panopsis), and 'skill' for a Claude
    // skill (Render Pipeline).
    stage: z.enum(['concept', 'prototype', 'product', 'app', 'skill']).optional(),
    // How the project was run, when that's worth saying (a design sprint).
    // Drives a THIRD caption-band chip, left of the stage one. Optional — most
    // projects omit it and get no such chip.
    format: z.enum(['design sprint']).optional(),
    order: z.number().optional().default(99),
    // The month the project was finished ("YYYY-MM"), shown in the corner of
    // its landing / more-works thumbnail as MM.YYYY. Optional — omit it and no
    // date is shown.
    date: z.string().regex(/^\d{4}-\d{2}$/).optional(),
    // Landing-page tile image. Projects without a cover are hidden from the
    // landing grid and the nav (e.g. placeholder stubs).
    cover: z.string().optional(),
    // A different picture for the tile alone, for when the cover is made for the
    // write-up (Render Pipeline's is the first moment of a moving one). Optional:
    // the tile shows the cover without it. Link previews use it too.
    tile: z.string().optional(),
  }),
});

// Essays — one file per essay, shown as tiles on the Essays page and opened
// on their own page at /p/essays/<slug>/. `written` is the month the essay was
// written ("YYYY-MM"); tiles sort newest first by it. Word count is computed
// from the body at build time (see src/essays.ts).
const essays = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/essays' }),
  schema: z.object({
    title: z.string(),
    written: z.string().regex(/^\d{4}-\d{2}$/),
    // Tie-breaker for essays written in the same month: lower comes first.
    order: z.number().optional().default(0),
  }),
});

export const collections = { projects, essays };
