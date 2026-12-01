---
title: "Scale2x (EPX) Algorithm — Edge-Aware 2x Pixel Expansion Explained"
h1: "Scale2x (EPX) Algorithm"
primaryKeyword: "scale2x epx algorithm"
description: "Understand how Scale2x (EPX) doubles sprite resolution using a 4-neighbor cardinal cross to smooth diagonal staircases without adding new colors."
directAnswer: "Scale2x (derived from Eric's Pixel Expansion, EPX) doubles image dimensions by inspecting each pixel's four cardinal neighbors—North, East, West, and South—to split corners along 45-degree diagonals. It removes jagged staircase steps while keeping every output color strictly inside the original palette."
keyTakeaways:
  - "Expands each pixel into a 2×2 block using a 4-neighbor cardinal cross."
  - "Smooths 45-degree diagonal slopes without introducing anti-aliasing blur."
  - "Iterative passes produce clean 2×, 4×, and 8× upscaled results."
  - "Preserves single-pixel horizontal, vertical, and checkerboard details."
intent: "reference"
relatedSlugs:
  - "/algorithms/scale3x/"
  - "/algorithms/eagle-2x/"
  - "/algorithms/edge-preserving-smoothing/"
  - "/guides/hard-edge-vs-diagonal-smoothing/"
faqs:
  - question: "What is the difference between EPX and Scale2x?"
    answer: "EPX (Eric's Pixel Expansion) is the original 1992 rule set, and Scale2x is the formalized implementation that adds a strict opposing-neighbor guard (West != East and North != South) to protect thin lines and checkerboards."
  - question: "Can Scale2x run at 3× or 5×?"
    answer: "No. Each pass strictly doubles width and height (2×). Running two passes yields 4× and three passes yields 8×."
  - question: "Does Scale2x blur transparent sprite outlines?"
    answer: "No. Transparent pixels (alpha = 0) are never blended into intermediate alpha values; outer diagonal edges simply step down smoothly in 2× sub-blocks."
diagramType: "scale2x-epx"
scaleFactors: "2×, 4×, 8× (multi-pass)"
preservesOriginalPalette: true
introducesNewColors: false
complexity: "O(W × H) per 2× pass"
bestFor: "16-bit style sprites, organic curves, showcase renders"
avoidFor: "1-pixel typography, strict square-mosaic prints"
toolAlgoParam: "scale2x"
updatedAt: "2026-12-01"
---

## Mathematical Rules of Scale2x (EPX)

Scale2x evaluates each center pixel $P$ alongside its four orthogonal neighbors: $A$ (North), $B$ (East), $C$ (West), and $D$ (South). It generates a $2 \times 2$ output block labeled $E_0$ (top-left), $E_1$ (top-right), $E_2$ (bottom-left), and $E_3$ (bottom-right).

First, Scale2x checks the **anti-collapse condition**:

$$
C \ne B \quad \text{and} \quad A \ne D
$$

If either opposing pair matches (for example, in a 1-pixel checkerboard pattern or a thin 1-pixel horizontal/vertical line), all four output sub-pixels remain equal to $P$, preventing thin strokes from dissolving.

When the anti-collapse condition holds, each corner sub-pixel tests its two adjacent cardinal neighbors:

- $E_0 = A$ if $A = C$, otherwise $P$
- $E_1 = B$ if $A = B$, otherwise $P$
- $E_2 = C$ if $D = C$, otherwise $P$
- $E_3 = D$ if $D = B$, otherwise $P$

## Why Scale2x Preserves Palette Purity

Every assignment copies an existing neighbor color directly ($A$, $B$, $C$, $D$, or $P$). There is no linear interpolation, gamma weighting, or alpha mixing. If your original artwork uses an indexed 16-color palette with transparent background pixels (`alpha = 0`), the 2×, 4×, and 8× outputs still contain at most those exact 16 colors.

## Multi-Pass Behavior (2× vs. 4× vs. 8×)

Running Scale2x iteratively compounds diagonal smoothing:

1. **Single Pass (2×):** Cuts single-pixel staircase steps in half, transforming 45-degree pixel diagonals into clean 2-step bevels.
2. **Double Pass (4×):** Refines those bevels once more, producing crisp comic-like curves while preserving sharp 90-degree corners where orthogonal edges meet.
3. **Triple Pass (8×):** Best suited for large display showcases of 32×32 or 64×64 sprites; note that tiny 8×8 icons can lose intentional blocky texture at 8× EPX.
