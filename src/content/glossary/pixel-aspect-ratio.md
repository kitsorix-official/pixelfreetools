---
title: "Pixel Aspect Ratio (PAR) — Square Pixels vs. Non-Square CRT Ratios"
h1: "Pixel Aspect Ratio"
primaryKeyword: "pixel aspect ratio"
description: "Learn the difference between 1:1 square pixels and classic non-square CRT pixel aspect ratios (such as 8:7) when scaling retro pixel art."
directAnswer: "Pixel Aspect Ratio (PAR) defines the width-to-height shape of an individual pixel, distinct from the image's overall Display Aspect Ratio (DAR). Modern monitors use 1:1 square pixels, whereas classic 8-bit and 16-bit television hardware often displayed non-square pixels (such as ~8:7) that stretched horizontally onto 4:3 CRT screens."
keyTakeaways:
  - "PAR = individual pixel width ÷ pixel height; modern LCDs are strictly 1:1."
  - "Classic 256×224 console frames stretched slightly wider (~8:7 PAR) on 4:3 TVs."
  - "Modern pixel art authored on LCD monitors should stay strictly 1:1 square."
  - "Never stretch 1:1 modern sprites into non-square ratios during export."
intent: "definition"
relatedSlugs:
  - "/resolutions/256x224/"
  - "/resolutions/320x240/"
  - "/resolutions/160x144/"
  - "/glossary/integer-scaling/"
faqs:
  - question: "What is the relationship between SAR, PAR, and DAR?"
    answer: "Display Aspect Ratio (DAR) equals Storage Aspect Ratio (SAR = width / height) multiplied by Pixel Aspect Ratio (PAR)."
  - question: "Why did circular objects in some 256×224 retro games look oval at 1:1?"
    answer: "Artists drew sprites slightly narrower horizontally knowing that analog CRT scanlines would stretch each pixel roughly 14% wider to create a true circle on a 4:3 television."
  - question: "Which PAR should I use when scaling my own sprites today?"
    answer: "Always use 1:1 square pixels (equal X and Y integer multipliers) unless you are explicitly restoring archival analog-era screenshots."
diagramType: "pixel-aspect-ratio"
term: "Pixel Aspect Ratio"
shortDefinition: "The ratio of a single pixel's rendered width to its height, governing whether raw pixel grids render as squares or rectangles."
category: "scaling"
formulaOrRule: "DAR = (Width / Height) × PAR"
updatedAt: "2026-12-01"
---

## Square Pixels vs. Classic CRT Scanline Timing

Every modern desktop monitor, smartphone screen, and web browser renders a **1:1 Pixel Aspect Ratio**—each pixel is an exact geometric square. That means scaling a `320×240` or `320×180` canvas by an equal integer `(k, k)` on both axes guarantees true circles and proportional squares.

In contrast, classic `256×224` video output chips clocked pixels slightly wider than tall (`PAR ≈ 8:7`), stretching an `8:7` grid (`256 / 224`) into a `4:3` CRT viewport (`(8/7) × (7/6) = 4/3`).

## Practical Export Rule

- **Modern Pixel Art:** Keep `scaleX === scaleY` (1:1 square integer scaling) at all times.
- **Archival 256×224 Restoration:** If restoring a non-square capture for 4:3 aspect accuracy, integer-scale vertically (`4×` or `5×`) before applying horizontal aspect adjustment to avoid vertical shimmer.
