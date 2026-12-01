---
title: "Mixels — Mixed Pixel Resolutions & How Integer Scaling Prevents Them"
h1: "Mixels"
primaryKeyword: "mixels"
description: "Understand why mixels (mixed pixel sizes) break visual cohesion in 2D pixel art and how consistent integer scaling prevents resolution mismatches."
directAnswer: "Mixels (mixed pixels) occur when sprites, UI fonts, rotated objects, or particle effects render at inconsistent logical pixel sizes within the same scene. Mixing 1× native art with 2× sprites, high-res vector fonts, or rotated sub-pixels shatters the illusion of a unified pixel grid."
keyTakeaways:
  - "Results from combining sprites authored or scaled at different texel densities."
  - "Also caused by rotating pixel sprites smoothly or rendering high-DPI UI over low-res worlds."
  - "Breaks immersion faster than low-color palettes or minimal animation frames."
  - "Prevented by locking all art to one Pixels-Per-Unit (PPU) ratio and integer scaling."
intent: "definition"
relatedSlugs:
  - "/glossary/integer-scaling/"
  - "/glossary/texel-snapping/"
  - "/guides/2d-game-engine-sprite-scaling/"
  - "/resolutions/320x180/"
faqs:
  - question: "Why do mixels look so jarring in 2D games and mockups?"
    answer: "Our eyes immediately spot when a character's pixels are 3mm wide while a nearby rock's pixels are 1.5mm wide—it signals mismatched assets rather than a cohesive handcrafted world."
  - question: "Does rotating a pixel sprite create mixels?"
    answer: "Yes, unless the scene renders into a low-resolution integer framebuffer first so rotated edges rasterize directly onto the same coarse pixel grid."
  - question: "Can I use a crisp high-resolution font for accessibility over pixel art?"
    answer: "Yes—some studios intentionally keep dialog text in clean high-DPI fonts for readability, which is a deliberate UI design choice rather than accidental mixels inside the game world."
diagramType: "mixels"
term: "Mixels"
shortDefinition: "Visual inconsistency arising when elements in the same scene display different effective pixel sizes or unaligned rotated grids."
category: "assets"
formulaOrRule: "Enforce constant Texel Density: Sprite_PPU = Tile_PPU = Camera_Base_PPU"
updatedAt: "2026-12-01"
---

## Four Common Causes of Mixels

1. **Inconsistent Asset Scale:** Dropping a 64×64 portrait shrunk to `0.5×` beside a 16×16 character scaled `2×`.
2. **Smooth Sub-Pixel Rotation:** Rotating a sprite in high-DPI space makes its tilted pixel edges 4× finer than horizontal world tiles.
3. **Unscaled Particle Effects:** Rendering soft 512×512 glow circles or 1px high-DPI sparks over a 320×180 scene.
4. **Fractional Scaling:** Scaling a 24×24 sprite by `1.5×` next to a `2×` background tile.

## Enforcing a Single Grid Across Every Asset

Define one global **base canvas resolution** (for example `320×180`) and author every tile, prop, and character at matching 1× pixel density. When showcasing individual sprites on a portfolio sheet, upscale every sprite in the collage by the **exact same integer factor** (`4×` or `8×`).
