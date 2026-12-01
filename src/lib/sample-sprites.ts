import type { PixelBuffer } from './pixel-math';

export interface SampleSpriteMeta {
  id: string;
  label: string;
  width: number;
  height: number;
  description: string;
}

const PALETTE: Record<string, [number, number, number, number]> = {
  '.': [0, 0, 0, 0],
  // Outline / darks
  k: [15, 23, 42, 255],
  d: [30, 41, 59, 255],
  w: [248, 250, 252, 255],
  // Emerald Slime greens
  g1: [6, 78, 59, 255],
  g2: [5, 150, 105, 255],
  g3: [16, 185, 129, 255],
  g4: [110, 231, 183, 255],
  // Cobalt Gem blues/cyans
  b1: [12, 74, 110, 255],
  b2: [2, 132, 199, 255],
  b3: [34, 211, 238, 255],
  b4: [186, 230, 253, 255],
  // Crimson Potion reds/amber/glass
  c1: [146, 64, 14, 255],
  c2: [217, 119, 6, 255],
  s1: [148, 163, 184, 255],
  s2: [226, 232, 240, 255],
  r1: [136, 19, 55, 255],
  r2: [225, 29, 72, 255],
  r3: [251, 113, 133, 255],
  r4: [254, 205, 211, 255],
};

function buildFromRows(rows: string[][]): PixelBuffer {
  const height = rows.length;
  const width = rows[0].length;
  const data = new Uint8ClampedArray(width * height * 4);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const code = rows[y][x];
      const rgba = PALETTE[code] ?? [0, 0, 0, 0];
      const idx = (y * width + x) * 4;
      data[idx] = rgba[0];
      data[idx + 1] = rgba[1];
      data[idx + 2] = rgba[2];
      data[idx + 3] = rgba[3];
    }
  }
  return { width, height, data };
}

function parseRows(lines: string[]): string[][] {
  return lines.map((line) => line.trim().split(/\s+/));
}

const EMERALD_SLIME_ROWS = parseRows([
  '.  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .',
  '.  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .',
  '.  .  .  .  .  .  k  k  k  k  .  .  .  .  .  .',
  '.  .  .  .  .  k  g3 g3 g3 g3 k  .  .  .  .  .',
  '.  .  .  .  k  g4 g4 g3 g3 g3 g2 k  .  .  .  .',
  '.  .  .  k  g4 w  g3 g3 g3 g3 g2 g2 k  .  .  .',
  '.  .  k  g3 g4 g3 g3 g3 g3 g3 g2 g2 g2 k  .  .',
  '.  .  k  g3 g3 g3 k  g3 g3 k  g3 g2 g2 k  .  .',
  '.  k  g3 g3 g3 g3 k  g3 g3 k  g3 g2 g2 g1 k  .',
  '.  k  g2 g3 g3 g3 g3 g3 g3 g3 g2 g2 g1 g1 k  .',
  '.  k  g2 g2 g3 g3 g3 g3 g3 g2 g2 g1 g1 g1 k  .',
  '.  k  g1 g2 g2 g2 g2 g2 g2 g2 g1 g1 g1 g1 k  .',
  '.  .  k  g1 g1 g1 g1 g1 g1 g1 g1 g1 g1 k  .  .',
  '.  .  .  k  k  k  k  k  k  k  k  k  k  .  .  .',
  '.  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .',
  '.  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .',
]);

const COBALT_GEM_ROWS = parseRows([
  '.  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .',
  '.  .  .  .  .  k  k  k  k  k  k  .  .  .  .  .',
  '.  .  .  .  k  b4 b4 b3 b3 b2 b2 k  .  .  .  .',
  '.  .  .  k  b4 w  b3 b3 b2 b2 b1 b1 k  .  .  .',
  '.  .  k  b4 b3 b3 b3 b2 b2 b2 b1 b1 b1 k  .  .',
  '.  k  b4 b3 b3 b4 b4 b3 b2 b2 b1 b1 b1 b1 k  .',
  '.  k  b3 b3 b4 w  b4 b3 b2 b2 b1 b1 b1 b1 k  .',
  '.  k  b3 b2 b3 b4 b3 b2 b2 b1 b1 b1 b1 b1 k  .',
  '.  k  b2 b2 b2 b3 b2 b2 b1 b1 b1 b2 b1 b1 k  .',
  '.  k  b2 b1 b2 b2 b2 b1 b1 b1 b2 b2 b1 b1 k  .',
  '.  .  k  b1 b1 b1 b1 b1 b1 b2 b2 b1 b1 k  .  .',
  '.  .  .  k  b1 b1 b1 b1 b2 b2 b1 b1 k  .  .  .',
  '.  .  .  .  k  b1 b1 b1 b1 b1 b1 k  .  .  .  .',
  '.  .  .  .  .  k  k  k  k  k  k  .  .  .  .  .',
  '.  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .',
  '.  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .',
]);

