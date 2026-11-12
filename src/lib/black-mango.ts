/**
 * Black Mango: the brand's display font (headings). It is a licensed font
 * supplied by the owner and self-hosted, so it cannot come from npm or a CDN.
 *
 * Put the font files in src/assets/fonts/black-mango/ (WOFF2 preferred; WOFF,
 * OTF and TTF also work), named like BlackMango-Regular.woff2,
 * BlackMango-Medium.woff2, BlackMango-Bold.woff2, BlackMango-Italic.woff2.
 * The weight and style are read from the name after "BlackMango".
 *
 * The build finds the files that exist, publishes them under /_astro/ with
 * content-hashed names (cached long-term by public/_headers), and this module
 * returns @font-face rules for them plus the file to preload. With no files,
 * nothing is requested (no 404s), headings use the serif fallbacks in
 * --font-display, and the build prints a warning once.
 */
const files = import.meta.glob<string>('../assets/fonts/black-mango/*.{woff2,woff,otf,ttf}', {
  eager: true,
  query: '?url',
  import: 'default',
});

const WEIGHTS: [RegExp, number][] = [
  [/(extra|ultra)light/, 200],
  [/(extra|ultra)bold/, 800],
  [/(semi|demi)bold/, 600],
  [/thin|hairline/, 100],
  [/light/, 300],
  [/medium/, 500],
  [/bold/, 700],
  [/black|heavy/, 900],
];
const FORMATS: Record<string, string> = { woff2: 'woff2', woff: 'woff', otf: 'opentype', ttf: 'truetype' };
const PREFERENCE = ['woff2', 'woff', 'otf', 'ttf'];

export interface BlackMangoFace {
  url: string;
  weight: number;
  style: 'normal' | 'italic';
  format: string;
}

const describe = (path: string, url: string): BlackMangoFace | null => {
  const match = /([^/]+)\.(woff2|woff|otf|ttf)$/i.exec(path);
  if (!match) return null;
  // Drop the family name first, so "Black" in "Black Mango" is not read as a weight.
  const rest = match[1].toLowerCase().replace(/^black[\s_-]*mango/, '');
  const style = rest.includes('italic') ? 'italic' : 'normal';
  const weight = WEIGHTS.find(([pattern]) => pattern.test(rest))?.[1] ?? 400;
  return { url, weight, style, format: match[2].toLowerCase() };
};

let warned = false;

export function blackMangoFaces(): BlackMangoFace[] {
  const best = new Map<string, BlackMangoFace>();
  for (const [path, url] of Object.entries(files)) {
    const face = describe(path, url);
    if (!face) continue;
    const key = `${face.weight}-${face.style}`;
    const current = best.get(key);
    if (!current || PREFERENCE.indexOf(face.format) < PREFERENCE.indexOf(current.format)) best.set(key, face);
  }
  const faces = [...best.values()].sort((a, b) => a.weight - b.weight);
  if (!faces.length && !warned) {
    warned = true;
    console.warn(
      '[fonts] Black Mango not found in src/assets/fonts/black-mango/: headings use the serif fallback (Georgia) until the licensed font files are added.',
    );
  }
  return faces;
}

/** @font-face rules for the files present (empty string when none). */
export function blackMangoCss(faces: BlackMangoFace[]): string {
  return faces
    .map(
      (f) =>
        `@font-face{font-family:'Black Mango';src:url('${f.url}') format('${FORMATS[f.format]}');font-weight:${f.weight};font-style:${f.style};font-display:swap}`,
    )
    .join('');
}

/** The one file worth preloading: regular (400) upright, WOFF2 only. */
export function blackMangoPreload(faces: BlackMangoFace[]): string | undefined {
  return faces.find((f) => f.weight === 400 && f.style === 'normal' && f.format === 'woff2')?.url;
}
