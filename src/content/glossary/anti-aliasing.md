---
title: "Anti-Aliasing in Pixel Art — Manual Cluster AA vs. Automated Blur"
h1: "Anti-Aliasing in Pixel Art"
primaryKeyword: "anti-aliasing in pixel art"
description: "Compare hand-placed cluster anti-aliasing in pixel art against automated soft-brush anti-aliasing and learn how to scale AA sprites cleanly."
directAnswer: "Anti-aliasing in pixel art is the deliberate manual placement of intermediate palette shades along stepped diagonal edges to soften jaggedness while keeping the grid crisp. Unlike automated brush or bilinear anti-aliasing—which smears edges with dozens of semi-transparent pixels—hand-authored AA uses 1 or 2 existing ramp colors."
keyTakeaways:
  - "Manual pixel AA uses carefully chosen existing palette mid-tones at step corners."
  - "Automated brush/vector AA creates muddy translucent fringes and bloats palettes."
  - "Never place AA pixels along exterior transparent sprite silhouettes on varied backgrounds."
  - "Upscale manually anti-aliased artwork strictly with Nearest-Neighbor."
intent: "definition"
relatedSlugs:
  - "/glossary/banding/"
  - "/glossary/dithering/"
  - "/algorithms/nearest-neighbor/"
  - "/guides/preserve-color-palette-when-scaling/"
faqs:
  - question: "Should pixel art sprites have anti-aliasing on outer outlines?"
    answer: "Avoid anti-aliasing outer borders that sit against alpha = 0 transparency if the sprite moves across bright and dark backgrounds; use internal AA on interior shading clusters and inner outlines instead."
  - question: "Which scaling algorithm preserves manual pixel anti-aliasing best?"
    answer: "Always use integer Nearest-Neighbor. Edge-smoothing algorithms like Scale2x or Eagle 2x may misinterpret single AA transition pixels as diagonal corners."
  - question: "How many transition tones should manual pixel AA use?"
    answer: "Usually just 1 or 2 existing midpoint shades placed sparsely at step vertices; too many consecutive AA pixels create blur and banding."
diagramType: "anti-aliasing"
term: "Anti-Aliasing in Pixel Art"
shortDefinition: "Manual placement of discrete midpoint palette pixels along jagged stair-steps to visually smooth edges without losing grid clarity."
category: "color"
formulaOrRule: "Place 1–2 midpoint ramp pixels strictly at concave/convex stair corners"
updatedAt: "2026-12-01"
---

## Manual Cluster AA vs. Automated Edge Blur

Automated anti-aliasing computes partial pixel coverage across floating-point vectors, generating **semi-transparent alpha gradients** (`alpha = 32, 96, 180`) and dozens of off-palette shades. On a 32×32 canvas, automated AA immediately looks smeared and out of focus.

By contrast, **hand-authored pixel AA** works strictly inside the sprite's existing shading ramp:

- Identify a jagged `3px + 1px` step along a curved helmet or sword blade.
- Place **one** midpoint shade pixel tucked into the inner corner of the step.
- Stop before the AA spans the entire run—otherwise the curve turns blurry and exhibits **banding**.

## Scaling Rule

Because manual AA pixels act as deliberate optical illusions at 1× scale, preserve them faithfully at **2×–16×** using **Nearest-Neighbor** so every transition pixel expands cleanly into an exact square block.
