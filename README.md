# PixelFreeTools

[![License: MIT](https://img.shields.io/badge/license-MIT-22d3ee.svg)](LICENSE)
[![Astro 5](https://img.shields.io/badge/Astro-5-FF5D01.svg)](https://astro.build)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6.svg)](https://www.typescriptlang.org/)
[![Deploy: Cloudflare Pages](https://img.shields.io/badge/deploy-Cloudflare%20Pages-F38020.svg)](https://pages.cloudflare.com/)

Free, browser-native pixel art scaler and technical pixel art reference at **[pixelfreetools.top](https://pixelfreetools.top)**.

Every scaling operation runs **100% client-side** in a dedicated Web Worker over raw RGBA buffers. There are no server uploads, no third-party image libraries, and no analytics scripts.

---

## Features

### Pixel Art Scaler

- **Nearest-Neighbor** — exact 2×–16× integer replication, plus aspect-locked custom dimensions with *Snap to Integer*.
- **Scale2x (EPX)** — 2×/4×/8× edge-aware expansion with zero palette drift.
- **Scale3x** — 3×/9× diagonal smoothing that preserves original colors.
- **Eagle 2x** — 2×/4× corner-aware upscaling.
- Split comparison slider, pixel grid overlay, live palette swatches, and checker/solid backdrops.
- Lossless PNG and WebP export up to **8192×8192**.
- Input: PNG, WebP, GIF (first frame), BMP, and JPEG up to **25 MB**.
- Drag-and-drop, clipboard paste, file picker, and built-in sample sprites.

### Technical Reference

Over 50 articles across five content hubs:

| Hub | Coverage |
| --- | --- |
| [Algorithms](https://pixelfreetools.top/algorithms/) | Nearest-Neighbor, Scale2x/EPX, Scale3x, Eagle 2x, bilinear, bicubic, edge-preserving smoothing |
| [Resolutions](https://pixelfreetools.top/resolutions/) | Native grids, aspect ratios, and exact integer display multipliers from 8×8 through 4K |
| [Glossary](https://pixelfreetools.top/glossary/) | Integer scaling, dithering, quantization, alpha premultiplication, mixels, texel snapping, and more |
| [Formats](https://pixelfreetools.top/formats/) | PNG-8 vs PNG-24, lossless WebP, GIF limits, BMP, JPEG artifacts, raster vs vector |
| [Guides](https://pixelfreetools.top/guides/) | Blurry-resize fixes, engine sprite scaling, print upscaling, tilemap seams, palette preservation |

All content is also indexed at the [Master Directory](https://pixelfreetools.top/directory/).

---

## Tech Stack

- **Astro 5** with `output: 'static'`
- **TypeScript** in strict mode
- **Tailwind CSS 4** via `@tailwindcss/vite`
- **Web Worker** scaling engine (`src/workers/scaler.worker.ts`)
- **Vitest** for unit tests
- **Cloudflare Pages** for hosting

---

## Getting Started

### Requirements

- Node.js **20+**
- npm

### Install and run

```bash
npm install
npm run dev
```

The dev server prints a local URL (typically `http://localhost:4321`).

### Build and preview

```bash
npm run build
npm run preview
```

`npm run build` generates the static site into `dist/`.

---

## Available Scripts

| Script | Description |
| --- | --- |
| `npm run dev` | Start the Astro dev server |
| `npm run build` | Build the static site into `dist/` and generate `sitemap.xml` |
| `npm run preview` | Preview the production build locally |
| `npm run check` | Run Astro/TypeScript diagnostics |
| `npm test` | Run the Vitest scaling-engine tests |
| `npm run audit:site` | Audit `dist/` for SEO, noindex, sitemap, JSON-LD, CSP, and broken-link issues |
| `npm run indexnow` | Submit `dist/sitemap.xml` URLs to IndexNow (run `npm run build` first) |

The recommended pre-deploy check is:

```bash
npm run check && npm run build && npm run audit:site && npm test
```

---

## Project Structure

```text
.
├── public/
│   ├── _headers            # Cloudflare Pages security/CSP + cache headers
│   ├── favicon.svg
│   ├── llms.txt            # Machine-readable site summary
│   └── robots.txt          # Crawler rules + sitemap reference
├── scripts/
│   ├── audit-site.mjs      # Post-build content/SEO/security audit
│   └── indexnow.mjs        # Post-deploy IndexNow URL submission
├── src/
│   ├── components/         # Shared Astro UI (layout pieces, diagrams, ad slots)
│   ├── content/            # Markdown collections: algorithms, resolutions, glossary, formats, guides
│   ├── data/topic-map.json # Hub/spoke registry, URLs, and primary keywords
│   ├── integrations/       # Single-file sitemap generator
│   ├── layouts/            # BaseLayout + SpokeLayout
│   ├── lib/                # Pixel math, resolution math, JSON-LD, topic helpers
│   ├── pages/              # Routes, including dynamic [slug] pages
│   ├── scripts/            # Client-side TS: scaler, nav, directory filters
│   ├── styles/global.css   # Tailwind entry and theme utilities
│   └── workers/            # Web Worker entry point
├── tests/                  # Vitest unit tests
├── astro.config.mjs
├── src/content.config.ts   # Zod schemas for all content collections
└── package.json
```

---

## Content Authoring

The site is a typed content-collection system. To add an article:

1. Create a Markdown file in the relevant `src/content/<hub>/` directory.
2. Fill in the required frontmatter (validated by `src/content.config.ts`), including `title`, `h1`, `primaryKeyword`, `description`, `directAnswer`, `keyTakeaways`, `relatedSlugs`, `faqs`, and `diagramType`.
3. Register the article in `src/data/topic-map.json` so it appears in the directory and sitemap.
4. Run `npm run build && npm run audit:site`. The audit rejects duplicate titles/H1s/canonicals, duplicate keywords, thin pages, broken links, and invalid JSON-LD.

See [`CONTENT_EXPANSION.md`](CONTENT_EXPANSION.md) for the full authoring blueprint and hub-specific schema fields.

---

## Deployment

The site deploys as a static Cloudflare Pages project.

- **Build command:** `npm run build`
- **Output directory:** `dist`
- **Node version:** 20 or newer

`public/_headers` is copied to `dist/_headers` and applied by Cloudflare Pages. It sets:

- A strict Content Security Policy with `script-src 'self'`
- HSTS, `X-Frame-Options: DENY`, COOP, CORP, and a restrictive Permissions Policy
- Immutable caching for `/_astro/*` and revalidation for `robots.txt` / `sitemap.xml`

No server adapter or runtime is required.

---

## SEO and Security Notes

- `sitemap.xml` is generated as a **single file** by `src/integrations/sitemap.mjs`.
- Only `404.html` is `noindex`; every other page is indexable and included in the sitemap.
- `robots.txt` allows normal crawlers, blocks Internet Archive / Wayback Machine bots, and points to the sitemap.
- IndexNow is configured with the public key file `public/b0d361d108fc4dbfa1a20439c02dcb36.txt`. Run `npm run build && npm run indexnow` to submit sitemap URLs, or let the `IndexNow` GitHub Action submit them after a production deploy.
- Client scripts are emitted as external modules so the strict `script-src 'self'` CSP can be enforced.
- JSON-LD is serialized with `serializeJsonLd()` to prevent `</script>` breakout.
- No source maps, secrets, API routes, or third-party scripts are shipped in `dist/`.
- All image processing stays in the browser; files are never uploaded.

---

## License

[MIT](LICENSE)
