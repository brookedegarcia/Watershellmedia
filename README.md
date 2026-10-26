# Watershell Media website

Source code for the Watershell Media website (planned domain: **watershellmedia.co**). Watershell Media is a Florida-registered social media management and content creation business.

Built with [Astro](https://astro.build) as a static site with plain CSS. Planned hosting is Cloudflare Pages.

> **Status:** project foundation only. The site is not deployed, and no domain, DNS, email or production service is connected.

## Requirements

- Node.js **22.22.0 or newer** (see `.nvmrc`)
- npm (bundled with Node)

## Commands

Run all commands from the project root.

| Command | What it does |
| --- | --- |
| `npm install` | Install dependencies (first time, and after pulling dependency changes) |
| `npm run dev` | Start the local dev server at http://localhost:4321 with live reload |
| `npm run check` | Type-check and validate `.astro` files |
| `npm run build` | Create the production build in `dist/` |
| `npm run preview` | Serve the production build locally to test it before deployment |
| `npm test` | Run `check` followed by `build` (the pre-push check) |

## Project structure

```
.
├── public/              Static files copied to the build as-is
│   ├── _headers         Cloudflare Pages security and cache headers
│   └── robots.txt       Blocks crawlers until launch
├── src/
│   ├── components/      Reusable UI (Button, Card, Section, SiteHeader, …)
│   ├── data/            Site data such as navigation
│   ├── layouts/         BaseLayout (document shell), PageLayout (header/footer)
│   ├── lib/             Small helpers
│   ├── pages/           One file per route (index.astro → /)
│   └── styles/
│       ├── tokens.css   Design tokens: colors, type, spacing, layout, motion
│       └── global.css   Fonts, reset, base typography, utilities
├── astro.config.mjs     Astro configuration (static output, site URL)
├── CLAUDE.md            Brand, architecture, accessibility and code conventions
└── .env.example         Documents environment variables (none needed yet)
```

## Homepage

Run `npm run dev` and open http://localhost:4321/. Until the other pages are built, the navigation links jump to sections of the homepage. Every "Book a Discovery Call" button goes to the final call-to-action section, which is a placeholder for the booking flow (see `CLAUDE.md`).

## Design system preview

Run `npm run dev` and open http://localhost:4321/design-system/ to see the palette, typography, buttons and components. You can also run `npm run build` then `npm run preview` and open http://localhost:4321/design-system/. This page is temporary and is removed before launch.

## Deployment (planned, not yet configured)

Cloudflare Pages connected to this GitHub repository:

- Build command: `npm run build`
- Output directory: `dist`
- Node version: taken from `.nvmrc`

Each branch gets its own preview URL. Production deploys from the default branch. The custom domain and DNS are set up in a later step, and only with the owner's approval.

## Secrets

Never commit secrets, API keys, passwords or customer data. Local values go in `.env`, which git ignores; production values go in the Cloudflare Pages environment settings. `.env.example` lists the variable names without values.
