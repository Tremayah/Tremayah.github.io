/* The addresses of the first screen's font files, read out of the kit when the
   site is built, so browsers can fetch them alongside it instead of after it.
   If Adobe can't be reached (building offline), pages just lose that head start. */
import { KIT, facesAt } from './type';

async function read(): Promise<string[]> {
  const css = await (await fetch(KIT, { signal: AbortSignal.timeout(5000) })).text();
  return css.match(/@font-face\s*{[^}]*}/g) ?? [];
}
let kit: Promise<string[]> | undefined; // read once, for every page

/* (`path` is the page's address: see facesAt.) */
export async function fontFiles(path: string) {
  const faces = await (kit ??= read().catch(() => []));
  return facesAt(path).flatMap(({ family, weight, style }) => {
    const face = faces.find((f) =>
      f.includes(`"${family}"`) && f.includes(`font-weight:${weight}`) && f.includes(`font-style:${style}`));
    const href = face?.match(/url\("([^"]+)"\)\s*format\("woff2"\)/)?.[1];
    return href ? { href, family, weight, style } : [];
  });
}
