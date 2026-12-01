---
title: "Integer Scaling — Definition, Formula & Pixel-Perfect Display Rules"
h1: "Integer Scaling"
primaryKeyword: "integer scaling"
description: "Clear technical definition of integer scaling, the whole-number multiplier formula, and why it keeps pixel art grids symmetrical."
directAnswer: "Integer scaling enlarges a low-resolution raster image by an exact whole-number multiplier (such as 2×, 3×, 4×, or 6×) along both axes using nearest-neighbor replication. Every source pixel maps to an identical N×N block of physical display pixels, eliminating uneven texel widths, blur, and sub-pixel shimmer."
keyTakeaways:
  - "Multiplier k must be a whole integer (k ∈ {2, 3, 4, ...}) on both X and Y."
  - "Every source pixel occupies an identical k×k square on screen."
  - "Unused display edges remain clean black/solid borders rather than stretching."
  - "Zero color interpolation occurs—original palette colors stay 100% intact."
intent: "definition"
relatedSlugs:
  - "/algorithms/integer-vs-fractional-scaling/"
  - "/algorithms/nearest-neighbor/"
  - "/resolutions/320x180/"
  - "/glossary/sub-pixel-shimmer/"
faqs:
  - question: "What is the formula for maximum integer scale on a monitor?"
    answer: "Calculate k = min(floor(DisplayWidth / SourceWidth), floor(DisplayHeight / SourceHeight)). For example, 320×180 into 1920×1080 gives min(6, 6) = 6×."
  - question: "Does integer scaling always leave black bars?"
    answer: "Only if your source resolution does not divide evenly into the target screen. Choosing 320×180 or 640×360 achieves 0px remainder across 720p, 1080p, 1440p, and 4K."
  - question: "Can integer scaling work alongside Scale2x or Scale3x?"
    answer: "Yes. Scale2x (2×, 4×, 8×) and Scale3x (3×, 9×) also operate at strict integer multipliers while beveling diagonal steps."
diagramType: "integer-scaling"
term: "Integer Scaling"
shortDefinition: "Scaling raster images by an exact whole-number multiplier so every source pixel renders as a uniform N×N block."
category: "scaling"
formulaOrRule: "k = min(⌊W_out / W_in⌋, ⌊H_out / H_in⌋)"
updatedAt: "2026-12-01"
---

## Why Whole-Number Multipliers Protect Pixel Geometry

On a physical monitor made of discrete RGB sub-pixels, you cannot illuminate 2.5 pixels cleanly. When a non-integer scale factor (like `2.67×`) is requested, any renderer must either **blend neighboring colors** (creating blur) or **duplicate some rows/columns more often than others** (creating rectangular distortions).

**Integer scaling** enforces a strict contract: every logical source pixel expands to an exact $k \times k$ physical block. Horizontal lines keep constant thickness, circular sprites stay symmetric, and diagonal staircases step at uniform intervals.

## Choosing Canvas Sizes That Integer-Scale Everywhere

If you are designing a new project from scratch, pick a base canvas whose height and width divide cleanly into `1280×720`, `1920×1080`, `2560×1440`, and `3840×2160`. Both **320×180** and **640×360** hit 100% display fill across all four resolutions with zero letterboxing.
