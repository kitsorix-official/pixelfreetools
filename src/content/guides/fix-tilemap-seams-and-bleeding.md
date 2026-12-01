---
title: "Fixing Tilemap Seams & Texture Bleeding — Padding & UV Clamping"
h1: "Fixing Tilemap Seams and Texture Bleeding"
primaryKeyword: "fixing tilemap seams and texture bleeding"
description: "Eliminate flickering 1-pixel lines and adjacent-tile color bleeding in 2D tilemaps using edge extrusion, point filtering, and camera snapping."
directAnswer: "Tilemap seams and texture bleeding occur when GPU UV rounding samples one fraction past a tile's texture border into an adjacent tile or transparent gap. Fix seams permanently by extruding each tile's border pixels by 1–2px, enforcing Nearest/Point filtering, disabling mipmaps, and snapping camera coordinates."
keyTakeaways:
  - "Duplicate each tile's outermost 1px edge outward (extrusion) inside the tileset atlas."
  - "Disable mipmaps and bilinear filtering on the tileset texture."
  - "Avoid fractional camera positions or render into a low-res integer framebuffer."
  - "Shrink UV sampling coordinates by half a texel or use integer texelFetch."
intent: "how-to"
relatedSlugs:
  - "/glossary/sprite-sheet-padding/"
  - "/glossary/texel-snapping/"
  - "/glossary/mipmapping/"
  - "/guides/2d-game-engine-sprite-scaling/"
faqs:
  - question: "Why do seams appear only when my camera moves?"
    answer: "Static cameras often sit on clean integer texel centers. Smooth floating-point camera motion creates tiny IEEE-754 UV rounding errors that nudge edge lookups by 0.0001 texels into the neighboring tile."
  - question: "Is transparent spacing between tiles enough to fix seams?"
    answer: "Transparent spacing stops neighboring tile colors from bleeding in, but UV drift onto alpha=0 still flashes a 1px background-colored crack! Only border color extrusion hides cracks completely."
  - question: "Can pre-scaling a tilemap 4× eliminate seams?"
    answer: "Pre-scaling a static background map works for fixed artwork, whereas dynamic engine tilemaps still need 1px–2px border extrusion or integer render targets."
diagramType: "sprite-sheet-padding"
difficulty: "Intermediate"
estimatedReadTime: "5 min"
stepsSummary:
  - name: "Extrude tile borders by 1–2 pixels"
    text: "Copy each tile's outermost top, bottom, left, and right pixel columns outward into a padding ring around every cell."
  - name: "Switch texture filter to Nearest / Point"
    text: "Ensure the GPU never blends across tile boundaries using bilinear weights."
  - name: "Turn off mipmap generation"
    text: "Prevent lower mip levels from mixing neighboring tiles together."
  - name: "Snap camera or use an integer framebuffer"
    text: "Render tiles to a logical 320×180 or 640×360 buffer or snap vertex positions to whole pixels."
updatedAt: "2026-12-01"
---

## Understanding UV Boundary Drift

Inside a packed `256×256` tileset made of `16×16` tiles, two neighboring terrain tiles touch directly at normalized UV coordinate `u = 0.0625`. When a 2D quad stretches across a fractional viewport, floating-point interpolation at the quad's right edge can evaluate to `0.06250003`, reading the first pixel column of the *next* tile!

## The Complete Tilemap Seam Cure

1. **Extrude Tile Borders:** Expand each `16×16` tile into an `18×18` cell (`1px` extrusion on all 4 sides) where the outer ring repeats the tile's own edge pixels. Even if UV math drifts slightly outward, it still samples the identical border color.
2. **Use `texelFetch` or Integer Framebuffers:** If writing a custom tilemap shader, sample by integer texel index rather than normalized floats, or render the entire tilemap into an unscaled `320×180` / `640×360` buffer before scaling cleanly to screen.
3. **Never Leave Unpadded Empty Margins Between Adjacent Ground Tiles:** Empty `alpha = 0` gaps turn UV drift into flickering background-colored hairlines during camera pans.
