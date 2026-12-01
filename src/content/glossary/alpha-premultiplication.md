---
title: "Alpha Premultiplication — Straight vs. Premultiplied RGBA Channels"
h1: "Alpha Premultiplication"
primaryKeyword: "alpha premultiplication"
description: "Learn how straight alpha differs from premultiplied alpha and why mixing transparent black pixels creates dark halos around sprites."
directAnswer: "Alpha premultiplication stores pixel RGB channels pre-multiplied by their alpha opacity (R×A, G×A, B×A) rather than keeping raw color separate from transparency. When bilinear or mipmap filtering blends straight-alpha pixels adjacent to transparent black (0,0,0,0), it leaks dark gray fringes—known as dark halos—around crisp sprite outlines."
keyTakeaways:
  - "Straight RGBA keeps RGB independent of Alpha; Premultiplied stores (R·A, G·A, B·A, A)."
  - "Interpolating straight alpha next to rgba(0,0,0,0) drags RGB brightness toward black."
  - "Point/nearest-neighbor scaling copies single texels directly, avoiding any halo bleed."
  - "Clean pixel exports should avoid hidden black RGB inside transparent borders if filtered."
intent: "definition"
relatedSlugs:
  - "/guides/prevent-dark-halos-transparent-sprites/"
  - "/glossary/chroma-key-transparency/"
  - "/algorithms/nearest-neighbor/"
  - "/formats/png-8-vs-png-24/"
faqs:
  - question: "Why do sprites get black outlines only when scaled in a browser or engine?"
    answer: "Transparent background pixels in most PNGs contain rgba(0,0,0,0). When a linear filter averages a bright white pixel (255,255,255,255) with a transparent black pixel (0,0,0,0), the midpoint becomes (128,128,128,128)—a semi-transparent gray halo."
  - question: "Does PixelFreeTools use premultiplied blending during scaling?"
    answer: "No. PixelFreeTools operates directly on raw 32-bit RGBA values with integer copying (Nearest-Neighbor, Scale2x, Scale3x, Eagle 2x), so alpha = 0 pixels never mix with visible edges."
  - question: "When should I enable premultiplied alpha in a 2D game engine?"
    answer: "Enable premultiplied alpha when your engine must apply bilinear rotation/scaling or mipmaps to sprites; keep straight alpha with nearest-neighbor filtering for pure pixel art."
diagramType: "alpha-premultiplication"
term: "Alpha Premultiplication"
shortDefinition: "Storing RGB color channels multiplied by the pixel's alpha opacity to prevent dark color bleeding during linear texture filtering."
category: "rendering"
formulaOrRule: "Premultiplied: (R·A, G·A, B·A, A) vs. Straight: (R, G, B, A)"
updatedAt: "2026-12-01"
---

## Why Straight Alpha Leaks Dark Halos Under Filtering

Consider a bright `#FFFFFF` edge pixel (`255, 255, 255, 255`) sitting next to an empty transparent background pixel (`0, 0, 0, 0`). Under straight-alpha bilinear averaging at the 50% boundary:

$$
\text{Blended} = \frac{(255, 255, 255, 255) + (0, 0, 0, 0)}{2} = (128, 128, 128, 128)
$$

Notice the disaster: the RGB color dropped to medium gray (`128, 128, 128`) even though the transparent neighbor had **zero visibility**! Compositing `(128, 128, 128)` at 50% alpha over a white background produces a visible dark gray ring.

## How Pixel-Art Scalers Stay Immune

Deterministic pixel scalers (**Nearest-Neighbor**, **Scale2x**, **Scale3x**, **Eagle 2x**) never interpolate across alpha boundaries. Every output pixel is copied bit-for-bit from a single source coordinate, keeping `alpha = 0` isolated from `alpha = 255` silhouettes.
