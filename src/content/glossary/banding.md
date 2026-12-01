---
title: "Pixel Art Banding — Identifying & Fixing Pillow Shading Artifacts"
h1: "Pixel Art Banding"
primaryKeyword: "pixel art banding"
description: "Learn what pixel art banding is, why parallel contour rows flatten silhouettes, and how overlapping clusters restore crisp pixel form."
directAnswer: "Pixel art banding occurs when adjacent rows or outlines of shading stack side-by-side at matching pixel boundaries, inadvertently emphasizing the underlying square grid and flattening 3D form. Fixing banding involves breaking parallel staircase alignments, clustering shapes by light direction, and avoiding uniform pillow shading."
keyTakeaways:
  - "Happens when neighboring color bands share identical step endpoints or widths."
  - "Commonly caused by tracing uniform 1px inner-glow rims (pillow shading)."
  - "Makes curved shapes look like rigid concentric stairsteps instead of smooth volume."
  - "Resolved by staggering cluster boundaries and letting directional light lead shading."
intent: "definition"
relatedSlugs:
  - "/glossary/anti-aliasing/"
  - "/glossary/dithering/"
  - "/guides/downscale-artwork-to-pixel-grid/"
  - "/algorithms/nearest-neighbor/"
faqs:
  - question: "What is the difference between banding and staircase jaggedness?"
    answer: "A single curved line naturally forms pixel steps; banding happens when multiple consecutive colors stack parallel steps directly against each other, making the grid lines visually jump out."
  - question: "Does scaling cause banding, or is it an authoring artifact?"
    answer: "Banding is primarily an authoring artifact (especially pillow shading), though aggressive color quantization during downscaling can also introduce concentric color bands across gradients."
  - question: "How do I break banding without adding more colors?"
    answer: "Offset where each color step ends relative to the next band, tuck clusters inward along shadow folds, and let key highlights cross step boundaries asymmetrically."
diagramType: "banding"
term: "Banding"
shortDefinition: "Visual grid-hugging distortion caused when parallel pixel color strips align at matching step endpoints along an edge or gradient."
category: "color"
formulaOrRule: "Avoid aligned step endpoints: stagger shade transitions across adjacent rows"
updatedAt: "2026-12-01"
---

## Why Aligned Pixel Steps Look Flat

Human vision detects horizontal and vertical grid lines effortlessly. When a dark outline, a mid-tone shadow strip, and a highlight strip all step one pixel inward at the exact same `(x, y)` coordinates, the eye stops reading a round sphere and instead sees **concentric staircases**—often paired with **pillow shading** (shading uniformly around every edge without a directional light source).

## Techniques to Eliminate Banding

1. **Stagger Transition Corners:** Shift the corner of the inner shadow band 1–2 pixels away from the outer outline's corner.
2. **Use Confident Pixel Clusters:** Group colors into cohesive 3D planes (lit top-left plane vs. shadowed bottom-right plane) rather than 1px contour rings.
3. **Never Downscale Smooth Gradients Without Palette Control:** Automated quantization across soft gradients creates severe concentric bands; pair limited palettes with intentional **dithering** instead.
