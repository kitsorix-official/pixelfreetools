import { describe, expect, it } from 'vitest';
import {
  extractPaletteInfo,
  MAX_OUTPUT_DIMENSION,
  scalePixelBuffer,
  type PixelBuffer,
} from '../src/lib/pixel-math';
import { generateSampleSprite } from '../src/lib/sample-sprites';
import { computeIntegerFits } from '../src/lib/resolution-math';

function makeSolidBuffer(width: number, height: number, rgba: [number, number, number, number]): PixelBuffer {
  const data = new Uint8ClampedArray(width * height * 4);
  for (let i = 0; i < data.length; i += 4) {
    data[i] = rgba[0];
    data[i + 1] = rgba[1];
    data[i + 2] = rgba[2];
    data[i + 3] = rgba[3];
  }
  return { width, height, data };
}

function makeDiagonalSprite(): PixelBuffer {
  // 4x4 sprite with transparent background (0,0,0,0) and a diagonal line of cyan
  const w = 4;
  const h = 4;
  const data = new Uint8ClampedArray(w * h * 4);
  const coords: [number, number][] = [
    [0, 3],
    [1, 2],
    [2, 1],
    [3, 0],
    [1, 3],
    [2, 2],
    [3, 1],
  ];
  for (const [x, y] of coords) {
    const idx = (y * w + x) * 4;
    data[idx] = 34;
    data[idx + 1] = 211;
    data[idx + 2] = 238;
    data[idx + 3] = 255;
  }
  return { width: w, height: h, data };
}

function collectRgbaSet(buf: PixelBuffer): Set<string> {
  const set = new Set<string>();
  for (let i = 0; i < buf.data.length; i += 4) {
    set.add(`${buf.data[i]},${buf.data[i + 1]},${buf.data[i + 2]},${buf.data[i + 3]}`);
  }
  return set;
}

