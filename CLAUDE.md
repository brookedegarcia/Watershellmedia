# CLAUDE.md — Watershell Media website

Guidance for Claude Code (and any developer) working in this repository.

## Project

- **Business:** Watershell Media, a Florida-registered social media management and content creation business run by a solo owner.
- **Domain:** watershellmedia.co (not yet connected).
- **Goal:** a polished, cinematic, custom-coded marketing site that is fast, accessible and cheap to run.

## Ground rules

- **Do not invent business copy.** Do not write final copy, service deliverables, package names, prices, add-on terms, testimonials, client names or biography details. Use clearly marked placeholders (e.g. `[PLACEHOLDER: package 1 price]`) until the owner supplies the content.
- **Do not touch production without explicit approval.** This covers domain DNS, Google Workspace and email settings (including MX records), Cloudflare production settings and public deploys.
- **Never commit secrets.** No API keys, tokens, passwords, credentials or customer data in the repo. Use `.env` (gitignored) locally and Cloudflare Pages environment variables in production. Document variable *names* in `.env.example`.
- Work on the assigned feature branch, and keep commits small and descriptive.
- Before pushing, run `npm test` (runs `astro check` and `astro build`). It must pass.

## Architecture decisions

| Area | Decision | Status |
| --- | --- | --- |
| Framework | Astro, `output: 'static'` | Done |
| Styling | Plain CSS with custom properties; Astro scoped `<style>` per component; tokens in `src/styles/tokens.css`, base styles in `src/styles/global.css` | Done (Step 2) |
| JavaScript | None by default. Add it only where needed (e.g. the questionnaire), as a small island or inline script | — |
| Hosting | Cloudflare Pages (free plan), builds from GitHub. Build: `npm run build`, output: `dist` | Planned; not connected |
| Headers | `public/_headers` (security headers; long cache for `/_astro/*`). CSP to be added once embeds are known | Done (basic) |
| Hero video | Self-hosted, muted, looping, `playsinline`, still image first, MP4 (+ optional WebM), optional phone crop, target under ~5 MB per file (Cloudflare Pages caps files at 25 MB). Built into `Hero` (`media` prop) | Player built; footage pending |
| Portfolio video | YouTube/Vimeo with a click-to-load facade, or Bunny Stream | Planned; provider undecided |
| Questionnaire | Custom multi-step form with conditional questions and a progress indicator, then a direct handoff to booking | Planned (Step 4) |
| Form backend | Google Apps Script web app → Google Sheet + email notification | Planned; see Form security below |
| Booking | Google Calendar appointment schedules (owner's Google Workspace), linked or embedded after the questionnaire | Planned |
| SEO | `robots.txt` blocks crawlers before launch; pages can opt into `noindex` via `BaseLayout` | Switch to allow + sitemap at launch |

## Brand guidelines

### Colors

| Token | Hex | Role |
| --- | --- | --- |
| `--color-navy` | `#111D2B` | Primary (deep navy) |
| `--color-cream` | `#FBF3DA` | Warm cream |
| `--color-copper` | `#BD9468` | Copper |
| `--copper-foil` | crinkled foil texture | Copper foil surfaces (decorative only; use via `.copper-surface`) |
| `--copper-foil-line` | crinkled foil texture | Copper foil for 1–3px rules and edges (decorative only) |

Supporting colors (added in Step 2, all contrast-checked): `--color-navy-raised` #1A2A3D, `--color-navy-line` #2C3E55, `--color-paper` #FFFBEF, `--color-cream-line` #E6D8B3, `--color-cream-muted` #C8C0AA (secondary text on navy, 9.38:1), `--color-slate` #3C4A5C (secondary text on cream, 8.14:1), `--color-copper-light` #D4B089 (hover/focus on navy, 8.40:1), `--color-copper-deep` #7E5A38 (**copper-colored text on cream**, 5.56:1).

Contrast (WCAG 2.2):

- Navy on cream / cream on navy: about **15:1**. Passes for all text.
- Copper on navy: about **6.2:1**. Passes for all text.
- Copper on cream: about **2.5:1**. **Fails, even for large text.** Never use copper for text, form borders or meaningful icons on cream. On cream it is decorative only.
- **Metallic copper is decorative only.** Never use it for text or behind text. Its near-black reflections and bright highlights cannot meet contrast across the whole surface. Text and buttons use the solid copper tokens.

### Metallic copper (foil)

Modelled on fine, irregular, crinkled copper foil (the owner's reference): small varied highlights, burnt-orange midtones, deep reddish-brown shadows. Not broad folds, not a flat gradient. Restrained use only.

- The crinkle is real texture: an SVG lighting filter (fractal noise lit by a distant light, mapped to a copper colour ramp) stored as data URIs in `--texture-copper-foil` and `--texture-copper-foil-line`.
- `--copper-foil`: broad light and shadow pools over the fine crinkle. Apply with `.copper-surface`. Use for small decorative areas and frames (the About portrait frame).
- `--copper-foil-line`: for 1–3px rules and edges (`.copper-rule`, services separators, hero bottom edge and scroll cue, featured card edge, current nav item, footer edge). Shadows are lifted so thin lines stay continuous on navy.
- Raw metal colours (`--metal-umber`, `--metal-copper`, `--metal-burnt`, `--metal-spec`) are for building the effect only, not for text or UI.
- Warm materials and light in the **photography** should provide most of the copper on the page; foil is an accent.
- No animated shine. The metal is static.

### Typography

- **Display (headlines and section titles): Noto Serif ExtraCondensed**, uppercase. This is the Noto Serif variable font at its narrowest width (`font-stretch: 62.5%`, Google's "ExtraCondensed" instance), self-hosted via `@fontsource-variable/noto-serif@5.3.0` (width + weight variable file, Latin and Latin Extended; Latin Extended only downloads when needed). Licence: SIL Open Font License 1.1, © The Noto Project Authors. Weight 300 for large headlines, 400 for smaller titles (`--display-weight`, `--display-weight-small`). Uppercase is applied with `text-transform`; keep the source text in normal case for screen readers and search engines. Do not substitute another display face.
- **Body, navigation, buttons, captions and labels: Didact Gothic** (SIL Open Font License), self-hosted through `@fontsource/didact-gothic` (Latin and Latin Extended subsets, `font-display: swap`). Do not hotlink Google Fonts. Didact Gothic has only one weight (400), so use size, spacing and color for hierarchy, not bold.
- `.caption`: the quiet, muted, letter-spaced Didact Gothic label used above headings (like "Font:" in the reference).

### Tone

Dark, cinematic, editorial, refined: a boutique creative studio, not a social media agency template. The final voice comes from the owner's copy.

**Clarity first:** visual creativity must never make it harder to understand what Watershell Media does or how to become a client. Use one primary call to action per view. Use generous negative space, strong typography and photography rather than cards, borders and ornaments. Keep copper foil to thin rules, small accents and the portrait frame, and use motion only where it adds meaning.

## Design system (Step 2)

**Atmosphere.** `Section` takes `atmosphere="top-left" | "top-right" | "bottom" | "center"` for dark sections: navy deepening toward near-black at the left and right edges, a faint warm light pool, and fine film grain (`--texture-grain`). Overlays only; no new colours.

**Surface tones.** Set `data-tone="navy" | "navy-raised" | "cream" | "paper"` on a wrapper (the `Section` component does this). Each tone sets context variables (`--surface`, `--surface-raised`, `--text`, `--text-muted`, `--accent`, `--accent-hover`, `--line`, `--focus-ring`, `--button-*`) that every component reads. Components should use these context variables, not raw brand colors, so they pass contrast on any surface.

**Tokens** (`src/styles/tokens.css`): colors, font stacks, fluid type scale (`--text-xs` to `--text-4xl`), leading and tracking, spacing (`--space-3xs` to `--space-3xl`, `--section-space`), layout widths (`--width-prose`, `--width-narrow`, `--width-content`, `--width-wide`, `--gutter`), radii, shadows, motion durations and easing (set to 0 under reduced motion), and focus ring.

**Global classes** (`src/styles/global.css`): `.title-1`–`.title-3`, `.display`, `.caption`, `.subheading`, `.eyebrow`, `.lead`, `.muted`, `.text-small`, `.container`, `.grid` (set `--grid-min` and `--grid-gap` to adjust), `.stack`, `.cluster`, `.copper-rule`, `.visually-hidden`.

**Components** (`src/components/`):

| Component | Purpose |
| --- | --- |
| `Section` | Full-width section with tone, width (`narrow`, `content`, `wide`) and spacing |
| `SectionHeading` | Eyebrow, title, optional copper rule and intro slot. `level` sets the semantic heading and `size` sets the visual size |
| `Button` | `primary`, `secondary` or `text` variant, `md` or `lg` size. Renders `<a>` when given `href`, otherwise `<button>` |
| `Card` | Content card with `media`, default and `footer` slots. `href` makes the whole card clickable; `featured` adds a metallic edge (one card per group at most) |
| `SiteHeader` | Sticky header and main navigation. Mobile menu toggle below 60rem; without JS the menu stays visible |
| `SiteFooter` | Footer with navigation and placeholder contact details |
| `Wordmark` | **Placeholder** typeset logo until logo files arrive |
| `Hero` | Full-bleed cinematic hero: media (still first, deferred muted video, phone crop), scrim, bottom-left content, scroll cue, pause/play control. Placeholders mark the subject zone until media exists |
| `Placeholder` | Visibly marks content waiting on the owner. Every one must be replaced before launch (`grep -rn "Placeholder" src/`) |

**Layouts:** `BaseLayout` (document shell and global CSS) and `PageLayout` (skip link, header, `<main id="main">`, footer). Navigation items live in `src/data/navigation.ts`.

## Homepage: "Still Water" (approved art direction)

Built from the owner's reference image: deep navy and near-black, generous negative space, one composed photographic or video subject (preferably overhead or high-angle) surrounded by dark space, large cream uppercase headlines anchored bottom-left, quiet Didact Gothic captions, and warm materials in the photography carrying most of the copper. Every section is dark; cream is used for type.

`src/pages/index.astro`, sections in order:

1. **Hero** (`Hero` component, `scrollTarget="#services"`). Headline and supporting copy are **approved by the owner**; keep them word for word. Subject zone: upper-right two-thirds on desktop, upper half on phones; text bottom-left (stacked below the subject on phones). Placeholders mark the subject until the hero video and still image exist; pass them via the `media` prop.
2. **Services overview** (`#services`): three spacious text columns (plan, create, manage) separated by foil hairlines.
3. **Portfolio preview** (`#portfolio`): one wide 16:9 featured piece and three vertical 9:16 pieces (offset right on desktop, a swipeable row on phones). Placeholders only until real work is supplied. Never add invented clients, results, testimonials or case studies, or stock imagery that could be mistaken for the owner's work.
4. **Why Watershell Media** (`#why`): PRODUCTS, SERVICES, SPACES, EXPERIENCES, PEOPLE as large display words, each with one short line.
5. **About Brooke** (`#about`): 4:5 portrait in a thin copper-foil frame, plus the founder story. Placeholders until the owner supplies the approved story (first-person voice) and portrait.
6. **Final CTA** (`#book-a-call`).

**Draft copy awaiting owner approval** (marked `DRAFT` in the source): the services overview heading, intro and three descriptions; the Why Watershell Media heading, intro and five showcase lines; the final CTA heading and intro; the hero's secondary button label "Explore services".

**Discovery-call destination:** every "Book a Discovery Call" button uses `primaryCta`, whose href is `DISCOVERY_CALL_HREF` in `src/data/navigation.ts`. It is currently the **placeholder** `/#book-a-call`. Change that one constant when the questionnaire and booking flow exist.

**Unfinished pages:** until the Services, About, Portfolio and Contact pages exist, navigation links point to the matching homepage sections (`/#services`, `/#about`, `/#portfolio`, and the CTA destination for Contact). Never link to a route that does not exist. When a page is built, update its href in `navigation.ts`.

**Preview:** `/design-system/` is a **temporary** review page (`noindex`). Delete it, and `src/lib/contrast.ts` if nothing else uses it, before launch.

## Accessibility requirements (WCAG 2.2 AA)

- Semantic HTML: one `<h1>` per page, logical heading order, landmarks (`header`, `nav`, `main`, `footer`), and a skip link.
- Everything usable by keyboard, with visible focus styles (never just `outline: none`).
- Color contrast as above. Don't rely on color alone to convey meaning.
- **Background video:** muted, no meaningful content, a visible **pause/play control** (required for motion longer than 5 seconds), and a poster image instead of video under `prefers-reduced-motion: reduce`.
- Respect `prefers-reduced-motion` for all animation.
- Images need meaningful `alt`, or `alt=""` if decorative.
- Forms: visible `<label>` for every field, errors linked with `aria-describedby`, a progress indicator announced to screen readers, focus moved to the new step on change, and no time limits.
- Layout works at 320px wide without horizontal scrolling, and text can be zoomed to 200%.

## Performance targets

- Lighthouse 90+ in every category on mobile.
- No JavaScript on pages that don't need it.
- Use Astro `<Image>` for responsive images in modern formats, and lazy-load images below the fold.
- Preload only the critical display font. Keep the hero video small and compressed.

## Form security (for Step 4)

- Validate on the client for usability **and** on the server (Apps Script) for real: required fields, types, lengths, allowed values.
- Spam protection: a honeypot field plus Cloudflare Turnstile (free). Verify the Turnstile token on the server with the secret key, which is stored as a script property, **never** in this repo.
- Treat all submitted data as untrusted. Escape it before putting it in emails or sheets, and guard against spreadsheet formula injection (prefix values starting with `=`, `+`, `-` or `@`).
- Collect only the data the inquiry needs. Add a privacy notice explaining how submissions are used.
- Keep the Apps Script deployment ID/URL in an environment variable, not hardcoded.

## Development conventions

- **Files:** pages in `src/pages/` (kebab-case filenames become routes), reusable UI in `src/components/` (PascalCase `.astro`), layouts in `src/layouts/`, global CSS in `src/styles/`, static assets in `public/`, optimizable images in `src/assets/`.
- **CSS:** use tokens from `tokens.css`, not hard-coded hex values. Write mobile-first with `min-width` media queries. Keep styles scoped to components where possible and use logical properties (`margin-inline`, etc.).
- **TypeScript:** strict mode. Type component props with an `interface Props`.
- **Dependencies:** keep them minimal and pin exact versions. Astro is pinned at 7.4.1 because newer releases need Node ≥ 22.23.4. Upgrade together with `.nvmrc` when possible.
- **Commits:** imperative mood, focused on one change.

## Commands

```sh
npm install      # install dependencies
npm run dev      # dev server at http://localhost:4321
npm run check    # astro check (types and templates)
npm run build    # production build into dist/
npm run preview  # serve dist/ locally
npm test         # check + build; run before every push
```

## Open items / unresolved

1. Final copy for all pages, the four service packages (names, deliverables, prices, add-on terms), About page and portfolio. All to come from the owner.
2. Logo files (SVG preferred), favicon, social sharing image.
3. Hero video and still image: one overhead or high-angle subject with dark surroundings, 10–20 s loop, 16:9 for desktop plus a 9:16 phone crop, under ~5 MB per file. Also the portfolio video hosting provider.
4. Google Workspace plan tier, which decides the available appointment-schedule features.
5. Questionnaire questions and conditional logic.
6. Cloudflare account setup, Pages project, and DNS for watershellmedia.co. Not started; needs owner approval.
7. Privacy policy and any legal pages.
8. Provisional labels to confirm: the footer column headings ("Explore", "Connect"). The CTA label "Book a Discovery Call" is approved.
9. Remove the temporary `/design-system/` preview page before launch.
10. Approved founder story for the About Brooke section, plus a photo of Brooke.
11. Owner review of the homepage draft copy (see Homepage above).
