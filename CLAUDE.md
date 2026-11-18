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
| Private preview | GitHub Codespaces (`.devcontainer/devcontainer.json`): Node 22 image, `npm ci`, then build and `astro preview` on port 4321 (private forwarded port; `--allowed-hosts .app.github.dev` so the forwarded address isn't blocked). `PUBLIC_INQUIRY_ENDPOINT` and `PUBLIC_TURNSTILE_SITE_KEY` come from Codespaces secrets. Never set the port to Public. Each new Codespace hostname must be added to the Turnstile widget and `ALLOWED_HOSTNAMES` | Configured |
| Headers | `public/_headers` (security headers; long cache for `/_astro/*`). CSP to be added once embeds are known | Done (basic) |
| Hero video | Self-hosted, muted, looping, `playsinline`, still image first, MP4 (+ optional WebM), optional phone crop, target under ~5 MB per file (Cloudflare Pages caps files at 25 MB). Built into `Hero` (`media` prop) | Player built; footage pending |
| Portfolio video | YouTube/Vimeo with a click-to-load facade, or Bunny Stream | Planned; provider undecided |
| Questionnaire | Custom multi-step form at `/discovery-call/` with conditional questions and a progress indicator, then a direct handoff to booking | Built (Step 4) |
| Form backend | Google Apps Script web app → "Website Inquiries" tab of the owner's *Client Inquiries & Lead Tracker* workbook + email notification (`integrations/google-apps-script/`) | Deployed and tested by the owner. The site reads its `/exec` URL from `PUBLIC_INQUIRY_ENDPOINT` (local `.env`, Cloudflare Pages environment variable; never committed) |
| Booking | Google Calendar appointment schedule (owner's Google Workspace), embedded in an iframe on the questionnaire's confirmation step; URL in `src/data/booking.ts` | Done (embed supplied by the owner) |
| SEO | `robots.txt` blocks crawlers before launch; pages can opt into `noindex` via `BaseLayout` | Switch to allow + sitemap at launch |

## Brand guidelines

### Colors (official brand palette, updated November 2026)

| Token | Hex | Role |
| --- | --- | --- |
| `--color-beige` | `#EFE7DE` | Warm Beige: primary neutral background |
| `--color-blue` | `#4173B0` | Classic Blue: primary brand color, buttons, prominent sections, large headings |
| `--color-powder` | `#C3D7EA` | Powder Blue: secondary backgrounds, supporting panels |
| `--color-rose` | `#EABCB5` | Dusty Rose: warm accent (rules on beige, card edges, portrait frame) |
| `--color-gold` | `#EDCE7A` | Soft Gold: highlights (CTA band, emphasised headline words, accents on blue) |

The previous navy/cream/copper palette and the metallic copper finish are retired. Do not reintroduce them.

**Supporting neutrals (for readability only):** `--color-ink` #22262B (text), `--color-ink-muted` #4B4D4F (secondary text), `--color-white`, `--color-field` #747373 (form borders), `--color-line` #C2BDB7 / `--color-line-powder` #A8B7C4 / `--color-line-blue` #7A9DC8 (dividers), and `--color-blue-deep` #315684 (75% Classic Blue + 25% black): the one derived blue, used only for links and other small blue text and for the button hover state, because Classic Blue itself is too light for small text on beige or powder. Don't add other shades of blue, pink or beige without a design reason.

**Usage and restraint:** sections use Warm Beige (most content), Powder Blue (secondary), Classic Blue (hero, About, footer, Services hero) and one Soft Gold call-to-action band. Not every section needs all five colors. Overlays on footage use Classic Blue at varying opacity, solid behind text.

Contrast (WCAG 2.2; the five brand colors are 1.0–1.4:1 against each other, so they never carry text on one another):

- Ink on beige 12.43:1, on powder 10.31:1, on gold 9.93:1. Ink muted on beige 6.94:1, powder 5.75:1, gold 5.54:1.
- White on Classic Blue: **4.88:1**. Passes for all text (buttons, blue sections). No lighter tint passes, so secondary text on blue is also white.
- Classic Blue on beige **3.99:1**, on powder **3.31:1**: large text (24px+), buttons, borders, focus rings and indicators only; **never small text**. Small blue text uses `--color-blue-deep` (6.14:1 beige, 5.09:1 powder, 4.91:1 gold).
- Soft Gold on Classic Blue **3.19:1**: large display text only (the emphasised headline words).
- Dusty Rose and Soft Gold are decorative on beige and powder (never text, never meaningful icons).

### Accents

- `.accent-rule`: the short rule under headings, in the tone's `--decor` color (Dusty Rose on beige, Classic Blue on powder and gold, Soft Gold on blue).
- `.accent-text`: emphasised words in large display headlines, in the tone's `--highlight` color (Soft Gold on Classic Blue). Large text only.
- `.accent-frame`: solid Dusty Rose frame for selected images (the About portrait).
- Edges and thin lines (hero bottom edge and scroll cue, card and package top edges, CTA band edges, footer edge) use `--decor`; the current navigation item and progress bar use `--indicator` (3:1 or better). All accents are solid colors: no gradients, metallic effects or animated shine.

### Typography

- **Display (headings, section titles, hero, featured text): Black Mango.** A licensed font supplied by the owner and self-hosted: put the files in `src/assets/fonts/black-mango/` (WOFF2 preferred; names like `BlackMango-Regular.woff2`, `BlackMango-Medium.woff2`; see the README there). `src/lib/black-mango.ts` declares `@font-face` only for files that exist, preloads the Regular WOFF2 and serves them with hashed names from `/_astro/`. **Until the files are added, headings fall back to Georgia and the build warns** (`[fonts] Black Mango not found`). Never load it from an unlicensed source or swap in another display face. Headings use the source text's own case (no forced uppercase); `--display-weight` / `--display-weight-small` are 400 and can be tuned once the real font's weights are known. The wordmark stays uppercase as a logo treatment.
- **Body, navigation, buttons, forms, captions, subheadings and footer: Quicksand** (SIL Open Font License 1.1), self-hosted via `@fontsource-variable/quicksand@5.3.0` (one variable file, weights 300–700; Latin Extended and Vietnamese subsets download only if used). Do not hotlink Google Fonts. Weights: 400 body, 500 subheadings and desktop navigation, 600 (`--weight-semibold`) for buttons, card cues, eyebrows, captions and other small uppercase labels.
- `.caption`: the quiet, muted, letter-spaced Quicksand label used above headings.

### Tone

Modern, warm, creative, refined, approachable, professional and editorial: a boutique creative studio, not a social media agency template, and never childish, overly feminine or generic. The final voice comes from the owner's copy.

**Clarity first:** visual creativity must never make it harder to understand what Watershell Media does or how to become a client. Use one primary call to action per view. Use generous negative space, strong typography and photography rather than cards, borders and ornaments. Keep Soft Gold and Dusty Rose to the emphasised headline line, a few thin rules, edges and selected frames, and use motion only where it adds meaning.

## Design system (Step 2)

**Surface tones.** Set `data-tone="beige" | "powder" | "blue" | "gold"` on a wrapper (the `Section` component does this; `:root` is beige). Each tone sets context variables (`--surface`, `--surface-raised`, `--text`, `--text-muted`, `--accent` (links), `--accent-hover`, `--highlight`, `--decor`, `--indicator`, `--line`, `--field`, `--focus-ring`, `--button-*`) that every component reads. Components should use these context variables, not raw brand colors, so they pass contrast on any surface.

**Tokens** (`src/styles/tokens.css`): colors, font stacks, fluid type scale (`--text-xs` to `--text-4xl`), leading and tracking, spacing (`--space-3xs` to `--space-3xl`, `--section-space`), layout widths (`--width-prose`, `--width-narrow`, `--width-content`, `--width-wide`, `--gutter`), radii, shadows, motion durations and easing (set to 0 under reduced motion), and focus ring.

**Global classes** (`src/styles/global.css`): `.title-1`–`.title-3`, `.display`, `.caption`, `.accent-text`, `.accent-frame`, `.subheading`, `.eyebrow`, `.lead`, `.muted`, `.text-small`, `.container`, `.grid` (set `--grid-min` and `--grid-gap` to adjust), `.stack`, `.cluster`, `.accent-rule`, `.visually-hidden`.

**Components** (`src/components/`):

| Component | Purpose |
| --- | --- |
| `Section` | Full-width section with tone (`beige`, `powder`, `blue`, `gold`), width (`narrow`, `content`, `wide`) and spacing |
| `SectionHeading` | Eyebrow, title, optional accent rule and intro slot. `level` sets the semantic heading and `size` sets the visual size |
| `Button` | `primary`, `secondary` or `text` variant, `md` or `lg` size. Renders `<a>` when given `href`, otherwise `<button>`. Labels in Quicksand semibold. Primary buttons are solid Classic Blue with white text (white with Classic Blue text on blue sections), raised (light top highlight, deeper bottom edge, soft shadow): hover lifts 2px, deepens the shadow and darkens the fill to `--color-blue-deep`, press moves down 1px and compresses it, focus shows a 3px ring in the surface's text colour |
| `Card` | Content card with `media`, default and `footer` slots. `href` makes the whole card clickable (the title is the accessible link); `surface="beige"` gives a beige card on a powder section; `edge` adds a top edge in the tone's decor color; `cue` adds a label with a directional arrow. Linked cards have a fine border and restrained shadow, rise 4px on hover and keyboard focus (Classic Blue focus ring), and press down on click or tap |
| `SiteHeader` | Sticky header and main navigation. Mobile menu toggle below 64rem (1024px); without JS the menu stays visible. At large text sizes the desktop menu wraps rather than overflowing |
| `SiteFooter` | Footer with navigation and placeholder contact details |
| `Wordmark` | **Placeholder** typeset logo until logo files arrive |
| `Hero` | Full-width cinematic hero: media (still first, deferred muted video, phone crop), Classic Blue overlay (solid behind the text), headline layered over the video bottom-left, scroll cue, pause/play control. A labelled placeholder stands in until media exists |
| `PackageCard` | One package column for the Services comparison: Powder Blue panel (own tone; Classic Blue CTA, Classic Blue price), name, price, audience, "Book a Discovery Call", checklist with accessible "Included:" / "Not included" text, note. Rows align across columns with CSS subgrid. Not a link, so resting shadow only |
| `CtaBand` | Closing Soft Gold call-to-action band (thin Classic Blue edges, ink text, Classic Blue button). Used on the Services page; the homepage keeps its own equivalent markup |
| `FormField` | Labelled text input or textarea for forms: "(optional)" marker, hint and error linked with `aria-describedby`, `data-kind` drives validation |
| `Placeholder` | Visibly marks content waiting on the owner. Every one must be replaced before launch (`grep -rn "Placeholder" src/`) |

**Interaction and depth rules (owner decision):**

- Clickable elements look clickable: raised primary buttons, lifting cards with an arrow cue, underlines that draw in on navigation links. Decorative and static elements stay flat (portfolio placeholder frames get only a soft resting shadow and no hover, because they are not links yet).
- Hover effects live inside `@media (hover: hover) and (pointer: fine)` so touch devices never get stuck in a hover state; `:active` gives press feedback on mouse and touch.
- Every interactive element has an obvious keyboard focus state.
- Under `prefers-reduced-motion`, nothing lifts or slides; shadow and colour feedback remain.
- Depth is restrained: small radii (2–4px), soft shadows, no glows or oversized shadows. Static text sections stay clean.
- Overlays must never block clicks: the hero's controls strip is `pointer-events: none` with only its controls clickable.

**Layouts:** `BaseLayout` (document shell and global CSS) and `PageLayout` (skip link, header, `<main id="main">`, footer). Navigation items live in `src/data/navigation.ts`; package and add-on content lives in `src/data/packages.ts`.

## Homepage: "Still Water" (approved art direction)

Built from the owner's reference image: editorial, generous negative space, strong typography and warm photography. Updated to the November 2026 brand identity (layout unchanged): Classic Blue draws attention to important content and actions, with Soft Gold and Dusty Rose as restrained accents.

**Positioning (owner decision):** lead with done-for-you social media management (we take the work off the owner's plate), supported by the creative differentiator: strategic, compelling content that brings the business to life online. Clients choose their level of support, from planning to content creation to fully managed social media. Never position the business as full-service only, and never push every visitor toward the highest-priced package. Keep copy concise and scannable, and don't repeat the same benefit in every section.

`src/pages/index.astro`, sections in order (tones alternate for an editorial rhythm):

1. **Hero** (Classic Blue over full-width video). **Approved headline**, two unbroken lines: "Your business," in white and "brought to life." in Soft Gold (`.accent-text`), Black Mango, the dominant element. Source text stays "Your business, brought to life." (with a real space between the lines for screen readers). **Approved supporting copy:** "Social media management and content creation that takes work off your plate and helps your business stand out." White "Book a Discovery Call" button with Classic Blue text. Layered directly over the video, anchored bottom-left; the Classic Blue overlay is solid behind the text (white 4.88:1, gold 3.19:1 whatever the footage) and lighter toward the upper right so the footage shows. Desktop headline size 5.6vw keeps it inside the overlay's solid zone (left 55%); phones size it to the width with headroom for a wide display face (re-check once Black Mango is installed). Media via the `media` prop. Scroll cue targets `#value`.
2. **Value proposition** (beige, `#value`). **Approved heading:** "You run the business. We'll bring it to life online." A short intro, then three points, one each for convenience, strategy and creativity, as large display terms with one short line each; Dusty Rose accent rule under the heading.
3. **Services overview** (powder blue, `#services`). **Approved area names:** Strategy & Planning, Content Creation, Social Media Management, as three linked beige cards (`Card` with `surface="beige"`, `edge`, cue "Service details"): three across on desktop, stacked on phones. Makes clear that clients choose their level of support. The cards link to `SERVICES_DETAILS_HREF` (`/services/#packages`), the package comparison on the Services page.
4. **Portfolio preview** (beige, `#portfolio`): one wide 16:9 featured piece and three vertical 9:16 pieces (offset right on desktop, a swipeable row on phones). Labelled placeholders only ("not yet supplied") until real work is supplied. Never add invented clients, results, testimonials or case studies, never imply placeholders are real projects, and never use stock imagery that could be mistaken for the owner's work.
5. **About Brooke** (Classic Blue, `#about`): 4:5 portrait in a thin Dusty Rose frame, plus the founder story. No approved founder story exists in the project yet, so placeholders stay until the owner supplies the story (first-person voice) and portrait.
6. **Final CTA** (Soft Gold band with thin Classic Blue edges, `#book-a-call`). **Approved heading:** "Let's bring your business to life." Ink text, Classic Blue "Book a Discovery Call" button with white text.

**Draft copy awaiting owner approval** (marked `DRAFT` in the source): the value-proposition intro and the three points ("Time back", "A clear plan", "Content that stands out", with their lines); the services heading "Choose your level of support", its intro, the three area descriptions and the card cue "Service details"; the final CTA intro; the hero's secondary link label "Explore services". The hero caption is just "Watershell Media".

**Discovery-call destination:** every "Book a Discovery Call" button uses `primaryCta`, whose href is `DISCOVERY_CALL_HREF` (`/discovery-call/`) in `src/data/navigation.ts`. Package-card buttons add `?package=<id>` so the questionnaire preselects that package. The Contact nav link also goes to the questionnaire.

**Unfinished pages:** Services is built (`/services/`). Until the About, Portfolio and Contact pages exist, their navigation links point to the matching homepage sections (`/#about`, `/#portfolio`; Contact goes to the questionnaire). Never link to a route that does not exist. When a page is built, update its href in `navigation.ts`.

## Services page (`/services/`)

`src/pages/services.astro`, sections in order:

1. **Hero** (Classic Blue): heading and supporting copy about choosing the right level of support (DRAFT), "Compare packages" link to `#packages`.
2. **Package comparison** (beige, `#packages`): four `PackageCard` columns: four across from 75rem, two across from 46rem, and a **2 x 2 grid on phones** (owner decision: Blueprint | Studio, then Production | Full Service; never one long column, never scrolling sideways). On phones cards use compact sizing (11–13px text, 16–20px names, 40px buttons). Then "Good to know": the shared package rules and which packages are "managed".
3. **Optional add-ons** (powder blue, `#add-ons`): monthly add-ons with known prices, and quoted add-ons without published prices.
4. **Final CTA** (`CtaBand`, Soft Gold): approved heading "Let's bring your business to life." and "Book a Discovery Call" (DRAFT intro).

No "How We Work" section (owner decision); the discovery-call questionnaire will explain the next step.

**Package content (owner's current working scope), in `src/data/packages.ts`:** Content Blueprint $500/month; Content Studio starting at $1,000/month; Content Production starting at $1,800/month; Full Service starting at $2,500/month, with the owner's audience lines and inclusion lists verbatim. Higher tiers build on lower tiers ("Everything in …"). "Not included" rows only mark meaningful differences: publishing/scheduling and community management for Blueprint; on-site filming and community management for Studio; community management for Production. Known add-ons: TikTok and LinkedIn repurposing +$250/month, platform-specific TikTok and LinkedIn content +$400/month, five posts per week on Instagram and Facebook +$400/month. **Unpriced (never invent a price):** additional filming sessions, additional event coverage, blogging ("Quoted on request"), a single additional platform ("Quoted separately"), more than five posts per week ("Custom quote"). Starting prices are marked "Starting at"; final scope is confirmed on the discovery call. Card wording is deliberately concise (owner request): short phrases, "Everything in Content Blueprint/Studio/Production, plus:", and items already covered by that line are not repeated in higher tiers. Operational details (first-hour engagement window, guiding prospects toward booking, escalating complex sales questions) are explained on the discovery call, not listed. Keep frequencies, platforms, quantities and limitations ("per platform", "as needed", "subject to location and scheduling") when editing. Do not add services, prices or deliverables.

**Emphasis:** every package has a Classic Blue top edge; Full Service alone gets a Soft Gold edge and border. No "recommended" or "most popular" labels (positioning: don't push the highest tier).

**Draft copy awaiting owner approval:** the Services hero heading "Choose the right level of support" and its supporting copy; "Compare packages" and its intro; "Good to know" and the managed-packages note; "Add what you need" and its intro; the group labels "Monthly add-ons" and "Quoted add-ons"; the final CTA intro "Not sure which package fits? We'll confirm the right scope with you on a discovery call."; the meta description.

**Preview:** `/design-system/` is a **temporary** review page (`noindex`). Delete it, and `src/lib/contrast.ts` if nothing else uses it, before launch.

## Discovery-call questionnaire (`/discovery-call/`)

`src/pages/discovery-call.astro`; options and step list in `src/data/inquiry.ts`; server in `integrations/google-apps-script/` (`Code.gs` + setup `README.md`).

- **Flow:** welcome (owner's copy, "Let's get started.") → A contact → B business and profiles → C hired someone before (Yes reveals two optional questions) → D goals (at least one; "Other" reveals a text field) + biggest challenge → E type of support (one choice; preselected from `?package=`) → F anything else → review (edit any section, which returns to review) → confirmation ("Your next step: choose a time.", the owner's supporting copy, and the Google Calendar scheduler embedded below it; the panel widens to content width on this step). No budget question (owner decision).
- **Owner copy is verbatim:** welcome headline, body and button; confirmation headline and body; questions and options. Do not reword.
- **Configuration:** `PUBLIC_INQUIRY_ENDPOINT` (build time, public Apps Script `/exec` URL, see `.env.example`) and `PUBLIC_TURNSTILE_SITE_KEY` (build time, public Turnstile site key; when the endpoint is set without it, the review step shows a setup notice and the build warns). When missing, the page shows "Development preview" notices saying answers are not sent, and the build prints a warning. Never claim answers were saved or emailed unless the endpoint is configured and tested. Never invent it.
- **Booking embed:** the owner's appointment-schedule URL lives only in `src/data/booking.ts` (`BOOKING_PAGE_URL`; the iframe uses `BOOKING_EMBED_URL` = that + `?gv=true`). The iframe (title "Book your Watershell Media discovery call") gets its `src` only when the confirmation step opens. A status line says it is loading, then prompts a choice. A "Open the booking page in a new tab" fallback link is always shown, because a cross-origin frame can't report whether Google rendered. Never restyle Google's interface. The confirmation step is reached only after a successful send, or in development preview with the not-sent notice; a failed send stays on review.
- **Behaviour:** one step visible at a time; progress "Step n of 7" with steps remaining; Back/Continue; per-step validation with an error summary and the first invalid field focused; focus moves to each step's heading; answers to hidden conditional questions are not sent; answers are kept in `sessionStorage` during the visit and cleared after a successful send. On send failure, a clear error appears, answers are kept, and the visitor can retry. Honeypot field `website_hp`.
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
9. Remove the temporary `/design-system/` preview page before launch.
10. Approved founder story for the About Brooke section, plus a photo of Brooke.
11. Owner review of the homepage draft copy (see Homepage above).
