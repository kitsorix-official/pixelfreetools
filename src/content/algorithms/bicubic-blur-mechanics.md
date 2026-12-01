---
title: "Bicubic Interpolation Blur Mechanics on Hard-Edge Pixel Art"
h1: "Bicubic Interpolation Blur Mechanics"
primaryKeyword: "bicubic interpolation blur pixel art"
description: "Learn why 4x4 bicubic convolution kernels create blur, ringing halos, and false colors when applied to crisp pixel art."
directAnswer: "Bicubic interpolation evaluates a 4×4 grid of 16 neighboring pixels using cubic spline weights to produce smooth photographic gradients. On hard-edge pixel art, its negative spline lobes cause both soft edge blur and bright-or-dark ringing overshoot halos around crisp outlines."
keyTakeaways:
  - "Samples a 16-pixel (4×4) kernel instead of a single pixel."
  - "Negative cubic lobe weights introduce Gibbs-like ringing halos along dark outlines."
  - "Completely destroys indexed palettes and sharp 1-pixel clusters."
  - "Never use bicubic 'sharper' or 'smoother' presets on sprite artwork."
intent: "informational"
relatedSlugs:
  - "/algorithms/bilinear-vs-nearest-neighbor/"
  - "/algorithms/nearest-neighbor/"
  - "/guides/fix-blurry-pixel-art-resizing/"
  - "/guides/preserve-color-palette-when-scaling/"
faqs:
  - question: "Why does bicubic interpolation create bright or dark halos around dark pixel outlines?"
    answer: "Cubic spline kernels (such as Catmull-Rom or Mitchell-Netravali) dip below zero at distances between 1 and 2 pixels. Multiplying a high-contrast step edge by negative weights overshoots the original brightness range, producing light or dark fringes."
  - question: "Is 'Bicubic Sharper' safe for pixel art?"
    answer: "No. Bicubic Sharper simply uses steeper negative lobes to boost contrast along blurred transitions, making ringing artifacts even more pronounced on pixel grids."
  - question: "What should I switch to in an image editor instead of Bicubic?"
    answer: "Change the resampling dropdown from Bicubic Automatic to Nearest Neighbor (Preserve Hard Edges) and use an exact integer percentage such as 200%, 400%, or 800%."
diagramType: "bicubic-blur"
scaleFactors: "Continuous (Avoid on pixel art)"
preservesOriginalPalette: false
introducesNewColors: true
complexity: "16 lookups + cubic weights per pixel"
bestFor: "High-resolution photography resampling"
avoidFor: "All pixel art, sprites, tilesets, and bitmap typography"
updatedAt: "2026-12-01"
---

## Inside the 4×4 Bicubic Convolution Kernel

Bicubic resampling assumes the source image represents a smooth, band-limited continuous photograph. For every target coordinate, it computes a weighted sum across a **4×4 grid (16 source pixels)** using a piecewise cubic polynomial $W(d)$:

$$
W(d) = \begin{cases}
(a+2)|d|^3 - (a+3)|d|^2 + 1 & |d| \le 1 \\
a|d|^3 - 5a|d|^2 + 8a|d| - 4a & 1 < |d| < 2 \\
0 & |d| \ge 2
\end{cases}
$$

## Why Negative Lobes Cause Ringing on Sprites

For $|d| \in (1, 2)$ and standard parameter $a = -0.5$ or $-0.75$, $W(d)$ becomes **negative**. While negative weights enhance perceived crispness on continuous photographic edges, a pixel art sprite contains instantaneous mathematical step functions (e.g., jumping from `#0F172A` outline to `#22D3EE` cyan in one pixel).

When a cubic kernel crosses that instantaneous jump:

1. **Out-of-palette overshoot:** Values clamp or rebound slightly brighter than the highlight or darker than the outline.
2. **Double-edge ghosting:** Thin 1-pixel borders gain faint secondary echoes 1–2 pixels away.
3. **Alpha corruption:** Transparent edges (`alpha = 0`) pull opaque colors outward or bleed dark shadows inward.

Switching to **Nearest-Neighbor** (or **Scale2x/Scale3x** for smoothed curves) eliminates all 16-tap convolution artifacts immediately.
