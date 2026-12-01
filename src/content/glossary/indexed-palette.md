---
title: "Indexed Palette — Color Lookup Tables (CLUT) & Palette Swapping"
h1: "Indexed Palette"
primaryKeyword: "indexed palette"
description: "Learn how indexed color palettes (CLUT) store compact pixel art sprites and enable instant shader-based palette swapping."
directAnswer: "An indexed palette stores an image as small integer indices (0–255) pointing into a separate Color Lookup Table (CLUT) rather than storing full 24-bit or 32-bit RGBA values per pixel. Indexed palettes shrink file sizes dramatically and allow instant character recolors by swapping table entries."
keyTakeaways:
  - "Each pixel stores a compact 1-to-8 bit index instead of 24/32 color bits."
  - "Enables zero-cost palette swaps for player teams, armor tiers, and lighting shifts."
  - "Core foundation of PNG-8, GIF, and classic 8-bit/16-bit hardware sprites."
  - "Requires palette-preserving scalers (Nearest-Neighbor, EPX) to keep indices valid."
intent: "definition"
relatedSlugs:
  - "/glossary/color-quantization/"
  - "/formats/png-8-vs-png-24/"
  - "/guides/preserve-color-palette-when-scaling/"
  - "/glossary/lossless-compression/"
faqs:
  - question: "What happens to an indexed palette if I resize with bilinear filtering?"
    answer: "Bilinear filtering averages neighboring colors, inventing brand-new RGB values that do not exist in the Color Lookup Table and breaking shader-based palette swaps."
  - question: "Can PNG-8 indexed palettes support partial transparency?"
    answer: "Yes. Unlike GIF (which only permits 1-bit on/off transparency), PNG-8 supports a tRNS chunk assigning custom 8-bit alpha values to individual palette indices."
  - question: "How can I inspect all unique hex colors in my sprite?"
    answer: "Load your sprite into the PixelFreeTools scaler—the telemetry panel automatically extracts and lists clickable hex swatches for every unique visible color."
diagramType: "indexed-palette"
term: "Indexed Palette"
shortDefinition: "A compact image encoding where pixel data consists of integer indices referencing a fixed Color Lookup Table (CLUT)."
category: "color"
formulaOrRule: "Pixel(x, y) = CLUT[index(x, y)],  0 ≤ index < 2ⁿ"
updatedAt: "2026-12-01"
---

## Why Indexed Color Remains Essential in Pixel Art

In a 32-bit RGBA bitmap, every pixel consumes 4 bytes regardless of whether the sprite uses 4 colors or 40,000. In an **indexed palette** image (such as a 4-bit 16-color or 8-bit 256-color PNG), the file stores a small header table of RGB values followed by single-byte (or 4-bit nibble) indices.

## Palette Swapping in 2D Games

Because each pixel references a slot index rather than a baked color, games can reuse one animated sprite sheet for dozens of enemy variants or team uniforms: simply feed the grayscale index texture into a fragment shader and look up replacement colors from a 1D palette strip texture using **point/nearest filtering** (never bilinear, which would blend adjacent palette slots!).
