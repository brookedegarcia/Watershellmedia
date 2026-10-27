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

### Colors

| Token | Hex | Role |
| --- | --- | --- |
| `--color-navy` | `#111D2B` | Primary (deep navy) |
| `--color-cream` | `#FBF3DA` | Warm cream |
| `--color-copper` | `#BD9468` | Copper |
| `--copper-metal` | polished metal gradient | Metallic copper for selected frames and small surfaces (via `.copper-surface`) |
| `--copper-metal-line` | polished metal gradient | Metallic copper for selected 1–3px rules and edges |
| `--copper-metal-text` | polished metal gradient | Metallic copper for large display text only (via `.metal-text`) |

**Strict brand colour rule (owner decision):** section backgrounds use only exact navy `#111D2B`, exact cream `#FBF3DA`, or solid copper `#BD9468` (the call-to-action band). No other navy, blue-black or tinted section colours, and no vignettes or atmospheric overlays that change the navy. Overlays on footage use the exact navy at varying opacity. Secondary text and dividers are mixes of the brand colours (below). Buttons use solid copper, navy or cream; metallic copper is never a button background.

Supporting colours (all contrast-checked): `--color-cream-muted` #CCC8B7 (80% cream + 20% navy; secondary text on navy, 10.14:1), `--color-slate` #40484E (80% navy + 20% cream; secondary text on cream, 8.40:1), `--color-navy-line` #343D45 and `--color-cream-line` #D8D3C0 (dividers; 85/15 mixes). Legacy tokens kept only for the design-system preview and cards, never as section backgrounds: `--color-navy-raised` #1A2A3D, `--color-paper` #FFFBEF, `--color-copper-light` #D4B089, `--color-copper-deep` #7E5A38.

Contrast (WCAG 2.2):

