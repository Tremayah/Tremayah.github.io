/* The typefaces, from an Adobe Fonts kit (loaded by components/Typefaces.astro).
   Add or drop a face at fonts.adobe.com, then use its CSS family name in
   global.css. */
export const KIT = 'https://use.typekit.net/var1bvf.css';

/* What the first screen is set in: the name, the UI chrome, the copy. Their
   files are fetched ahead of the kit's stylesheet, and the load-in waits for
   them (site.ts), so tiles assemble with their words already in the right type. */
export const FACES = [
  { family: 'lores-9-plus-narrow', weight: 700 },
  { family: 'cofo-sans-pixel', weight: 400 },
  { family: 'argent-pixel-cf', weight: 400 },
];
