---
title: "Integer vs. Fractional Pixel Scaling — Preventing Uneven Texel Grids"
h1: "Integer vs. Fractional Pixel Scaling"
primaryKeyword: "integer vs fractional pixel scaling"
description: "See why integer multipliers (2x, 3x, 4x) preserve uniform pixel squares while fractional scaling (1.5x, 2.5x) causes uneven texels and shimmer."
directAnswer: "Integer pixel scaling multiplies both canvas dimensions by a whole number (2×, 3×, 4×) so every source pixel occupies an identical N×N square. Fractional scaling (such as 1.5× or 2.5×) forces alternating rows and columns to stretch to unequal widths, distorting sprite proportions and causing visual shimmer."
keyTakeaways:
  - "Integer multipliers guarantee every pixel renders as an identical k×k square."
  - "Fractional scaling (e.g., 2.5×) produces alternating 2px and 3px pixel widths."
  - "Even small sprites like 16×16 look noticeably warped under 1.5× or 2.5× scaling."
  - "Use Snap to Integer when targeting fixed social, UI, or display dimensions."
intent: "comparison"
relatedSlugs:
  - "/algorithms/nearest-neighbor/"
  - "/glossary/integer-scaling/"
  - "/glossary/sub-pixel-shimmer/"
  - "/resolutions/320x180/"
faqs:
  - question: "Why does fractional scaling still look wrong even with Nearest-Neighbor enabled?"
    answer: "Nearest-neighbor prevents color blur, but it cannot invent half a physical display pixel. At 2.5×, half of your art pixels become 2 display pixels wide and half become 3 display pixels wide—making eyes, borders, and pixel fonts look lopsided."
  - question: "What is the best workaround if a platform requires an exact non-integer container size?"
    answer: "Scale your pixel art by the largest clean integer factor that fits inside the container, then center it with solid or transparent padding rather than stretching the pixel grid."
  - question: "How do I know which native canvas sizes divide cleanly into 1080p and 4K?"
    answer: "Use a 16:9 canvas whose dimensions divide 1920×1080 and 3840×2160 evenly—such as 320×180 (6× to 1080p, 12× to 4K), 480×270 (4× to 1080p, 8× to 4K), or 640×360 (3× to 1080p, 6× to 4K)."
diagramType: "integer-vs-fractional"
scaleFactors: "Integer: 2×, 3×, 4×… · Fractional: Non-whole"
preservesOriginalPalette: true
introducesNewColors: false
complexity: "O(W × H)"
bestFor: "Choosing clean multipliers for displays, engines, and avatars"
avoidFor: "Stretching pixel grids into arbitrary aspect ratios"
updatedAt: "2026-12-01"
---

## Visual Breakdown: 2.5× vs. 3× on a 4-Pixel Sequence

Consider four adjacent 1-pixel stripes of alternating colors (`A B A B`) scaled horizontally:

- **At Integer 3×:** Every stripe spans `[3, 3, 3, 3]` display pixels (`12px` total). Symmetry is 100% preserved.
- **At Fractional 2.5×:** The four stripes span `[2, 3, 2, 3]` display pixels (`10px` total). Every second column is **50% wider** than its neighbor!

On a 16×16 character face, this means one eye becomes 3 pixels wide while the identical mirror eye becomes 2 pixels wide. During camera panning, stripes flicker back and forth between 2px and 3px widths—an artifact known as **sub-pixel shimmer**.

## Comparing Output Strategies

| Scenario | Fractional Nearest-Neighbor | Fractional Bilinear | Integer Nearest-Neighbor + Padding |
| --- | --- | --- | --- |
| Color Purity | Exact | Blurred | Exact |
| Pixel Symmetry | Broken (Uneven blocks) | Blurred equally | 100% Uniform squares |
| Motion Stability | Severe shimmer | Soft pulse | Rock-solid |
| Recommended? | Only if padded isn't possible | Never | Yes (Gold Standard) |

Inside the PixelFreeTools workspace, use the **Snap to Integer** button whenever typing custom width/height targets to automatically round to the nearest clean whole-number multiple.
