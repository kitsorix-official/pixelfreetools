# PixelFreeTools Content Expansion Blueprint (Scaling to 1,000+ Static Pages)

This repository uses **Astro 5 Content Collections** (`output: 'static'`) backed by `src/data/topic-map.json` and typed Zod schemas in `src/content.config.ts`. No layout or routing code changes are required to expand from 62 pages to 1,000+ static pages.

---

## 1. Architecture Overview

- **Master Registry:** `src/data/topic-map.json` defines every hub, unique slug, URL, primary keyword, and search intent.
- **Collection Schemas:** `src/content.config.ts` validates five typed collections using `astro/loaders` (`glob`):
  - `algorithms` (`src/content/algorithms/*.md`)
  - `resolutions` (`src/content/resolutions/*.md`)
  - `glossary` (`src/content/glossary/*.md`)
  - `formats` (`src/content/formats/*.md`)
  - `guides` (`src/content/guides/*.md`)
- **Automated Route Generation:** Dynamic `[slug].astro` pages generate static routes, breadcrumbs, `JSON-LD` blocks, integer scaling tables (`src/lib/resolution-math.ts`), and cross-links automatically from collection entries.
- **Compliance & Quality Gate:** `scripts/audit-site.mjs` inspects the entire `dist/` build for unique titles/H1s/canonicals, zero keyword cannibalization, zero forbidden branded/copyrighted strings, minimum substantive content length, and zero broken internal links.

---

## 2. Exact Frontmatter Schemas

Every new Markdown file must include all common AEO/GEO fields plus its hub-specific metadata:

### Common Required Fields (All Hubs)
```yaml
title: "Unique SEO Title (< 68 chars ideal)"
h1: "Exact Unique H1 Matching Primary Intent"
primaryKeyword: "unique target keyword (never 'pixel art scaler')"
description: "Unique meta description (130-160 chars)"
directAnswer: "40-60 word direct answer optimized for AEO/GEO extraction."
keyTakeaways:
  - "Concise takeaway 1"
  - "Concise takeaway 2"
  - "Concise takeaway 3"
intent: "reference" # informational | reference | comparison | how-to | definition
relatedSlugs:
  - "/algorithms/nearest-neighbor/"
  - "/resolutions/32x32/"
  - "/glossary/integer-scaling/"
faqs:
  - question: "Distinct technical question 1?"
    answer: "Concise, accurate technical answer."
  - question: "Distinct technical question 2?"
    answer: "Concise, accurate technical answer."
diagramType: "nearest-neighbor" # nearest-neighbor | scale2x-epx | scale3x | eagle-2x | bilinear-blur | integer-vs-fractional | resolution-grid | etc.
updatedAt: "2026-12-01"
```

### Hub-Specific Fields
- **`resolutions`**: `width`, `height`, `aspectRatio`, `category` (`sprite | tile | portrait | viewport`), `defaultScale` (`2–16`), `tileBreakdown`, `typicalUseCase`.
- **`algorithms`**: `scaleFactors`, `preservesOriginalPalette` (`boolean`), `introducesNewColors` (`boolean`), `complexity`, `bestFor`, `avoidFor`, optional `toolAlgoParam`.
- **`glossary`**: `term`, `shortDefinition`, `category` (`scaling | color | rendering | assets | compression`), optional `formulaOrRule`.
- **`formats`**: `extension`, `compressionType` (`lossless | lossy | uncompressed | hybrid`), `supportsAlpha`, `maxColors`, `recommendedForPixelArt` (`boolean`).
- **`guides`**: `difficulty` (`Beginner | Intermediate | Advanced`), `estimatedReadTime`, `stepsSummary` (array of `{ name, text }`, minimum 3 steps for `HowTo` JSON-LD).

---

## 3. High-Value Clusters for Scaling to 1,000+ Pages

To scale cleanly without thin or repetitive pages, expand along genuinely distinct technical intents:

1. **Resolutions Hub (14 → 250+ pages):**
   - Non-square tile & sprite grids (`16x24`, `16x32`, `32x48`, `48x64`, `64x96`, `96x96`, `512x512`).
   - Isometric diamond tile ratios (`32x16`, `64x32`, `128x64`).
   - Display & aspect-ratio viewports (`240x160`, `256x192`, `384x216`, `400x240`, `426x240`, `512x288`, `854x480`).
   - Print DPI integer targets (exact inch-by-inch 300 DPI pixel tables).
2. **Algorithms & Math Hub (8 → 80+ pages):**
   - Advanced pattern scalers (`xBR`, `hq2x/hq3x/hq4x` mathematical comparisons, `Lanczos` ringing analysis, `Area/Box` downsampling, `Supersampling`, `CRT scanline shader math`).
3. **Glossary Hub (15 → 250+ pages):**
   - Color theory & shading entities (`hue shifting`, `sel-out`, `pillow shading`, `orphan pixels`, `doubles`, `jaggies`, `sub-pixel animation`, `ramp compression`, `indexed transparency`).
4. **Guides Hub (10 → 350+ pages):**
   - Specific production tasks: isometric tile alignment, animated sprite sheet packing, parallax layer integer scrolling, pixel art card printing, SVG rect export tradeoffs, dark-mode vs light-mode outline contrast.
5. **Formats Hub (6 → 70+ pages):**
   - Modern lossless formats (`AVIF lossless`, `QOI`, `TGA`, `TIFF`, `APNG`, `Animated WebP`), chunk optimization, metadata stripping.

---

## 4. Mandatory Editorial & Compliance Checklist

Before committing any new batch of pages:

1. **Brand-Free Verification:** Confirm zero third-party product, software, engine, console, company, social platform, ad-network, or copyrighted game/character names exist anywhere in text, slugs, titles, metadata, `JSON-LD`, or alt attributes.
2. **Zero Keyword Cannibalization:** Register every new page in `src/data/topic-map.json` and confirm no two pages share a `primaryKeyword`, `<title>`, or `<h1>`. Only `/` targets `"pixel art scaler"`.
3. **Substantive Technical Depth:** Every spoke must include a unique 40–60 word Direct Answer, concrete technical formulas or comparison tables, at least 2 distinct FAQs, and 3–4 relevant internal links.
4. **Automated Build & Audit:** Run:
   ```bash
   npm test
   npm run build
   npm run audit:site
   ```
   All tests, Astro static generation, and `dist/` compliance checks must pass with zero errors.
