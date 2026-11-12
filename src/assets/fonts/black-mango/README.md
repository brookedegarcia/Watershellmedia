# Black Mango font files go here

Black Mango is the brand's heading font. It is a licensed font, so it is not
downloaded from the internet: add the owner's licensed web font files to this
folder.

- **Format:** WOFF2 (preferred). WOFF, OTF and TTF also work. Your licence
  must allow use on a website (a "webfont" licence).
- **Names:** `BlackMango-<Style>.woff2`, for example `BlackMango-Regular.woff2`
  (required), plus any of `BlackMango-Medium.woff2`, `BlackMango-Bold.woff2`,
  `BlackMango-Italic.woff2`. The weight is read from the word after
  "BlackMango" (Thin, ExtraLight, Light, Regular, Medium, SemiBold, Bold,
  ExtraBold, Black; add "Italic" for italics).

Nothing else needs to change: on the next build the site declares each file,
preloads the Regular WOFF2, and serves the files with long-term caching. Until
then, headings fall back to Georgia and `npm run build` prints a warning.
See `src/lib/black-mango.ts`.
