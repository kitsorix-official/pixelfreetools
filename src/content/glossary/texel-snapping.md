---
title: "Texel Snapping — Locking Camera & Sprite Coordinates to Grid Pixels"
h1: "Texel Snapping"
primaryKeyword: "texel snapping"
description: "Learn how texel snapping aligns camera positions and moving 2D sprites to whole pixel boundaries to eliminate jitter and shimmer."
directAnswer: "Texel snapping rounds floating-point world coordinates of cameras, UI elements, and sprites to exact discrete pixel grid steps before rendering. By forcing every object to align with the native texel grid, texel snapping eliminates sub-pixel jitter, broken outlines, and tilemap seam flicker."
keyTakeaways:
  - "Rounds sprite and camera coordinates to multiples of 1 / PixelsPerUnit."
  - "Prevents half-pixel offsets that trigger texture bleeding or shimmer."
  - "Best applied at render time while keeping physics simulation in smooth floats."
  - "Essential whenever pixel art scales dynamically across different monitor sizes."
intent: "definition"
relatedSlugs:
  - "/glossary/sub-pixel-shimmer/"
  - "/glossary/integer-scaling/"
  - "/guides/2d-game-engine-sprite-scaling/"
  - "/guides/fix-tilemap-seams-and-bleeding/"
faqs:
  - question: "Should I snap physics positions or only visual render transforms?"
    answer: "Keep physics and movement calculations in smooth floating-point variables, and apply texel snapping only to the visual draw position or shader vertex output. Snapping physics directly breaks diagonal speed consistency."
  - question: "What happens if the camera snaps but individual sprites do not?"
    answer: "Sprites moving diagonally at arbitrary float offsets will still wobble slightly against the snapped tile background unless their render coordinates also snap to the same pixel grid."
  - question: "Does texel snapping require low-res offscreen rendering?"
    answer: "Rendering to a native low-res buffer naturally snaps everything to one grid, though shader-based texel snapping can also align sprites directly on high-res backbuffers."
diagramType: "texel-snapping"
term: "Texel Snapping"
shortDefinition: "Rounding render coordinates of cameras and sprites to discrete logical pixel increments to maintain grid alignment."
category: "rendering"
formulaOrRule: "x_render = round(x_world · PPU) / PPU"
updatedAt: "2026-12-01"
---

## Keeping Physics Smooth While Visuals Stay Locked

In a 2D game engine, a character moving diagonally at 45 degrees needs floating-point velocity (`vx = 1.414`, `vy = 1.414`) so movement speed feels natural. If you round the physics state itself every frame, diagonal motion slows down or stalls.

Instead, **texel snapping** decouples simulation from presentation:

1. Update `(x, y)` in smooth floating-point world space.
2. At draw time, snap `(x, y)` and `(camX, camY)` to the nearest discrete pixel unit (`Math.round(pos * PPU) / PPU`).

Combined with **integer scaling** and **point sampling**, texel snapping ensures that pixels behave like physical mosaic tiles even during rapid camera pans.
