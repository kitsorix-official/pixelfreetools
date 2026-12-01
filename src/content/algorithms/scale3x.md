---
title: "Scale3x Pixel Scaling — 3x3 Neighborhood Rules & Diagonal Smoothing"
h1: "Scale3x Pixel Scaling"
primaryKeyword: "scale3x pixel scaling"
description: "Explore how the Scale3x algorithm expands each source pixel into a 3x3 sub-grid using an 8-neighbor window for clean 3x and 9x upscaling."
directAnswer: "Scale3x expands every source pixel into a 3×3 block (and 9×9 on two passes) by analyzing all eight surrounding neighbors in a 3×3 window. It smooths diagonal slopes and bevels cleanly at odd 3× and 9× multipliers without adding new colors or blurring hard orthogonal lines."
keyTakeaways:
  - "Native 3× expansion bridges the gap between 2× and 4× without fractional distortion."
  - "Inspects diagonal corners (A, C, G, I) in addition to cardinal neighbors (B, D, F, H)."
  - "Maintains strict 100% palette fidelity and alpha = 0 transparency boundaries."
  - "Ideal for 240p or 360p canvases targeting 720p (3×) or 1080p (3× on 360p)."
intent: "reference"
relatedSlugs:
  - "/algorithms/scale2x-epx/"
  - "/algorithms/eagle-2x/"
  - "/resolutions/640x360/"
  - "/algorithms/edge-preserving-smoothing/"
faqs:
  - question: "Why use Scale3x instead of running Scale2x twice?"
    answer: "Running Scale2x twice produces 4× scaling, which can oversize a 360p or 480p asset for 1080p displays. Scale3x gives an exact 3× integer multiplier (turning 640×360 directly into 1920×1080) with subtle diagonal smoothing."
  - question: "Does Scale3x introduce anti-aliasing?"
    answer: "No. Like Scale2x, every pixel in the 3×3 output tile is copied verbatim from one of the 3×3 input neighbors, so color count never increases."
  - question: "Why does Scale3x look slightly sharper than Scale2x on small sprites?"
    answer: "Because Scale3x keeps the center texel E4 untouched and places smaller one-third bevels at the edges and corners, retaining stronger grid structure."
diagramType: "scale3x"
scaleFactors: "3×, 9× (two passes)"
preservesOriginalPalette: true
introducesNewColors: false
complexity: "O(W × H) per 3× pass"
bestFor: "640×360 scenes to 1080p, 3× character portraits, 9× displays"
avoidFor: "Strict square-pixel grids where bevels alter readability"
toolAlgoParam: "scale3x"
updatedAt: "2026-12-01"
---

## The 3×3 Input Window and Output Sub-Grid

While Scale2x only inspects four orthogonal neighbors, Scale3x reads the entire $3 \times 3$ neighborhood centered on pixel $E$:

```text
A  B  C
D  E  F
G  H  I
```

From this window, Scale3x writes nine sub-pixels $E_0 \dots E_8$ arranged in a $3 \times 3$ tile. Just like Scale2x, it first enforces the opposing-edge guard: if $B = H$ or $D = F$, all nine sub-pixels equal $E$.

When $B \ne H$ and $D \ne F$, the four corner pixels ($E_0, E_2, E_6, E_8$) copy matching adjacent cardinal edges ($D=B$, $B=F$, $D=H$, $H=F$). Meanwhile, the four edge-midpoint sub-pixels ($E_1, E_3, E_5, E_7$) apply an additional diagonal check—for example:

$$
E_1 = \begin{cases} B & \text{if } (D = B \land E \ne C) \lor (B = F \land E \ne A) \\ E & \text{otherwise} \end{cases}
$$

This prevents Scale3x from thickening flat horizontal or vertical borders while allowing genuine 45-degree diagonals to step in smooth one-third pixel increments.

## Practical Advantages for 3× and 9× Workflows

Many modern widescreen pixel canvases use **640×360** or **320×180** base grids. Scaling **640×360** by **3×** lands at exactly **1920×1080** (Full HD), and scaling a 16×16 or 24×24 sprite by **9×** (two Scale3x passes) generates crisp 144×144 or 216×216 showcase assets with nuanced chamfered curves that feel less bulbous than 8× Scale2x.
