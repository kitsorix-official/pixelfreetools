---
title: "Nearest-Neighbor Pixel Scaling — Exact Math, Pros & When to Use It"
h1: "Nearest-Neighbor Pixel Scaling"
primaryKeyword: "nearest neighbor pixel scaling"
description: "Learn how nearest-neighbor pixel scaling maps source texels to crisp integer blocks without blur, color bleed, or alpha halos."
directAnswer: "Nearest-neighbor pixel scaling enlarges raster graphics by copying the single closest source pixel into every destination coordinate without color averaging. When paired with an integer multiplier such as 2×, 4×, or 8×, every original pixel expands into an identical solid square, preserving 100% of the palette and hard silhouettes."
keyTakeaways:
  - "Zero weighted interpolation means zero new intermediate colors or blur."
  - "Integer factors (2×–16×) guarantee uniform texel widths across both axes."
  - "Runs in O(W × H) integer coordinate math using packed 32-bit RGBA values."
  - "Ideal for 2D game sprites, tilemaps, bitmap fonts, and crisp print layouts."
intent: "reference"
relatedSlugs:
  - "/algorithms/integer-vs-fractional-scaling/"
  - "/algorithms/bilinear-vs-nearest-neighbor/"
  - "/glossary/integer-scaling/"
  - "/guides/fix-blurry-pixel-art-resizing/"
faqs:
  - question: "Does nearest-neighbor scaling ever change pixel colors or transparency?"
    answer: "No. Nearest-neighbor copies the exact 32-bit RGBA value from the nearest integer source coordinate, so unique color counts and alpha = 0 transparent borders remain bit-identical."
  - question: "What happens if I use nearest-neighbor at a non-integer factor like 2.5×?"
    answer: "Colors stay crisp without blur, but alternating rows and columns expand to 2 pixels and 3 pixels wide, creating uneven pixel proportions known as fractional shimmer."
  - question: "Why is nearest-neighbor also called point sampling?"
    answer: "Graphics hardware samplers use the term point filtering or point sampling because each texture lookup samples a single discrete texel coordinate rather than blending a 2×2 or 4×4 neighborhood."
diagramType: "nearest-neighbor"
scaleFactors: "2×–16× integer & custom W×H"
preservesOriginalPalette: true
introducesNewColors: false
complexity: "O(W × H)"
bestFor: "Game assets, UI icons, bitmap fonts, exact pixel grids"
avoidFor: "Photographic gradients or anti-aliased illustrations"
toolAlgoParam: "nearest"
updatedAt: "2026-12-01"
---

## How Nearest-Neighbor Coordinate Mapping Works

Nearest-neighbor resampling (also known as **point sampling**) is the simplest and most faithful way to enlarge low-resolution pixel art. Rather than treating pixels as smooth continuous signals, it treats every pixel as a discrete colored tile on a rigid orthogonal grid.

For a source image of dimensions $W_s \times H_s$ scaled to destination dimensions $W_d \times H_d$, each output coordinate $(x_d, y_d)$ maps back to a single source pixel $(x_s, y_s)$ via floor division:

$$
x_s = \left\lfloor \frac{x_d \cdot W_s}{W_d} \right\rfloor, \qquad y_s = \left\lfloor \frac{y_d \cdot H_s}{H_d} \right\rfloor
$$

When $W_d = k \cdot W_s$ and $H_d = k \cdot H_s$ for an integer $k \ge 2$, the mapping simplifies to $x_s = \lfloor x_d / k \rfloor$ and $y_s = \lfloor y_d / k \rfloor$. Every source pixel literally becomes a $k \times k$ block of identical 32-bit RGBA values.

## Memory Efficiency and Alpha Channel Safety

Because nearest-neighbor never blends neighboring pixels, it avoids the most common bug in general-purpose image resizers: **alpha premultiplication halos**. Even if a sprite contains hidden non-black or black RGB data inside fully transparent pixels (`alpha = 0`), point sampling never mixes those invisible RGB values into visible opaque border pixels.

| Property | Nearest-Neighbor (Integer) | Nearest-Neighbor (Non-Integer) |
| --- | --- | --- |
| Color Palette Integrity | 100% Bit-Exact | 100% Bit-Exact |
| Edge Sharpness | Hard, crisp edges | Hard, crisp edges |
| Pixel Block Symmetry | Perfect $k \times k$ squares | Alternating $n$ and $n+1$ widths |
| Visual Motion Stability | Zero shimmer | Uneven pixel crawl |

## When to Choose Nearest-Neighbor Over Edge-Smoothing Filters

Select nearest-neighbor whenever **grid authenticity** matters more than curved silhouettes:

1. **Sprite sheets and tilemaps for 2D game engines:** Uniform pixel widths prevent tile seams and preserve hand-authored anti-aliasing clusters.
2. **Pixel fonts and tiny 8×8 UI icons:** Smoothing algorithms like Scale2x or Eagle 2x can round off serifs or merge thin 1-pixel strokes in glyphs.
3. **High-DPI print posters:** Upscaling a 64×64 artwork by 48× to 3072×3072 preserves every square mosaic cell cleanly at 300 DPI.
