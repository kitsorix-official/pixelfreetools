---
title: "Eagle 2x Pixel Algorithm — Corner-Neighbor Rules vs Scale2x"
h1: "Eagle 2x Pixel Algorithm"
primaryKeyword: "eagle 2x pixel algorithm"
description: "Learn how the Eagle 2x algorithm rounds diagonal corners using 3-neighbor triad matching and how it compares to Scale2x (EPX)."
directAnswer: "Eagle 2x is an edge-smoothing 2× pixel scaling algorithm that inspects each pixel's 3×3 neighborhood and rounds a quadrant whenever its three surrounding corner neighbors share the same color. Compared to Scale2x, Eagle 2x requires stricter three-way corner agreement, producing gentler, more conservative corner transitions."
keyTakeaways:
  - "Requires three matching neighbors (corner + two cardinals) before modifying a quadrant."
  - "Produces 2× and 4× scaled images without introducing intermediate colors."
  - "Slightly preserves thin 1-pixel diagonal gaps better than aggressive 2-neighbor rules."
  - "Runs deterministically over 32-bit RGBA buffers with full alpha = 0 preservation."
intent: "reference"
relatedSlugs:
  - "/algorithms/scale2x-epx/"
  - "/algorithms/scale3x/"
  - "/algorithms/edge-preserving-smoothing/"
  - "/guides/hard-edge-vs-diagonal-smoothing/"
faqs:
  - question: "How does Eagle 2x differ from Scale2x?"
    answer: "Scale2x only checks two cardinal neighbors per quadrant (North and West for top-left), whereas Eagle 2x checks three neighbors (West, North-West, and North). Eagle 2x will not round a corner unless the diagonal pixel itself also matches."
  - question: "When does Eagle 2x look better than Scale2x?"
    answer: "Eagle 2x often looks cleaner on sprites with complex shading and anti-aliased inner clusters where Scale2x's two-neighbor rule might accidentally merge adjacent highlights."
  - question: "Does Eagle 2x support custom non-integer target sizes?"
    answer: "No. Eagle 2x operates strictly in 2× passes (2× or 4×). Use Nearest-Neighbor when you need arbitrary integer scales like 3×, 5×, or 6×."
diagramType: "eagle-2x"
scaleFactors: "2×, 4× (two passes)"
preservesOriginalPalette: true
introducesNewColors: false
complexity: "O(W × H) per 2× pass"
bestFor: "Shaded character sprites, organic curves, subtle corner rounding"
avoidFor: "Odd-factor 3× scaling or ultra-sharp geometric fonts"
toolAlgoParam: "eagle"
updatedAt: "2026-12-01"
---

## Eagle 2x Corner-Triad Evaluation

Eagle 2x centers on pixel $C$ surrounded by eight neighbors labeled $S$ through $Z$:

```text
S  T  U
V  C  W
X  Y  Z
```

For the four quadrants $E_0$ (top-left), $E_1$ (top-right), $E_2$ (bottom-left), and $E_3$ (bottom-right), Eagle 2x applies a simple three-way equality test:

- $E_0 = S$ if $V = S$ and $S = T$, otherwise $C$
- $E_1 = U$ if $T = U$ and $U = W$, otherwise $C$
- $E_2 = X$ if $V = X$ and $X = Y$, otherwise $C$
- $E_3 = Z$ if $W = Z$ and $Z = Y$, otherwise $C$

Notice how concise and conservative this rule is: a quadrant only adopts a surrounding color when **all three neighbors touching that corner** agree.

## Eagle 2x vs. Scale2x on Thin Diagonals

Suppose you draw a 1-pixel thick diagonal line where the line pixels share no orthogonal touches—only diagonal corners. Under Eagle 2x, if the background pixels on one side form a triad ($V = S = T$), the background rounds slightly into $C$, while a 1-pixel diagonal foreground line won't trigger $V = S = T$ on the line color itself because $V$ and $T$ belong to the background. In practice, this gives Eagle 2x slightly crisper separation on intricate shading clusters while still smoothing solid step silhouettes.
