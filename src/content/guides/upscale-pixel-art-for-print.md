---
title: "Upscaling Pixel Art for Print & Posters — 300 DPI Integer Math"
h1: "Upscaling Pixel Art for Print and Posters"
primaryKeyword: "upscaling pixel art for print and posters"
description: "Calculate exact 300 DPI integer scale multipliers for printing pixel art posters, stickers, and cards with razor-sharp square pixels."
directAnswer: "To print pixel art posters or stickers without blurry edges, multiply your native sprite dimensions by an exact Nearest-Neighbor integer factor that meets or exceeds 300 pixels per inch (DPI) at your physical print size. Export as lossless PNG at 300 DPI so print RIP software sees massive crisp square blocks."
keyTakeaways:
  - "Calculate target pixels: TargetPx = Inches × 300 DPI."
  - "Divide TargetPx by native pixel dimensions and round to a whole integer scale k."
  - "Always use Nearest-Neighbor (not Scale2x) if you want authentic square mosaic cells."
  - "Leave clean solid borders rather than stretching to fractional paper sizes."
intent: "how-to"
relatedSlugs:
  - "/algorithms/nearest-neighbor/"
  - "/algorithms/integer-vs-fractional-scaling/"
  - "/resolutions/128x128/"
  - "/formats/raster-scaling-vs-vector-tracing/"
faqs:
  - question: "What happens if I send a 64×64 PNG directly to a print shop for a 10×10 inch poster?"
    answer: "Print shop RIP drivers automatically interpolate small images up to 3000×3000 using bicubic or Lanczos filtering—turning your sharp pixel art into a blurry smudge."
  - question: "What if the exact 300 DPI paper width isn't a clean integer multiple of my canvas?"
    answer: "Pick the closest integer scale factor inside the paper bounds and surround the artwork with an intentional mat border or bleed margin rather than using fractional scaling."
  - question: "Should I convert upscaled print PNGs to CMYK or keep sRGB?"
    answer: "Keep your master upscaled file in lossless sRGB PNG unless your print vendor explicitly requires a CMYK PDF/TIFF profile; if converting to CMYK, never resample dimensions during conversion."
diagramType: "nearest-neighbor"
difficulty: "Beginner"
estimatedReadTime: "4 min"
stepsSummary:
  - name: "Multiply physical print inches by 300 DPI"
    text: "For an 8×8 inch print at 300 DPI, your target canvas target is 2400×2400 pixels."
  - name: "Find the closest whole integer multiplier"
    text: "Divide 2400 by your source width (e.g., 64px → 37.5×) and choose an integer like 36× (2304×2304) or 38× (2432×2432)."
  - name: "Run Nearest-Neighbor scaling"
    text: "Enter the exact integer dimensions in the PixelFreeTools scaler with Nearest-Neighbor active."
  - name: "Export lossless PNG for print layout"
    text: "Download the upscaled PNG (up to 8192×8192) and center it on your print template with solid margins."
updatedAt: "2026-12-01"
---

## The 300 DPI Integer Print Formula

Commercial poster printers and sticker die-cutters typically require **300 pixels per inch (DPI)** for sharp ink output. Sending a small `64×64` or `320×180` file forces automated print software to stretch it with blurry bicubic interpolation.

Follow this exact formula before uploading to any print vendor:

$$
k = \text{round}\!\left(\frac{\text{Print Inches} \times 300}{\text{Native Pixel Width}}\right), \qquad \text{ExportWidth} = k \cdot \text{NativeWidth}
$$

## Ready-to-Use Print Multipliers (300 DPI)

| Native Canvas | Print Target Size | Integer Scale ($k$) | Export Dimensions | Effective DPI |
| --- | --- | --- | --- | --- |
| `32×32` | 3×3 in Sticker (`900px`) | `28×` | `896×896` | 299 DPI |
| `64×64` | 8×8 in Square (`2400px`) | `37×` | `2368×2368` | 296 DPI |
| `128×128` | 12×12 in Print (`3600px`) | `28×` | `3584×3584` | 299 DPI |
| `320×180` | 16×9 in Poster (`4800×2700`) | `15×` | `4800×2700` | 300 DPI (Exact!) |

Notice that **320×180 at 15× (`4800×2700`)** hits **300 DPI across a 16×9 inch poster** with zero pixels wasted!
