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
| Styling | Plain CSS with custom properties; Astro scoped `<style>` per component; tokens in `src/styles/tokens.css`, base styles in `src/styles/global.css` | Redesigned Nov 2026 |
| JavaScript | None by default. Add it only where needed (e.g. the questionnaire), as a small island or inline script | — |
| Hosting | Cloudflare Pages (free plan), builds from GitHub. Build: `npm run build`, output: `dist` | Planned; not connected |
| Private preview | GitHub Codespaces (`.devcontainer/devcontainer.json`): Node 22 image, `npm ci`, then build and `astro preview` on port 4321 (private forwarded port; `--allowed-hosts .app.github.dev` so the forwarded address isn't blocked). `PUBLIC_INQUIRY_ENDPOINT` and `PUBLIC_TURNSTILE_SITE_KEY` come from Codespaces secrets. Never set the port to Public. Each new Codespace hostname must be added to the Turnstile widget and `ALLOWED_HOSTNAMES` | Configured |
| Headers | `public/_headers` (security headers; long cache for `/_astro/*`). CSP to be added once embeds are known | Done (basic) |
| Hero video | Self-hosted, muted, looping, `playsinline`, still image first, MP4 (+ optional WebM), optional phone crop, target under ~5 MB per file (Cloudflare Pages caps files at 25 MB). Built into `Hero` (`media` prop) | Player built; footage pending |
| Portfolio video | YouTube/Vimeo with a click-to-load facade, or Bunny Stream | Planned; provider undecided |
| Questionnaire | Custom multi-step form at `/discovery-call/` with conditional questions and a progress indicator, then a direct handoff to booking | Built (Step 4) |
| Form backend | Google Apps Script web app → "Website Inquiries" tab of the owner's *Client Inquiries & Lead Tracker* workbook + email notification (`integrations/google-apps-script/`) | Deployed and tested by the owner. The site reads its `/exec` URL from `PUBLIC_INQUIRY_ENDPOINT` (local `.env`, Cloudflare Pages environment variable; never committed) |
| Booking | Google Calendar appointment schedule (owner's Google Workspace), embedded in an iframe on the questionnaire's confirmation step; URL in `src/data/booking.ts` | Done (embed supplied by the owner) |
| SEO | `robots.txt` blocks crawlers before launch; pages can opt into `noindex` via `BaseLayout` | Switch to allow + sitemap at launch |

## Brand guidelines (redesign, November 2026)

The owner asked for a fresh, professional media-company site and left colours and fonts to us. The previous palettes (navy/cream/copper, then Warm Beige/Classic Blue/Powder/Rose/Gold) and the Black Mango and Quicksand fonts are retired.

### Colours (`src/styles/tokens.css`)

| Token | Hex | Role |
| --- | --- | --- |
| `--color-black` | `#0E0E10` | Dark sections: header, heroes, featured sections, CTA band, footer |
| `--color-charcoal` | `#18181B` | Raised panels on dark (media frames) |
| `--color-paper` | `#F6F4F0` | Main light background |
| `--color-stone` | `#EBE7E0` | Secondary light background |
| `--color-ink` / `--color-ink-muted` | `#121214` / `#55555B` | Text on light (17.03:1 / 6.74:1 on paper) |
| `--color-mist` | `#A8A8B0` | Secondary text on dark (8.17:1) |
| `--color-brass` | `#C9A46A` | The one accent: italic headline words, numbers, small dots and rules on dark (8.27:1 on black). Decorative only on light (2.12:1) |
| `--color-brass-deep` | `#7A5C2E` | Accent text on light (5.63:1 paper, 5.01:1 stone) and the primary button hover on light |

Plus dividers (`--color-line-light`, `--color-line-dark`) and form borders (`--color-field-light` 3.99:1, `--color-field-dark` 3.93:1). Use brass sparingly; no gradients on text, no glows.

**Tones:** `data-tone="light" | "stone" | "dark"` (the `Section` component sets it). Each tone sets `--surface`, `--surface-raised`, `--text`, `--text-muted`, `--accent`, `--accent-hover`, `--highlight`, `--decor`, `--indicator`, `--line`, `--line-strong`, `--field`, `--focus-ring` and `--button-*`. Components use these, never raw colours, so they pass contrast on any surface.

### Typography

- **Display: Instrument Serif** (SIL OFL), regular and italic, via `@fontsource/instrument-serif@5.3.0`. Headings, large numbers, service names. The accent phrase of a headline is `<em class="accent-text">` (italic, brass).
- **Body: Inter** (SIL OFL), variable, via `@fontsource-variable/inter@5.3.0`: text, navigation, buttons, forms, labels. Small uppercase labels (`.caption`) are letter-spaced.
- Self-hosted only; never hotlink Google Fonts.

### Look and interaction

Editorial production-company style: large serif headlines, generous space, hairline rules and numbered index rows instead of boxed cards, dark heroes and a dark closing CTA. Buttons are flat (solid ink on light, white on dark; hover moves to the brass shade). Linked rows draw a brass line on hover and keyboard focus. Hover effects sit inside `@media (hover: hover) and (pointer: fine)`; nothing moves under reduced motion. The hero's ambient light (until footage exists) settles once within 5 s.

**Media placeholders:** `MediaFrame` (dark frame, viewfinder corners, "not yet supplied" label) marks every photo/video slot. Never use stock imagery that could pass as the owner's work. Replace each before launch (`grep -rn "MediaFrame" src/`).

## Pages and tabs

Navigation (`src/data/navigation.ts`): **Home, Social Media, Photography, Videography, Audio, Events**, plus the "Book a Discovery Call" button. Desktop navigation from 75rem (1200px); below that a Menu toggle.

- `/` (`index.astro`), the company: hero (approved "Your business, brought to life."), the company (approved heading "You run the business. We'll bring it to life online."), services index (one row per tab), events feature, how it works, About Brooke (placeholders), CTA (approved "Let's bring your business to life.").
- `/social-media/` (`social-media.astro`, formerly `/services/`; `public/_redirects` sends the old URL here): packages and add-ons from `src/data/packages.ts` (owner's working scope, unchanged: prices, inclusions and rules as before; Full Service gets only a brass edge, no "recommended" label; phones keep the 2 x 2 grid).
- `/photography/`, `/videography/`, `/audio/`, `/events/` (`[service].astro`, content in `src/data/services.ts`): hero, what we offer, media frames, (events: choose photo/video/audio coverage), how it works, good to know, other services, CTA. **No prices** for these: quoted after the discovery call.
- `ServiceHero`, `CtaBand` and package buttons link to the questionnaire with `?service=<id>` (and `?package=<id>` for social packages) via `discoveryCallHref()`.

**Package content (owner's current working scope), in `src/data/packages.ts`:** Content Blueprint $500/month; Content Studio starting at $1,000/month; Content Production starting at $1,800/month; Full Service starting at $2,500/month, with the owner's audience lines and inclusion lists verbatim. Higher tiers build on lower tiers ("Everything in …"). "Not included" rows only mark meaningful differences: publishing/scheduling and community management for Blueprint; on-site filming and community management for Studio; community management for Production. Known add-ons: TikTok and LinkedIn repurposing +$250/month, platform-specific TikTok and LinkedIn content +$400/month, five posts per week on Instagram and Facebook +$400/month. **Unpriced (never invent a price):** additional filming sessions, additional event coverage, blogging ("Quoted on request"), a single additional platform ("Quoted separately"), more than five posts per week ("Custom quote"). Starting prices are marked "Starting at"; final scope is confirmed on the discovery call. Card wording is deliberately concise (owner request): short phrases, "Everything in Content Blueprint/Studio/Production, plus:", and items already covered by that line are not repeated in higher tiers. Operational details (first-hour engagement window, guiding prospects toward booking, escalating complex sales questions) are explained on the discovery call, not listed. Keep frequencies, platforms, quantities and limitations ("per platform", "as needed", "subject to location and scheduling") when editing. Do not add services, prices or deliverables.

**Draft copy awaiting owner approval:** everything in `src/data/services.ts` (service summaries, offerings, process steps, good-to-know lines), the homepage hero line, company paragraphs, facts, services intro, events feature and CTA intro, the footer statement, the Social Media hero, and the questionnaire's "What you need" step. Do not add prices, client names, results or deliverables the owner has not confirmed.

## Discovery-call questionnaire (`/discovery-call/`)

`src/pages/discovery-call.astro`; options and step list in `src/data/inquiry.ts`; server in `integrations/google-apps-script/` (`Code.gs` + setup `README.md`).

- **Flow:** welcome (owner's copy, "Let's get started.") → A contact → **What you need** (DRAFT; checkboxes: social media management, photography, videography, audio recording, event coverage; preselected from `?service=`, or Social from `?package=`) → B business and profiles → C hired someone before (Yes reveals two optional questions) → D goals (at least one; "Other" reveals a text field) + biggest challenge → E type of support (one choice; preselected from `?package=`) → F anything else → review. **C, D and E are shown only when Social Media is chosen** (progress counts only the steps shown) (edit any section, which returns to review) → confirmation ("Your next step: choose a time.", the owner's supporting copy, and the Google Calendar scheduler embedded below it; the panel widens to content width on this step). No budget question (owner decision).
- **Owner copy is verbatim:** welcome headline, body and button; confirmation headline and body; questions and options. Do not reword.
- **Configuration:** `PUBLIC_INQUIRY_ENDPOINT` (build time, public Apps Script `/exec` URL, see `.env.example`) and `PUBLIC_TURNSTILE_SITE_KEY` (build time, public Turnstile site key; when the endpoint is set without it, the review step shows a setup notice and the build warns). When missing, the page shows "Development preview" notices saying answers are not sent, and the build prints a warning. Never claim answers were saved or emailed unless the endpoint is configured and tested. Never invent it.
- **Booking embed:** the owner's appointment-schedule URL lives only in `src/data/booking.ts` (`BOOKING_PAGE_URL`; the iframe uses `BOOKING_EMBED_URL` = that + `?gv=true`). The iframe (title "Book your Watershell Media discovery call") gets its `src` only when the confirmation step opens. A status line says it is loading, then prompts a choice. A "Open the booking page in a new tab" fallback link is always shown, because a cross-origin frame can't report whether Google rendered. Never restyle Google's interface. The confirmation step is reached only after a successful send, or in development preview with the not-sent notice; a failed send stays on review.
- **Behaviour:** one step visible at a time; progress "Step n of 7" with steps remaining; Back/Continue; per-step validation with an error summary and the first invalid field focused; focus moves to each step's heading; answers to hidden conditional questions are not sent; answers are kept in `sessionStorage` during the visit and cleared after a successful send. On send failure, a clear error appears, answers are kept, and the visitor can retry. Honeypot field `website_hp`.
- **Compatibility with the deployed Apps Script** (unchanged): it has no field for services, so the page puts "Services requested: …" at the top of `additionalInfo` (textarea capped at 1800 so the total stays under 2000), and when Social Media is not chosen it sends `hiredBefore: no`, `goals: [other]` with `goalOther` "Not asked: not a social media inquiry" and `supportType: not-sure` (Undecided). A later script version could add a proper Services column.
- **Server contract:** POST `text/plain` JSON including `turnstileToken`; reply `{ ok: true }` or `{ ok: false, error: "invalid" | "rate_limited" | "verification" | "server" }`. Allowed values in `Code.gs` must match `src/data/inquiry.ts`.
- **Turnstile:** the widget (Managed, `appearance: interaction-only`, `action: discovery_call`, `response-field: false`) loads only on the review step and only with both variables set. The Apps Script verifies the token with Siteverify using `TURNSTILE_SECRET_KEY` (Script property only) and accepts only `success: true`, action `discovery_call`, and a Cloudflare-reported hostname in `ALLOWED_HOSTNAMES`; it fails closed. A `verification` error shows the owner-approved message "We couldn't verify this submission. Please try again." The widget resets after every send attempt (tokens are single-use). Rollout order, the point where tokens become required (deploying the new script version), Codespaces hostname updates and rollback are in `integrations/google-apps-script/README.md`.
- **Workbook:** the script writes only to Website Inquiries, finding columns by header text and filling only its own columns (Inquiry ID `WSM-yyyyMMdd-XXXX`, Submission Date, the answers, Inquiry Status `New`); Discovery Call Date and Notes are the owner's. It never writes to Lead Pipeline or Dashboard. Keep `EMAIL_PATTERN` in `Code.gs` and `emailPattern` in the page identical.
- **Response handling:** `fetch` follows Apps Script's 302 from `/exec` to `script.googleusercontent.com` (no preflight, no cookies). Success is only the body's `ok: true`; any other body, an HTML page, a non-2xx status, a network or CORS failure, or a 20 s timeout keeps the visitor on review with their answers.
- **Before launch:** set `PUBLIC_INQUIRY_ENDPOINT` and `PUBLIC_TURNSTILE_SITE_KEY` in Cloudflare Pages, add `watershellmedia.co` to the Turnstile widget and `ALLOWED_HOSTNAMES` (and remove Codespaces hostnames), test end to end, and publish the privacy policy (mention Turnstile; replace the placeholder on the review step).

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
- Spam protection: a honeypot field plus Cloudflare Turnstile (free), implemented. The Apps Script verifies the token with the secret key, which is stored as a script property, **never** in this repo.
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

1. Final copy for the About page and portfolio. Package names, prices and inclusions are supplied (working scope); prices for the unpriced add-ons (extra filming, extra event coverage, blogging, single additional platform) are still open.
2. Logo files (SVG preferred), favicon, social sharing image.
3. Hero video and still image: one overhead or high-angle subject with dark surroundings, 10–20 s loop, 16:9 for desktop plus a 9:16 phone crop, under ~5 MB per file. Also the portfolio video hosting provider.
4. Google Workspace plan tier, which decides the available appointment-schedule features.
5. Discovery-call questionnaire: the backend is deployed and tested. Turnstile is implemented in the repository but not yet rolled out: follow the order of operations in `integrations/google-apps-script/README.md` (create the widget, add the keys, deploy the new script version). Later, set both variables in Cloudflare Pages when the project exists.
6. Cloudflare account setup, Pages project, and DNS for watershellmedia.co. Not started; needs owner approval.
7. Privacy policy and any legal pages.
8. Provisional labels to confirm: the footer column headings ("Explore", "Connect"). The CTA label "Book a Discovery Call" is approved.
9. Owner review of the redesign's draft copy (see Pages and tabs), including the service offerings on Photography, Videography, Audio and Events.
10. Approved founder story for the About Brooke section, plus a photo of Brooke.
11. Photography, video and audio portfolio pieces for the service pages.
12. The questionnaire's welcome text (owner's verbatim copy) still speaks only about social content; the owner may want to update it.
