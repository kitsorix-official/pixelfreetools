---
title: "Uncompressed BMP for Pixel Sprites — Legacy Headers & When to Convert"
h1: "Uncompressed BMP for Pixel Sprites"
primaryKeyword: "uncompressed bmp for pixel sprites"
description: "Learn how uncompressed BMP files store raw pixel grids, why legacy BMP relies on chroma keys, and when to convert BMP sprites to PNG."
directAnswer: "Uncompressed BMP stores raw pixel bytes row-by-row with zero compression, preserving every pixel identically but producing bloated file sizes and limited cross-browser transparency support. Legacy toolchains often pair 24-bit BMP with magenta chroma keying; converting to 32-bit PNG retains exact fidelity at a fraction of the size."
keyTakeaways:
  - "Stores uncompressed raw BGR/BGRA pixel arrays with zero encoding artifacts."
  - "Often 5× to 20× larger than an identical lossless PNG or WebP file."
  - "Standard 24-bit BMP lacks an alpha channel, relying on chroma key colors like #FF00FF."
  - "Load BMP directly in PixelFreeTools to upscale and convert cleanly to PNG or WebP."
intent: "reference"
relatedSlugs:
  - "/glossary/chroma-key-transparency/"
  - "/formats/png-8-vs-png-24/"
  - "/glossary/lossless-compression/"
  - "/formats/lossless-webp-vs-png/"
faqs:
  - question: "Does BMP have higher visual quality than PNG?"
    answer: "No. Both uncompressed BMP and lossless PNG reconstruct the exact same pixel values bit-for-bit; PNG simply uses lossless DEFLATE compression to eliminate wasted disk space."
  - question: "Why do some legacy game modding tools still output BMP?"
    answer: "The BMP header format is trivial to parse in C/C++ without linking external compression libraries like zlib."
  - question: "Can I upload a BMP file directly into PixelFreeTools?"
    answer: "Yes. Drop any standard BMP file into the scaler workspace to upscale it deterministically and export as compact lossless PNG or WebP."
diagramType: "lossless-compression"
extension: ".bmp"
compressionType: "uncompressed"
supportsAlpha: "Rare in 24-bit; optional in 32-bit V4/V5"
maxColors: "1-bit, 4-bit, 8-bit, 24-bit, 32-bit"
recommendedForPixelArt: false
updatedAt: "2026-12-01"
---

## Raw Simplicity vs. Modern Storage Efficiency

The **Device-Independent Bitmap (BMP)** format writes a compact file header followed by bottom-up pixel scanlines padded to 4-byte boundaries. Because there is no transform or lossy quantization, a 24-bit BMP preserves crisp pixel edges perfectly.

However, uncompressed storage scales poorly: a `1024×1024` upscaled sprite takes **3.14 MB** as a 24-bit BMP (`4.19 MB` at 32-bit), whereas the exact same image compressed as **lossless PNG** or **lossless WebP** often shrinks below **15 KB**—a **>99% size reduction** with zero visual difference.

## Migrating Legacy BMP Sprites

Whenever archiving or publishing pixel art created in legacy BMP editors, drop the `.bmp` file into our scaler to upscale cleanly and export straight to modern **PNG** or **lossless WebP**.
