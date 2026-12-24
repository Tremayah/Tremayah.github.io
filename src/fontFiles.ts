/* The addresses of the first screen's font files, read out of the kit when the
   site is built, so browsers can fetch them alongside it instead of after it.
   If Adobe can't be reached (building offline), pages just lose that head start. */
import { KIT, FACES } from './type';

async function read(): Promise<string[]> {
  const css = await (await fetch(KIT, { signal: AbortSignal.timeout(5000) })).text();
  const kit = css.match(/@font-face\s*{[^}]*}/g) ?? [];
  return FACES.flatMap(({ family, weight }) => {
    const face = kit.find((f) =>
      f.includes(`"${family}"`) && f.includes(`font-weight:${weight}`) && f.includes('font-style:normal'));
    return face?.match(/url\("([^"]+)"\)\s*format\("woff2"\)/)?.[1] ?? [];
  });
}
let files: Promise<string[]> | undefined;
export const fontFiles = (): Promise<string[]> => (files ??= read().catch(() => []));
