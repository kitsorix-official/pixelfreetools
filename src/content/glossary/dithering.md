---
title: "Dithering in Pixel Art — Ordered Bayer Grids & Gradient Illusions"
h1: "Dithering in Pixel Art"
primaryKeyword: "dithering in pixel art"
description: "Explore how ordered Bayer dithering, checkerboards, and stipple patterns create smooth shading illusions on limited pixel art palettes."
directAnswer: "Dithering in pixel art arranges pixels of two or more palette colors in geometric patterns—such as 50% checkerboards or ordered Bayer matrices—to create the optical illusion of intermediate shades without adding extra colors. Integer Nearest-Neighbor scaling preserves dithering perfectly, whereas smoothing filters can clump or blur patterns."
keyTakeaways:
  - "Simulates extra intermediate tones using strict limited color palettes."
  - "Common patterns: 50% checkerboard, 25%/75% Bayer matrices, and organic stippling."
  - "Dithering relies on exact 1×1 pixel alternation—fractional scaling destroys it."
  - "Always upscale dithered artwork with integer Nearest-Neighbor."
intent: "definition"
relatedSlugs:
  - "/glossary/banding/"
  - "/algorithms/nearest-neighbor/"
  - "/glossary/color-quantization/"
  - "/guides/hard-edge-vs-diagonal-smoothing/"
faqs:
  - question: "Why does fractional scaling ruin dithered pixel art?"
    answer: "A 1×1 checkerboard expects every square to remain identical in size. At 1.5× or 2.5×, some checkerboard dots expand to 2×2 while adjacent ones expand to 3×2, producing distracting moiré bands."
  - question: "What happens if I run Scale2x or Eagle 2x on a dithered gradient?"
    answer: "Pure orthogonal checkerboards survive Scale2x thanks to its opposing-neighbor guard, but slanted 25% or irregular stipple clusters can turn into lumpy blobs. Nearest-Neighbor is always safer for dithered scenes."
  - question: "Should I use automated error-diffusion dithering on small sprites?"
    answer: "Avoid Floyd-Steinberg noise on small sprites (under 64×64); hand-placed ordered patterns look far cleaner and avoid visual static."
diagramType: "dithering"
term: "Dithering"
shortDefinition: "Interleaving discrete palette colors in spatial patterns to simulate intermediate tones and smooth gradients on low-bit-depth canvases."
category: "color"
formulaOrRule: "50% checkerboard alternates C₁ and C₂ where (x + y) mod 2 = 0"
updatedAt: "2026-12-01"
---

## Ordered Patterns vs. Noise Dithering

In classic hardware and modern pixel art, **ordered dithering** beats random noise because clean rhythmic grids feel intentional rather than dirty:

1. **50% Checkerboard (`(x + y) % 2`):** Transitions evenly between two ramp colors across skies, shadows, and metallic surfaces.
2. **25% / 75% Sparse Grid:** Places single accent pixels every second row and column (`x % 2 == 0 && y % 2 == 0`) for subtle 4:1 tonal steps.
3. **4×4 Bayer Matrix:** Creates smooth multi-step gradient bands across larger 128×128 or 320×180 backgrounds.

## Scaling Rules for Dithered Art

Because dithering encodes tonal density inside **1-pixel spatial frequencies**, it is the first detail to suffer under bilinear blur, JPEG chroma subsampling, or fractional scaling. Always lock dithered exports to **integer Nearest-Neighbor** (`2×`, `4×`, `8×`) in **lossless PNG or WebP**.
