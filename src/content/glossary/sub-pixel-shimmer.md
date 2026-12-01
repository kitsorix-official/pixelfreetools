---
title: "Sub-Pixel Shimmer — Causes in Camera Motion & How to Eliminate It"
h1: "Sub-Pixel Shimmer"
primaryKeyword: "sub-pixel shimmer"
description: "Understand what causes sub-pixel shimmer in moving 2D pixel art and how integer scaling and texel snapping eliminate pixel crawl."
directAnswer: "Sub-pixel shimmer (or pixel crawl) is a distracting flickering artifact that appears when pixel art moves or scales at fractional coordinates relative to the physical display grid. As edges cross non-integer pixel boundaries, columns and rows alternate unpredictably between N and N+1 display pixels wide."
keyTakeaways:
  - "Triggered by fractional camera positions, non-integer zoom, or unaligned sprites."
  - "Makes 1-pixel borders and dithering patterns visibly ripple during scrolling."
  - "Solved by rendering into a low-res integer framebuffer and snapping coordinates."
  - "Pre-scaling static exports by exact integer multipliers prevents web shimmer."
intent: "definition"
relatedSlugs:
  - "/glossary/texel-snapping/"
  - "/glossary/integer-scaling/"
  - "/algorithms/integer-vs-fractional-scaling/"
  - "/guides/2d-game-engine-sprite-scaling/"
faqs:
  - question: "Why does pixel art look clean when paused but shimmer while scrolling?"
    answer: "When paused on an integer coordinate, rounding stays fixed. As a floating-point camera glides across fractional positions (e.g., x = 10.2, 10.4, 10.6), nearest-neighbor rounding flips individual texel columns from 2px to 3px wide every few frames."
  - question: "Does bilinear filtering fix sub-pixel shimmer?"
    answer: "It trades sharp shimmer for rhythmic pulsing blur—edges oscillate between crisp and muddy as texels cross pixel centers. True integer rendering with texel snapping is the real cure."
  - question: "How do I avoid shimmer in CSS or web galleries?"
    answer: "Export sprites upscaled by an exact integer factor (such as 4× or 8×) and display them at 100% CSS pixel ratio or with image-rendering: pixelated."
diagramType: "integer-vs-fractional"
term: "Sub-Pixel Shimmer"
shortDefinition: "Visual flickering and uneven texel thickness caused when low-resolution pixel edges cross fractional display coordinates."
category: "rendering"
formulaOrRule: "Eliminate via integer scale k ∈ ℤ and snapped camera (⌊x⌋, ⌊y⌋)"
updatedAt: "2026-12-01"
---

## The Mechanics Behind Pixel Crawl

Imagine a vertical 1-pixel stripe moving slowly across a screen scaled by **3.4×**. At any instant, roughly 60% of source pixels span **3 physical pixels**, while 40% span **4 physical pixels**. As the sprite shifts by 0.2 source pixels per frame, those 4-pixel-wide columns ripple sequentially across the sprite like a heat wave.

## Two-Step Engineering Fix

1. **Render at Native Logical Resolution:** Draw the entire tilemap, sprites, and particles onto an offscreen canvas matching your base pixel grid (for instance `320×180`), rounding entity draw coordinates to whole integers (`Math.round(x)`).
2. **Blit Once at Integer Scale:** Upscale that unified buffer cleanly by an integer multiple (`4×`, `6×`, etc.) onto the final display. Because every texel locks to the same global grid, shimmer vanishes completely.