describe('pixel-math scaling engine', () => {
  it('Nearest-Neighbor produces exact dimensions and lossless RGBA fidelity', () => {
    const src = generateSampleSprite('emerald-slime');
    const out4x = scalePixelBuffer(src, { algorithm: 'nearest', scale: 4 });
    expect(out4x.width).toBe(64);
    expect(out4x.height).toBe(64);

    // Every 4x4 block must match the source pixel identically
    for (let sy = 0; sy < src.height; sy++) {
      for (let sx = 0; sx < src.width; sx++) {
        const sIdx = (sy * src.width + sx) * 4;
        for (let dy = 0; dy < 4; dy++) {
          for (let dx = 0; dx < 4; dx++) {
            const dIdx = ((sy * 4 + dy) * out4x.width + (sx * 4 + dx)) * 4;
            expect(out4x.data[dIdx]).toBe(src.data[sIdx]);
            expect(out4x.data[dIdx + 1]).toBe(src.data[sIdx + 1]);
            expect(out4x.data[dIdx + 2]).toBe(src.data[sIdx + 2]);
            expect(out4x.data[dIdx + 3]).toBe(src.data[sIdx + 3]);
          }
        }
      }
    }
  });

  it('Nearest-Neighbor preserves alpha=0 on transparent borders and custom dimensions', () => {
    const src = generateSampleSprite('crimson-potion');
    const outCustom = scalePixelBuffer(src, {
      algorithm: 'nearest',
      targetWidth: 72,
      targetHeight: 72,
    });
    expect(outCustom.width).toBe(72);
    expect(outCustom.height).toBe(72);
    // Top-left corner of crimson-potion is transparent (alpha=0)
    expect(outCustom.data[3]).toBe(0);
    // Palette colors remain lossless
    const srcColors = collectRgbaSet(src);
    const outColors = collectRgbaSet(outCustom);
    for (const c of outColors) {
      expect(srcColors.has(c)).toBe(true);
    }
  });

  it('Scale2x (EPX) produces exact 2x, 4x, and 8x dimensions with zero new colors and alpha=0 preservation', () => {
    const src = makeDiagonalSprite();
    const srcColors = collectRgbaSet(src);

    for (const factor of [2, 4, 8]) {
      const out = scalePixelBuffer(src, { algorithm: 'scale2x', scale: factor });
      expect(out.width).toBe(src.width * factor);
      expect(out.height).toBe(src.height * factor);

      const outColors = collectRgbaSet(out);
      for (const c of outColors) {
        expect(srcColors.has(c)).toBe(true);
      }

      // Top-left corner (0,0) in makeDiagonalSprite is isolated transparent
      expect(out.data[3]).toBe(0);
    }

    // Transparent buffer remains 100% alpha=0
    const empty = makeSolidBuffer(8, 8, [0, 0, 0, 0]);
    const scaledEmpty = scalePixelBuffer(empty, { algorithm: 'scale2x', scale: 2 });
    for (let i = 3; i < scaledEmpty.data.length; i += 4) {
      expect(scaledEmpty.data[i]).toBe(0);
    }
  });

  it('Scale3x produces exact 3x and 9x dimensions with zero new colors and alpha=0 preservation', () => {
    const src = generateSampleSprite('cobalt-gem');
    const srcColors = collectRgbaSet(src);

    for (const factor of [3, 9]) {
      const out = scalePixelBuffer(src, { algorithm: 'scale3x', scale: factor });
      expect(out.width).toBe(src.width * factor);
      expect(out.height).toBe(src.height * factor);

      const outColors = collectRgbaSet(out);
      for (const c of outColors) {
        expect(srcColors.has(c)).toBe(true);
      }
      // Corner pixel (0,0) is transparent
      expect(out.data[3]).toBe(0);
    }

    const empty = makeSolidBuffer(6, 6, [0, 0, 0, 0]);
    const scaledEmpty = scalePixelBuffer(empty, { algorithm: 'scale3x', scale: 3 });
    for (let i = 3; i < scaledEmpty.data.length; i += 4) {
      expect(scaledEmpty.data[i]).toBe(0);
    }
  });

  it('Eagle 2x produces exact 2x and 4x dimensions with zero new colors and alpha=0 preservation', () => {
    const src = generateSampleSprite('emerald-slime');
    const srcColors = collectRgbaSet(src);

    for (const factor of [2, 4]) {
      const out = scalePixelBuffer(src, { algorithm: 'eagle', scale: factor });
      expect(out.width).toBe(src.width * factor);
      expect(out.height).toBe(src.height * factor);

      const outColors = collectRgbaSet(out);
      for (const c of outColors) {
        expect(srcColors.has(c)).toBe(true);
      }
      expect(out.data[3]).toBe(0);
    }

    const empty = makeSolidBuffer(6, 6, [0, 0, 0, 0]);
    const scaledEmpty = scalePixelBuffer(empty, { algorithm: 'eagle', scale: 2 });
    for (let i = 3; i < scaledEmpty.data.length; i += 4) {
      expect(scaledEmpty.data[i]).toBe(0);
    }
  });

  it('Enforces MAX_OUTPUT_DIMENSION safety cap', () => {
    const big = makeSolidBuffer(2048, 2048, [16, 185, 129, 255]);
    expect(() =>
      scalePixelBuffer(big, { algorithm: 'nearest', scale: 5 })
    ).toThrow(/exceed maximum safety limit/);
    expect(MAX_OUTPUT_DIMENSION).toBe(8192);
  });

  it('Extracts accurate unique color counts and hex swatches', () => {
    const src = generateSampleSprite('cobalt-gem');
    const info = extractPaletteInfo(src);
    expect(info.hasTransparency).toBe(true);
    expect(info.uniqueColors).toBeGreaterThanOrEqual(5);
    expect(info.swatches[0]).toMatch(/^#[0-9A-F]{6}$/);
  });

  it('Computes exact integer fits for 320x180 and 480x270 to 1080p/4K', () => {
    const fits320 = computeIntegerFits(320, 180);
    const fhd320 = fits320.find((f) => f.targetWidth === 1920);
    expect(fhd320?.maxIntegerScale).toBe(6);
    expect(fhd320?.exactFit).toBe(true);

    const fits480 = computeIntegerFits(480, 270);
    const uhd480 = fits480.find((f) => f.targetWidth === 3840);
    expect(uhd480?.maxIntegerScale).toBe(8);
    expect(uhd480?.exactFit).toBe(true);
  });
});