const CRIMSON_POTION_ROWS = parseRows([
  '.  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .',
  '.  .  .  .  .  .  .  .  .  k  k  k  k  k  k  .  .  .  .  .  .  .  .  .',
  '.  .  .  .  .  .  .  .  k  c2 c2 c2 c1 c1 c1 k  .  .  .  .  .  .  .  .',
  '.  .  .  .  .  .  .  .  k  c2 c2 c1 c1 c1 c1 k  .  .  .  .  .  .  .  .',
  '.  .  .  .  .  .  .  k  s2 s2 s2 s1 s1 s1 s1 s1 k  .  .  .  .  .  .  .',
  '.  .  .  .  .  .  .  k  k  s2 s1 s1 s1 d  k  k  k  .  .  .  .  .  .  .',
  '.  .  .  .  .  .  .  .  k  s2 s1 s1 s1 d  k  .  .  .  .  .  .  .  .  .',
  '.  .  .  .  .  .  .  .  k  s2 s1 s1 d  d  k  .  .  .  .  .  .  .  .  .',
  '.  .  .  .  .  .  .  k  s2 s1 s1 s1 d  d  d  k  .  .  .  .  .  .  .  .',
  '.  .  .  .  .  .  k  s2 s1 .  .  .  .  .  s1 d  k  .  .  .  .  .  .  .',
  '.  .  .  .  .  k  s2 w  .  .  .  .  .  .  .  s1 d  k  .  .  .  .  .  .',
  '.  .  .  .  k  s2 w  r3 r3 r3 r2 r2 r2 r2 r2 r1 d  d  k  .  .  .  .  .',
  '.  .  .  k  s2 w  r4 r3 r3 r2 r2 r2 r2 r2 r1 r1 r1 d  d  k  .  .  .  .',
  '.  .  .  k  s1 r4 w  r3 r2 r2 r2 r2 r2 r1 r1 r1 r1 r1 d  k  .  .  .  .',
  '.  .  .  k  s1 r3 r4 r3 r2 r2 r2 r2 r1 r1 r1 r1 r1 r1 d  k  .  .  .  .',
  '.  .  .  k  s1 r2 r3 r3 r2 r2 r2 r1 r1 r1 r1 r1 r2 r1 d  k  .  .  .  .',
  '.  .  .  k  s1 r2 r2 r2 r2 r2 r1 r1 r1 r1 r1 r2 r2 r1 d  k  .  .  .  .',
  '.  .  .  k  d  r1 r2 r2 r2 r1 r1 r1 r1 r1 r1 r1 r1 r1 d  k  .  .  .  .',
  '.  .  .  .  k  d  r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 d  k  .  .  .  .  .',
  '.  .  .  .  .  k  d  r1 r1 r1 r1 r1 r1 r1 r1 r1 d  k  .  .  .  .  .  .',
  '.  .  .  .  .  .  k  d  d  d  d  d  d  d  d  d  k  .  .  .  .  .  .  .',
  '.  .  .  .  .  .  .  k  k  k  k  k  k  k  k  k  .  .  .  .  .  .  .  .',
  '.  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .',
  '.  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .  .',
]);

export const SAMPLE_SPRITES: SampleSpriteMeta[] = [
  {
    id: 'emerald-slime',
    label: 'Emerald Slime (16×16)',
    width: 16,
    height: 16,
    description: '16×16 creature sprite with clean outline and specular highlight.',
  },
  {
    id: 'cobalt-gem',
    label: 'Cobalt Gem (16×16)',
    width: 16,
    height: 16,
    description: '16×16 faceted crystal with crisp diagonal edges for comparing algorithms.',
  },
  {
    id: 'crimson-potion',
    label: 'Crimson Potion (24×24)',
    width: 24,
    height: 24,
    description: '24×24 alchemist flask with diagonal glass neck and semi-empty interior.',
  },
];

export function generateSampleSprite(id: string): PixelBuffer {
  switch (id) {
    case 'emerald-slime':
      return buildFromRows(EMERALD_SLIME_ROWS);
    case 'cobalt-gem':
      return buildFromRows(COBALT_GEM_ROWS);
    case 'crimson-potion':
      return buildFromRows(CRIMSON_POTION_ROWS);
    default:
      return buildFromRows(EMERALD_SLIME_ROWS);
  }
}
