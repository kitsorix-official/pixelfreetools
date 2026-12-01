---
title: "Sprite Sheet Padding — Extrusion Borders & Texture Atlas Safety"
h1: "Sprite Sheet Padding"
primaryKeyword: "sprite sheet padding"
description: "Learn why 1px–2px sprite sheet padding and edge extrusion prevent texture bleeding and stray pixel lines around tiles and animated sprites."
directAnswer: "Sprite sheet padding adds empty margin or duplicated border pixels (extrusion) between individual frames or tiles inside a packed texture atlas. Without at least 1–2 pixels of padding, floating-point UV rounding or GPU filtering can sample neighboring sprites, causing flickering 1-pixel seams along tile edges."
keyTakeaways:
  - "Separates packed atlas frames so UV rounding never leaks adjacent sprite colors."
  - "Empty transparent padding helps separate sprites; edge extrusion stops tilemap seams."
  - "Extrusion duplicates each tile's outermost 1px edge into a surrounding border."
  - "Essential for 2D tilemaps using smooth camera scrolling or sub-pixel zoom."
intent: "definition"
relatedSlugs:
  - "/guides/fix-tilemap-seams-and-bleeding/"
  - "/glossary/texel-snapping/"
  - "/resolutions/256x256/"
  - "/guides/2d-game-engine-sprite-scaling/"
faqs:
  - question: "What is the difference between transparent spacing and edge extrusion padding?"
    answer: "Transparent spacing leaves empty alpha=0 gaps between tiles, which prevents picking up a neighbor's color but still leaves a transparent gap line on tilemap seams. Edge extrusion repeats each tile's border color outward by 1–2px so UV overshoot samples the exact same color."
  - question: "How much padding does a 16×16 tileset need?"
    answer: "1 pixel of extrusion on all four sides (turning each 16×16 tile cell into 18×18 in the atlas) solves standard UV bleed; 2 pixels is recommended if mipmaps or rotated sprites are used."
  - question: "Do I add padding to individual standalone sprites?"
    answer: "No—padding is needed inside packed sprite sheets and tilesets where multiple frames share one texture."
diagramType: "sprite-sheet-padding"
term: "Sprite Sheet Padding"
shortDefinition: "Adding transparent spacing or extruded edge pixels between packed frames in a texture atlas to prevent adjacent-tile bleeding."
category: "assets"
formulaOrRule: "Padded Cell Size = TileSize + 2 × ExtrusionMargin"
updatedAt: "2026-12-01"
---

## Why Adjacent Sprites Bleed Without Padding

GPUs address textures using normalized floating-point coordinates from `0.0` to `1.0`. If a 16×16 tile sits immediately adjacent to a bright red tile inside a 256×256 atlas (`1/16 = 0.0625`), tiny IEEE-754 floating-point rounding drift (`0.06250001`) can land one fraction past the boundary—displaying a thin red line along the edge of a grass tile.

## Extrusion vs. Spacing

- **For animated character sprites:** Add **1–2px of transparent spacing** between frame bounding boxes so swinging swords or bounding boxes never clip neighboring frames.
- **For seamless world tilemaps:** Use **1–2px edge extrusion**, duplicating the tile's top, bottom, left, and right border pixels outward into the padding ring so any UV micro-drift samples the tile's own edge color.
