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
| Styling | Plain CSS with custom properties; Astro scoped `<style>` per component; global tokens in `src/styles/tokens.css` | Tokens added; design system is Step 2 |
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
| `--gradient-copper-metallic` | gradient | Metallic copper accent (decorative only) |

Contrast (WCAG 2.2):

- Navy on cream / cream on navy: about **15:1**. Passes for all text.
- Copper on navy: about **6.2:1**. Passes for all text.
- Copper on cream: about **2.5:1**. **Fails, even for large text.** Never use copper for text, form borders or meaningful icons on cream. On cream it is decorative only.
- Metallic gradient text must keep at least 4.5:1 (or 3:1 for large text) against its background across the whole gradient. Prefer it for rules, borders and ornaments.

### Typography

- **Titles:** a condensed serif similar to Perandory. **Unresolved:** the webfont licence for Perandory is not confirmed. Do not add Perandory font files until the owner supplies licensed webfont files. Until then, `--font-display` falls back to system serifs. If no licence is obtained, choose an openly licensed condensed serif alternative with the owner.
- **Body and subheadings:** Didact Gothic (SIL Open Font License). Self-host the WOFF2 file (do not hotlink Google Fonts) with `font-display: swap`.

### Tone

Polished, cinematic, professional. The final voice comes from the owner's copy.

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
