---
title: "Lossless Image Compression — Bit-Exact Pixel Preservation Explained"
h1: "Lossless Image Compression"
primaryKeyword: "lossless image compression"
description: "Learn how lossless compression (DEFLATE PNG, VP8L WebP) shrinks upscaled pixel art by 90%+ while keeping every single RGBA bit identical."
directAnswer: "Lossless image compression reduces file size by encoding repeated pixel runs and color patterns mathematically without discarding a single bit of visual data. On upscaled pixel art—where every 4×4 or 8×8 block contains identical adjacent pixels—lossless PNG and lossless WebP achieve massive compression ratios with zero quality loss."
keyTakeaways:
  - "Decompressed pixels match original RGBA values 100% bit-for-bit."
  - "Upscaled Nearest-Neighbor blocks compress extraordinarily well via run-length & LZ77."
  - "Lossless WebP (VP8L) typically yields 20%–35% smaller files than PNG."
  - "Lossy compression (JPEG) always degrades crisp pixel grids regardless of quality slider."
intent: "definition"
relatedSlugs:
  - "/formats/lossless-webp-vs-png/"
  - "/formats/png-8-vs-png-24/"
  - "/formats/why-jpeg-ruins-pixel-art/"
  - "/glossary/indexed-palette/"
faqs:
  - question: "Why is a 1024×1024 upscaled pixel art PNG often smaller than a 256×256 photo?"
    answer: "Because Nearest-Neighbor scaling creates large flat spans of identical bytes across rows and columns. PNG's scanline predictors and DEFLATE dictionary encode those repeated runs in just a few bytes."
  - question: "Does '100% Quality' JPEG count as lossless compression?"
    answer: "No. Standard JPEG always transforms pixels into 8×8 frequency blocks and subsamples color channels unless a rare lossless JPEG mode is used, which web browsers do not support."
  - question: "Should I export upscaled sprites as PNG or lossless WebP?"
    answer: "Use PNG for universal editor, game engine, and print-shop compatibility; choose lossless WebP for fast web loading and smaller storage."
diagramType: "lossless-compression"
term: "Lossless Compression"
shortDefinition: "Data encoding that reduces raster file size while guaranteeing exact bit-for-bit reconstruction of every original RGBA pixel."
category: "compression"
formulaOrRule: "Decode(Encode(Image)) ≡ Image (0% PSNR / RGBA error)"
updatedAt: "2026-12-01"
---

## Why Upscaled Pixel Art Loves Lossless Compression

When you scale a `32×32` sprite by `8×` to `256×256` using **Nearest-Neighbor**, total uncompressed pixel count rises `64×`—yet the **information entropy** stays almost unchanged! Every horizontal row repeats each color 8 times consecutively, and every group of 8 rows is byte-for-byte identical.

Lossless encoders exploit this predictability:

- **PNG (DEFLATE + Sub/Paeth filtering):** Compresses identical horizontal runs and identical repeated scanlines into compact references.
- **Lossless WebP (VP8L):** Adds spatial color caching, palette indexing, and 2D entropy coding, routinely beating unoptimized PNG file sizes by **25%–40%**.

Both formats guarantee that every decoded RGBA pixel matches our pure TypeScript scaling output down to the last bit.
