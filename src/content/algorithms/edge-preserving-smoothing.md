---
title: "Edge-Preserving Pixel Smoothing — How EPX, Scale3x & Eagle Work"
h1: "Edge-Preserving Pixel Smoothing"
primaryKeyword: "edge preserving pixel smoothing"
description: "Understand the pattern-matching mechanics behind Scale2x (EPX), Scale3x, and Eagle 2x edge-preserving pixel scaling algorithms."
directAnswer: "Edge-preserving pixel smoothing algorithms eliminate blocky diagonal staircases in low-resolution art without introducing anti-aliased blur. By matching local 4-neighbor or 8-neighbor color patterns, methods like Scale2x (EPX), Scale3x, and Eagle 2x subdivide corners along 45-degree slopes while copying only existing palette colors."
keyTakeaways:
  - "Uses discrete color-equality rules rather than floating-point averaging."
  - "Targets 45-degree diagonal edges while protecting horizontal and vertical lines."
  - "Zero new colors or semi-transparent pixels are ever synthesized."
  - "Best applied to organic sprites and showcases rather than geometric UI grids."
intent: "informational"
relatedSlugs:
  - "/algorithms/scale2x-epx/"
  - "/algorithms/scale3x/"
  - "/algorithms/eagle-2x/"
  - "/guides/hard-edge-vs-diagonal-smoothing/"
faqs:
  - question: "Why don't edge-preserving pixel scalers blur text or outlines?"
    answer: "Because they never average pixel brightness. Each output sub-pixel simply inherits an exact RGB+alpha value from either the center pixel or an adjacent matching neighbor."
  - question: "Can I mix edge-preserving smoothing and Nearest-Neighbor in the same game?"
    answer: "Mixing scaling styles across sprites in the same scene creates inconsistent texel geometry similar to mixels. Stick to one cohesive scaling style across your entire visual presentation."
  - question: "Which edge-preserving filter gives the subtlest smoothing?"
    answer: "Eagle 2x and Scale3x tend to look subtler than multi-pass Scale2x because Eagle requires 3-neighbor corner agreement and Scale3x keeps the central 1/3 sub-pixel fixed."
diagramType: "edge-preserving-smoothing"
scaleFactors: "2×, 3×, 4×, 8×, 9×"
preservesOriginalPalette: true
introducesNewColors: false
complexity: "O(W × H) discrete branching"
bestFor: "High-res display showcases of retro character & item sprites"
avoidFor: "Dithered textures, 1px micro-fonts, or strict tile grids"
updatedAt: "2026-12-01"
---

## Why Pattern Matching Replaced Linear Filtering for Retro Displays

Early emulator and sprite-rendering engineers needed a way to display tiny 256×224 or 320×240 graphics on high-resolution monitors without either giant blocky squares or blurry bilinear mush. Their insight was **pattern-based pixel expansion**: look at a pixel's immediate neighborhood, detect whether it sits on a diagonal staircase, and bevel only the corner facing the slope.

## How the Three Classic Rules Compare

1. **Scale2x (EPX):** Checks 4 orthogonal neighbors (`N, E, W, S`). Very responsive on diagonal curves and preserves 1-pixel checkerboards via its opposing-neighbor guard (`W != E && N != S`).
2. **Eagle 2x:** Checks 8 neighbors (`3×3` window) using strict 3-way corner triads (`W == NW == N`). Slightly more conservative than Scale2x on isolated highlights.
3. **Scale3x:** Checks 8 neighbors (`3×3` window) and writes a `3×3` sub-grid, offering odd-factor 3× and 9× scaling with fine one-third bevels.

## Edge Cases to Watch For

- **Ordered dithering:** Checkerboard dithering satisfies opposing-neighbor equality (`W == E` and `N == S`), so Scale2x and Scale3x leave pure 1×1 checkerboards crisp, whereas uneven dither clusters may coalesce slightly.
- **Tiny 8×8 fonts:** Curved glyphs at 8×8 rely on intentional square pixel corners; run Nearest-Neighbor for readable typography and reserve EPX/Eagle for character or item illustrations.
