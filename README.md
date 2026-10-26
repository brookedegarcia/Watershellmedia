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
│   ├── layouts/         Shared page layouts
│   ├── pages/           One file per route (index.astro → /)
│   └── styles/
│       └── tokens.css   Brand colors and font stacks
├── astro.config.mjs     Astro configuration (static output, site URL)
├── CLAUDE.md            Brand, architecture, accessibility and code conventions
└── .env.example         Documents environment variables (none needed yet)
```

## Deployment (planned, not yet configured)

Cloudflare Pages connected to this GitHub repository:

- Build command: `npm run build`
- Output directory: `dist`
- Node version: taken from `.nvmrc`

Each branch gets its own preview URL. Production deploys from the default branch. The custom domain and DNS are set up in a later step, and only with the owner's approval.

## Secrets

Never commit secrets, API keys, passwords or customer data. Local values go in `.env`, which git ignores; production values go in the Cloudflare Pages environment settings. `.env.example` lists the variable names without values.
