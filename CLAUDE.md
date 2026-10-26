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
| Hero video | Self-hosted, muted, looping, `playsinline`, poster image, MP4 + WebM, target under ~5–8 MB (Cloudflare Pages caps files at 25 MB) | Planned |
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
| `--gradient-copper-metallic` | layered gradient | Metallic copper surfaces (decorative only; use via `.copper-surface`) |
| `--gradient-copper-metallic-line` | gradient | Metallic copper for 1–3px rules and edges (decorative only) |

Supporting colors (added in Step 2, all contrast-checked): `--color-navy-raised` #1A2A3D, `--color-navy-line` #2C3E55, `--color-paper` #FFFBEF, `--color-cream-line` #E6D8B3, `--color-cream-muted` #C8C0AA (secondary text on navy, 9.38:1), `--color-slate` #3C4A5C (secondary text on cream, 8.14:1), `--color-copper-light` #D4B089 (hover/focus on navy, 8.40:1), `--color-copper-deep` #7E5A38 (**copper-colored text on cream**, 5.56:1).

Contrast (WCAG 2.2):

- Navy on cream / cream on navy: about **15:1**. Passes for all text.
- Copper on navy: about **6.2:1**. Passes for all text.
- Copper on cream: about **2.5:1**. **Fails, even for large text.** Never use copper for text, form borders or meaningful icons on cream. On cream it is decorative only.
- **Metallic copper is decorative only.** Never use it for text or behind text. Its near-black reflections and bright highlights cannot meet contrast across the whole surface. Text and buttons use the solid copper tokens.

### Metallic copper

Modelled on polished, folded copper: burnt-orange highlights, deep reddish-brown and near-black reflections, irregularly spaced folds. Restrained use only.

- Raw metal colors: `--metal-black`, `--metal-umber`, `--metal-oxblood`, `--metal-copper`, `--metal-burnt`, `--metal-glow`, `--metal-spec`. They are for building metallic effects, not for text or UI colors.
- `--gradient-copper-metallic`: three layers (light pool, cross-fold shading, folds). Apply it with the `.copper-surface` class, which adds a fine soft-light grain (`--texture-copper-grain`) and a subtle bevel. Use it on decorative areas at least about 3rem wide; on smaller elements the folds compress into stripes.
- `--gradient-copper-metallic-line`: a single layer for 1–3px rules and edges (`.copper-rule`, featured card edge, current nav item, footer edge). Its darkest tone stays reddish-brown, so thin lines stay visible on navy.
- No animated shine. The metal is static.

### Typography

- **Titles:** a condensed serif similar to Perandory. **Unresolved:** the webfont licence for Perandory is not confirmed. Do not add Perandory font files until the owner supplies licensed webfont files. Until then, `--font-display` falls back to system serifs. If no licence is obtained, choose an openly licensed condensed serif alternative with the owner.
- **Body and subheadings:** Didact Gothic (SIL Open Font License), self-hosted through `@fontsource/didact-gothic` (Latin and Latin Extended subsets, `font-display: swap`). Do not hotlink Google Fonts. Didact Gothic has only one weight (400), so use size, spacing and color for hierarchy, not bold.

### Tone

Polished, cinematic, creative, confident, professional. The final voice comes from the owner's copy.

**Clarity first:** visual creativity must never make it harder to understand what Watershell Media does or how to become a client. Use one primary call to action per view. Keep metallic copper mostly to thin rules and edges, with occasional small decorative surfaces; avoid heavy gradients, and use motion only where it adds meaning.

## Design system (Step 2)

**Surface tones.** Set `data-tone="navy" | "navy-raised" | "cream" | "paper"` on a wrapper (the `Section` component does this). Each tone sets context variables (`--surface`, `--surface-raised`, `--text`, `--text-muted`, `--accent`, `--accent-hover`, `--line`, `--focus-ring`, `--button-*`) that every component reads. Components should use these context variables, not raw brand colors, so they pass contrast on any surface.

**Tokens** (`src/styles/tokens.css`): colors, font stacks, fluid type scale (`--text-xs` to `--text-4xl`), leading and tracking, spacing (`--space-3xs` to `--space-3xl`, `--section-space`), layout widths (`--width-prose`, `--width-narrow`, `--width-content`, `--width-wide`, `--gutter`), radii, shadows, motion durations and easing (set to 0 under reduced motion), and focus ring.

**Global classes** (`src/styles/global.css`): `.title-1`–`.title-3`, `.subheading`, `.eyebrow`, `.lead`, `.muted`, `.text-small`, `.container`, `.grid` (set `--grid-min` and `--grid-gap` to adjust), `.stack`, `.cluster`, `.copper-rule`, `.visually-hidden`.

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
| `Placeholder` | Visibly marks content waiting on the owner. Every one must be replaced before launch (`grep -rn "Placeholder" src/`) |

**Layouts:** `BaseLayout` (document shell and global CSS) and `PageLayout` (skip link, header, `<main id="main">`, footer). Navigation items live in `src/data/navigation.ts`.

## Homepage (Step 3)

`src/pages/index.astro`, sections in order:

1. **Hero** (`Hero` component). Headline and supporting copy are **approved by the owner**; keep them word for word. The `media` slot is reserved for the background video (muted, looping, `playsinline`, poster image, visible pause control, still image under reduced motion). A scrim layer keeps text contrast over video.
2. **Services overview** (`#services`): strategy (plan), content creation (create), management (manage).
3. **Portfolio preview** (`#portfolio`): placeholders only until real work is supplied. Never add invented clients, results, testimonials or case studies.
4. **Why Watershell Media** (`#why`): products, services, spaces, experiences, people.
5. **About Brooke** (`#about`): placeholder until the owner supplies the approved founder story. It must stay in Brooke's first-person voice.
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

1. Perandory webfont licence, or choice of an alternative condensed serif.
2. Final copy for all pages, the four service packages (names, deliverables, prices, add-on terms), About page and portfolio. All to come from the owner.
3. Logo files (SVG preferred), favicon, social sharing image.
4. Hero video file, and the portfolio video hosting provider.
5. Google Workspace plan tier, which decides the available appointment-schedule features.
6. Questionnaire questions and conditional logic.
7. Cloudflare account setup, Pages project, and DNS for watershellmedia.co. Not started; needs owner approval.
8. Privacy policy and any legal pages.
9. Provisional labels to confirm: the footer column headings ("Explore", "Connect"). The CTA label "Book a Discovery Call" is approved.
10. Remove the temporary `/design-system/` preview page before launch.
11. Approved founder story for the About Brooke section, plus a photo of Brooke.
12. Owner review of the homepage draft copy (see Homepage above).