- Navy on cream / cream on navy: about **15:1**. Passes for all text.
- Copper on navy: about **6.2:1**. Passes for all text.
- Copper on cream: about **2.5:1**. **Fails, even for large text.** Never use copper for text, form borders or meaningful icons on cream. On cream it is decorative only.
- **Metallic copper is decorative**, with one exception: large display text via `.metal-text`, whose darkest stop (#C46A35) is 4.42:1 on navy. Never use metallic copper for body text, behind text, or as text on cream. Text and buttons otherwise use the solid colours.

### Metallic copper (approved finish: smooth, polished)

Smooth, polished, reflective copper catching soft studio light: rich warm copper, burnt-orange highlights, deeper reddish-brown shadows and soft, elongated reflections. **No** wrinkles, crinkles, foil texture, rocky texture or noisy grain (the earlier crinkled-foil finish was rejected by the owner), and not a flat orange gradient. Restrained and intentional.

- Built from layered CSS gradients over a fixed metal ramp: `--metal-shadow` #7A3518, `--metal-deep` #9C4A22, `--metal-body` #B8622F, `--metal-burnt` #D9803F, `--metal-glow` #EFA868, `--metal-spec` #FBDCB6. These are for building the effect only, not for text or UI colours.
- `--copper-metal`: one broad, elongated reflection with soft studio light from the upper left. Apply with `.copper-surface`. Use for selected frames (the About portrait frame) and small decorative areas.
- `--copper-metal-line`: a single soft reflection along the line, for a few selected rules and edges (`.copper-rule`, services separators, hero bottom edge and scroll cue, CTA band edges, featured card edge, current nav item, footer edge).
- `--copper-metal-text` with `.metal-text`: polished lettering lit from above, with a darker reflected band and one elongated diagonal glint, for the emphasised line of a **large display headline only** ("BROUGHT TO LIFE."). Darkest stop #C46A35 is 4.42:1 on navy; verified ≥3.5:1 even over pure-white footage under the hero overlay. Falls back to solid copper where `background-clip: text` is unsupported and to the system text colour in forced-colours mode. Never use on cream or for body text.
- **Solid copper `#BD9468`** for buttons and other interactive elements, where a predictable background matters.
- Warm materials and light in the **photography** should provide most of the copper on the page; metallic copper is an accent. Do not overuse it.
- No animated shine. The metal is static.

### Typography

- **Display (headlines and section titles): Noto Serif ExtraCondensed**, uppercase. This is the Noto Serif variable font at its narrowest width (`font-stretch: 62.5%`, Google's "ExtraCondensed" instance), self-hosted via `@fontsource-variable/noto-serif@5.3.0` (width + weight variable file). The package's CSS also defines Cyrillic, Greek, Vietnamese and math subsets; browsers download each only if those characters appear (`unicode-range`). Licence: SIL Open Font License 1.1, © The Noto Project Authors. Weight 300 for large headlines, 400 for smaller titles, 500 for the hero headline (`--display-weight`, `--display-weight-small`). Uppercase is applied with `text-transform`; keep the source text in normal case for screen readers and search engines. Do not substitute another display face.
- **Body, navigation, buttons, captions and labels: Didact Gothic** (SIL Open Font License), self-hosted through `@fontsource/didact-gothic` (Latin and Latin Extended subsets, `font-display: swap`). Do not hotlink Google Fonts. Didact Gothic has only one weight (400), so use size, spacing and color for hierarchy, not bold. **Exception (owner request):** button labels and card cues are thickened with a fine stroke in the text colour (`-webkit-text-stroke: 0.025em currentColor`, 0.02em for cues) to read as a clean semibold without the browser's faux bold or a second typeface. Use it only for these interactive labels.
- `.caption`: the quiet, muted, letter-spaced Didact Gothic label used above headings (like "Font:" in the reference).

### Tone

Dark, cinematic, editorial, refined: a boutique creative studio, not a social media agency template. The final voice comes from the owner's copy.

**Clarity first:** visual creativity must never make it harder to understand what Watershell Media does or how to become a client. Use one primary call to action per view. Use generous negative space, strong typography and photography rather than cards, borders and ornaments. Keep metallic copper to the emphasised headline line, a few thin rules and selected frames, and use motion only where it adds meaning.

## Design system (Step 2)

**Surface tones.** Set `data-tone="navy" | "cream" | "copper"` (plus legacy `navy-raised` and `paper`, preview only) on a wrapper (the `Section` component does this). Each tone sets context variables (`--surface`, `--surface-raised`, `--text`, `--text-muted`, `--accent`, `--accent-hover`, `--line`, `--focus-ring`, `--button-*`) that every component reads. Components should use these context variables, not raw brand colors, so they pass contrast on any surface.

**Tokens** (`src/styles/tokens.css`): colors, font stacks, fluid type scale (`--text-xs` to `--text-4xl`), leading and tracking, spacing (`--space-3xs` to `--space-3xl`, `--section-space`), layout widths (`--width-prose`, `--width-narrow`, `--width-content`, `--width-wide`, `--gutter`), radii, shadows, motion durations and easing (set to 0 under reduced motion), and focus ring.

**Global classes** (`src/styles/global.css`): `.title-1`–`.title-3`, `.display`, `.caption`, `.metal-text`, `.subheading`, `.eyebrow`, `.lead`, `.muted`, `.text-small`, `.container`, `.grid` (set `--grid-min` and `--grid-gap` to adjust), `.stack`, `.cluster`, `.copper-rule`, `.visually-hidden`.

**Components** (`src/components/`):

| Component | Purpose |
| --- | --- |
| `Section` | Full-width section with tone (`navy`, `cream`, `copper`), width (`narrow`, `content`, `wide`) and spacing |
| `SectionHeading` | Eyebrow, title, optional copper rule and intro slot. `level` sets the semantic heading and `size` sets the visual size |
| `Button` | `primary`, `secondary` or `text` variant, `md` or `lg` size. Renders `<a>` when given `href`, otherwise `<button>`. Primary buttons are raised (cream top highlight, navy bottom edge, soft shadow): hover lifts 2px and deepens the shadow, press moves down 1px and compresses it, focus shows a 3px ring in the surface's text colour |
| `Card` | Content card with `media`, default and `footer` slots. `href` makes the whole card clickable (the title is the accessible link); `surface="cream"` gives a cream card on a navy section; `edge` adds a polished-copper top edge; `cue` adds a label with a directional arrow. Linked cards have a fine border and restrained shadow, rise 4px on hover and keyboard focus (copper focus ring), and press down on click or tap |
| `SiteHeader` | Sticky header and main navigation. Mobile menu toggle below 60rem; without JS the menu stays visible |
| `SiteFooter` | Footer with navigation and placeholder contact details |
| `Wordmark` | **Placeholder** typeset logo until logo files arrive |
| `Hero` | Full-width cinematic hero: media (still first, deferred muted video, phone crop), exact-navy overlay (≥90% behind the headline), headline layered over the video bottom-left, scroll cue, pause/play control. A labelled placeholder stands in until media exists |
| `PackageCard` | One package column for the Services comparison: navy panel (own tone, so its CTA is solid copper), name, price, audience, "Book a Discovery Call", checklist with accessible "Included:" / "Not included" text, note. Rows align across columns with CSS subgrid. Not a link, so resting shadow only |
| `CtaBand` | Closing copper call-to-action band (polished-copper edges, navy text and button). Used on the Services page; the homepage keeps its own equivalent markup |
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

Built from the owner's reference image: cinematic, editorial, generous negative space, strong typography, warm materials in the photography, and copper used to draw attention to important content and actions, not everywhere.

**Positioning (owner decision):** lead with done-for-you social media management (we take the work off the owner's plate), supported by the creative differentiator: strategic, compelling content that brings the business to life online. Clients choose their level of support, from planning to content creation to fully managed social media. Never position the business as full-service only, and never push every visitor toward the highest-priced package. Keep copy concise and scannable, and don't repeat the same benefit in every section.

`src/pages/index.astro`, sections in order (tones alternate for an editorial rhythm):

1. **Hero** (navy over full-width video). **Approved headline**, two unbroken lines: "YOUR BUSINESS," in cream and "BROUGHT TO LIFE." in polished metallic copper (`.metal-text`), Noto Serif ExtraCondensed at weight 500, the dominant element. Source text stays "Your business, brought to life." (with a real space between the lines for screen readers). **Approved supporting copy:** "Social media management and content creation that takes work off your plate and helps your business stand out." Solid copper "Book a Discovery Call" button. Layered directly over the video, anchored bottom-left; the navy overlay is ≥90% behind the headline (verified ≥3.5:1 for the metallic text's darkest point even over pure-white footage) and lighter toward the upper right so the footage shows. Desktop headline size 6.4vw keeps it inside the overlay's darkest zone (left 55%); phones size it to fill the width. Media via the `media` prop. Scroll cue targets `#value`.
2. **Value proposition** (cream, `#value`). **Approved heading:** "You run the business. We'll bring it to life online." A short intro, then three points, one each for convenience, strategy and creativity, as large display terms with one short line each; polished-copper rule under the heading.
3. **Services overview** (navy, `#services`). **Approved area names:** Strategy & Planning, Content Creation, Social Media Management, as three linked cream cards (`Card` with `surface="cream"`, `edge`, cue "Service details"): three across on desktop, stacked on phones. Makes clear that clients choose their level of support. The cards link to `SERVICES_DETAILS_HREF` (`/services/#packages`), the package comparison on the Services page.
4. **Portfolio preview** (cream, `#portfolio`): one wide 16:9 featured piece and three vertical 9:16 pieces (offset right on desktop, a swipeable row on phones). Labelled placeholders only ("not yet supplied") until real work is supplied. Never add invented clients, results, testimonials or case studies, never imply placeholders are real projects, and never use stock imagery that could be mistaken for the owner's work.
5. **About Brooke** (navy, `#about`): 4:5 portrait in a thin polished-copper frame, plus the founder story. No approved founder story exists in the project yet, so placeholders stay until the owner supplies the story (first-person voice) and portrait.
6. **Final CTA** (solid copper band with polished-copper edges, `#book-a-call`). **Approved heading:** "Let's bring your business to life." Navy text, navy "Book a Discovery Call" button with cream text.

**Draft copy awaiting owner approval** (marked `DRAFT` in the source): the value-proposition intro and the three points ("Time back", "A clear plan", "Content that stands out", with their lines); the services heading "Choose your level of support", its intro, the three area descriptions and the card cue "Service details"; the final CTA intro; the hero's secondary link label "Explore services". The hero caption is just "Watershell Media".

**Discovery-call destination:** every "Book a Discovery Call" button uses `primaryCta`, whose href is `DISCOVERY_CALL_HREF` (`/discovery-call/`) in `src/data/navigation.ts`. Package-card buttons add `?package=<id>` so the questionnaire preselects that package. The Contact nav link also goes to the questionnaire.

**Unfinished pages:** Services is built (`/services/`). Until the About, Portfolio and Contact pages exist, their navigation links point to the matching homepage sections (`/#about`, `/#portfolio`; Contact goes to the questionnaire). Never link to a route that does not exist. When a page is built, update its href in `navigation.ts`.

## Services page (`/services/`)

`src/pages/services.astro`, sections in order:

1. **Hero** (navy): heading and supporting copy about choosing the right level of support (DRAFT), "Compare packages" link to `#packages`.
2. **Package comparison** (cream, `#packages`): four `PackageCard` columns: four across from 75rem, two across from 46rem, and a **2 x 2 grid on phones** (owner decision: Blueprint | Studio, then Production | Full Service; never one long column, never scrolling sideways). On phones cards use compact sizing (11–13px text, 16–20px names, 40px buttons). Then "Good to know": the shared package rules and which packages are "managed".
3. **Optional add-ons** (navy, `#add-ons`): monthly add-ons with known prices, and quoted add-ons without published prices.
4. **Final CTA** (`CtaBand`, copper): approved heading "Let's bring your business to life." and "Book a Discovery Call" (DRAFT intro).

No "How We Work" section (owner decision); the discovery-call questionnaire will explain the next step.

**Package content (owner's current working scope), in `src/data/packages.ts`:** Content Blueprint $500/month; Content Studio starting at $1,000/month; Content Production starting at $1,800/month; Full Service starting at $2,500/month, with the owner's audience lines and inclusion lists verbatim. Higher tiers build on lower tiers ("Everything in …"). "Not included" rows only mark meaningful differences: publishing/scheduling and community management for Blueprint; on-site filming and community management for Studio; community management for Production. Known add-ons: TikTok and LinkedIn repurposing +$250/month, platform-specific TikTok and LinkedIn content +$400/month, five posts per week on Instagram and Facebook +$400/month. **Unpriced (never invent a price):** additional filming sessions, additional event coverage, blogging ("Quoted on request"), a single additional platform ("Quoted separately"), more than five posts per week ("Custom quote"). Starting prices are marked "Starting at"; final scope is confirmed on the discovery call. Card wording is deliberately concise (owner request): short phrases, "Everything in Content Blueprint/Studio/Production, plus:", and items already covered by that line are not repeated in higher tiers. Operational details (first-hour engagement window, guiding prospects toward booking, escalating complex sales questions) are explained on the discovery call, not listed. Keep frequencies, platforms, quantities and limitations ("per platform", "as needed", "subject to location and scheduling") when editing. Do not add services, prices or deliverables.

**Emphasis:** every package has a solid copper top edge; Full Service alone gets the polished-copper edge and a faint copper border. No "recommended" or "most popular" labels (positioning: don't push the highest tier).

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
