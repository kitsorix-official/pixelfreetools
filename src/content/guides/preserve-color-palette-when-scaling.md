---
title: "Preserving Exact Color Palettes When Scaling — Zero-Color-Drift Rules"
h1: "Preserving Exact Color Palettes When Scaling"
primaryKeyword: "preserving exact color palette when scaling"
description: "Keep 100% identical hex color counts and indexed palettes when scaling pixel art by avoiding gamma blending, color profiles, and lossy codecs."
directAnswer: "To preserve exact hex color palettes when scaling pixel art, use discrete pixel-copying algorithms (Nearest-Neighbor, Scale2x, Scale3x, Eagle 2x) without color-space conversion, avoid ICC profile shifts, and export strictly in lossless PNG or lossless WebP. Never pass sprites through JPEG or linear-blending shaders."
keyTakeaways:
  - "Weighted interpolation (Bilinear/Bicubic) multiplies unique color count by 10×–100×."
  - "Nearest-Neighbor, Scale2x, Scale3x, and Eagle 2x introduce zero new hex values."
  - "Verify unique color counts before and after scaling using live palette swatches."
  - "Avoid color-profile conversions (e.g., sRGB ↔ Display-P3) during export."
intent: "how-to"
relatedSlugs:
  - "/glossary/indexed-palette/"
  - "/glossary/color-quantization/"
  - "/formats/png-8-vs-png-24/"
  - "/algorithms/nearest-neighbor/"
faqs:
  - question: "How can I verify that scaling didn't add any extra colors to my sprite?"
    answer: "Watch the Unique Colors counter in the PixelFreeTools telemetry panel: if your 16×16 sprite has 12 unique colors, the 4× or 8× scaled output will still report exactly 12 unique colors."
  - question: "Can sRGB vs. Display-P3 color management alter my hex codes?"
    answer: "Yes. Some desktop editors embed wide-gamut ICC profiles or convert sRGB hex codes on export, slightly shifting values like #10B981 to #12B880. Keep pixel art locked to standard unmanaged sRGB."
  - question: "Does Scale2x or Eagle 2x add new colors?"
    answer: "No. Both algorithms only duplicate existing neighbor pixels verbatim—unique color count never increases."
diagramType: "indexed-palette"
difficulty: "Beginner"
estimatedReadTime: "4 min"
stepsSummary:
  - name: "Check baseline color count"
    text: "Load your sprite into PixelFreeTools and note the exact Unique Colors badge and extracted hex swatches."
  - name: "Choose a palette-locked algorithm"
    text: "Select Nearest-Neighbor, Scale2x (EPX), Scale3x, or Eagle 2x—all four copy raw Uint32Array pixels without blending."
  - name: "Avoid custom fractional target sizes if palette-swapping"
    text: "Keep integer scales so cluster counts stay proportional as well as color-exact."
  - name: "Save as lossless PNG or WebP"
    text: "Download lossless PNG or WebP to preserve exact 8-bit RGB+Alpha channel integers."
updatedAt: "2026-12-01"
---

## Why Exact Hex Fidelity Matters

In pixel art, color palettes are tightly engineered systems—sometimes built around **indexed Color Lookup Tables (CLUTs)** for team recolors, day/night shader ramps, or strict 8-color/16-color aesthetic constraints. If a rescaler introduces even a single intermediate `#1B8E7A` pixel between `#10B981` and `#22D3EE`, automated palette-swap shaders fail on that boundary pixel.

## How Pure `Uint32Array` Math Guarantees Zero Color Drift

PixelFreeTools reads raw 32-bit packed RGBA pixels directly from decoded `ImageData` and writes output pixels strictly by copying source `Uint32Array` entries. Because no floating-point multiplication, gamma correction, or alpha premultiplication ever runs on channel bytes:

- **Input `Unique Colors === Output Unique Colors`** (or fewer if a single isolated color is cropped—never more!).
- **Every hex swatch** clickable in the output palette bar matches your original artwork bit-for-bit.
