export type ScalingAlgorithm = 'nearest' | 'scale2x' | 'scale3x' | 'eagle';

export const MAX_OUTPUT_DIMENSION = 8192;

export interface PixelBuffer {
  width: number;
  height: number;
  data: Uint8ClampedArray;
}

export interface ScaleOptions {
  algorithm: ScalingAlgorithm;
  scale?: number;
  targetWidth?: number;
  targetHeight?: number;
}

export interface PaletteInfo {
  uniqueColors: number;
  hasTransparency: boolean;
  swatches: string[];
}

function pixelsMatch(a: number, b: number): boolean {
  const alphaA = (a >>> 24) & 0xff;
  const alphaB = (b >>> 24) & 0xff;
  if (alphaA === 0 && alphaB === 0) return true;
  return a === b;
}

function clampCoord(val: number, max: number): number {
  if (val < 0) return 0;
  if (val >= max) return max - 1;
  return val;
}

function getPixel(src: Uint32Array, width: number, height: number, x: number, y: number): number {
  const cx = clampCoord(x, width);
  const cy = clampCoord(y, height);
  return src[cy * width + cx];
}

function assertValidDimensions(width: number, height: number): void {
  if (!Number.isInteger(width) || !Number.isInteger(height) || width <= 0 || height <= 0) {
    throw new Error(`Invalid dimensions: ${width}x${height}`);
  }
  if (width > MAX_OUTPUT_DIMENSION || height > MAX_OUTPUT_DIMENSION) {
    throw new Error(
      `Output dimensions ${width}x${height} exceed maximum safety limit of ${MAX_OUTPUT_DIMENSION}x${MAX_OUTPUT_DIMENSION}.`
    );
  }
}

export function scaleNearestNeighbor(
  src: PixelBuffer,
  targetWidth: number,
  targetHeight: number
): PixelBuffer {
  assertValidDimensions(src.width, src.height);
  assertValidDimensions(targetWidth, targetHeight);

  const srcView = new Uint32Array(src.data.buffer, src.data.byteOffset, src.width * src.height);
  const dstBytes = new Uint8ClampedArray(targetWidth * targetHeight * 4);
  const dstView = new Uint32Array(dstBytes.buffer);

  const srcW = src.width;
  const srcH = src.height;

  for (let y = 0; y < targetHeight; y++) {
    const srcY = Math.floor((y * srcH) / targetHeight);
    const srcRowOffset = srcY * srcW;
    const dstRowOffset = y * targetWidth;
    for (let x = 0; x < targetWidth; x++) {
      const srcX = Math.floor((x * srcW) / targetWidth);
      dstView[dstRowOffset + x] = srcView[srcRowOffset + srcX];
    }
  }

  return {
    width: targetWidth,
    height: targetHeight,
    data: dstBytes,
  };
}

function scale2xPass(src: PixelBuffer): PixelBuffer {
  const dstW = src.width * 2;
  const dstH = src.height * 2;
  assertValidDimensions(dstW, dstH);

  const srcView = new Uint32Array(src.data.buffer, src.data.byteOffset, src.width * src.height);
  const dstBytes = new Uint8ClampedArray(dstW * dstH * 4);
  const dstView = new Uint32Array(dstBytes.buffer);

  const w = src.width;
  const h = src.height;

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const p = srcView[y * w + x];
      const a = getPixel(srcView, w, h, x, y - 1);
      const b = getPixel(srcView, w, h, x + 1, y);
      const c = getPixel(srcView, w, h, x - 1, y);
      const d = getPixel(srcView, w, h, x, y + 1);

      let e0 = p;
      let e1 = p;
      let e2 = p;
      let e3 = p;

      if (!pixelsMatch(c, b) && !pixelsMatch(a, d)) {
        e0 = pixelsMatch(a, c) ? a : p;
        e1 = pixelsMatch(a, b) ? b : p;
        e2 = pixelsMatch(d, c) ? c : p;
        e3 = pixelsMatch(d, b) ? d : p;
      }

      const outY = y * 2;
      const outX = x * 2;
      dstView[outY * dstW + outX] = e0;
      dstView[outY * dstW + outX + 1] = e1;
      dstView[(outY + 1) * dstW + outX] = e2;
      dstView[(outY + 1) * dstW + outX + 1] = e3;
    }
  }

  return { width: dstW, height: dstH, data: dstBytes };
}

function scale3xPass(src: PixelBuffer): PixelBuffer {
  const dstW = src.width * 3;
  const dstH = src.height * 3;
  assertValidDimensions(dstW, dstH);

  const srcView = new Uint32Array(src.data.buffer, src.data.byteOffset, src.width * src.height);
  const dstBytes = new Uint8ClampedArray(dstW * dstH * 4);
  const dstView = new Uint32Array(dstBytes.buffer);

  const w = src.width;
  const h = src.height;

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const a = getPixel(srcView, w, h, x - 1, y - 1);
      const b = getPixel(srcView, w, h, x, y - 1);
      const c = getPixel(srcView, w, h, x + 1, y - 1);
      const d = getPixel(srcView, w, h, x - 1, y);
      const e = srcView[y * w + x];
      const f = getPixel(srcView, w, h, x + 1, y);
      const g = getPixel(srcView, w, h, x - 1, y + 1);
      const hPx = getPixel(srcView, w, h, x, y + 1);
      const i = getPixel(srcView, w, h, x + 1, y + 1);

      let e0 = e;
      let e1 = e;
      let e2 = e;
      let e3 = e;
      const e4 = e;
      let e5 = e;
      let e6 = e;
      let e7 = e;
      let e8 = e;

      if (!pixelsMatch(b, hPx) && !pixelsMatch(d, f)) {
        const db = pixelsMatch(d, b);
        const bf = pixelsMatch(b, f);
        const dh = pixelsMatch(d, hPx);
        const hf = pixelsMatch(hPx, f);

        e0 = db ? d : e;
        e1 = (db && !pixelsMatch(e, c)) || (bf && !pixelsMatch(e, a)) ? b : e;
        e2 = bf ? f : e;
        e3 = (db && !pixelsMatch(e, g)) || (dh && !pixelsMatch(e, a)) ? d : e;
        e5 = (bf && !pixelsMatch(e, i)) || (hf && !pixelsMatch(e, c)) ? f : e;
        e6 = dh ? d : e;
        e7 = (dh && !pixelsMatch(e, i)) || (hf && !pixelsMatch(e, g)) ? hPx : e;
        e8 = hf ? f : e;
      }

      const outY = y * 3;
      const outX = x * 3;
      const r0 = outY * dstW + outX;
      const r1 = (outY + 1) * dstW + outX;
      const r2 = (outY + 2) * dstW + outX;

      dstView[r0] = e0;
      dstView[r0 + 1] = e1;
      dstView[r0 + 2] = e2;
      dstView[r1] = e3;
      dstView[r1 + 1] = e4;
      dstView[r1 + 2] = e5;
      dstView[r2] = e6;
      dstView[r2 + 1] = e7;
      dstView[r2 + 2] = e8;
    }
  }

  return { width: dstW, height: dstH, data: dstBytes };
}

function eagle2xPass(src: PixelBuffer): PixelBuffer {
  const dstW = src.width * 2;
  const dstH = src.height * 2;
  assertValidDimensions(dstW, dstH);

  const srcView = new Uint32Array(src.data.buffer, src.data.byteOffset, src.width * src.height);
  const dstBytes = new Uint8ClampedArray(dstW * dstH * 4);
  const dstView = new Uint32Array(dstBytes.buffer);

  const w = src.width;
  const h = src.height;

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const s = getPixel(srcView, w, h, x - 1, y - 1);
      const t = getPixel(srcView, w, h, x, y - 1);
      const u = getPixel(srcView, w, h, x + 1, y - 1);
      const v = getPixel(srcView, w, h, x - 1, y);
      const c = srcView[y * w + x];
      const wPx = getPixel(srcView, w, h, x + 1, y);
      const xPx = getPixel(srcView, w, h, x - 1, y + 1);
      const yPx = getPixel(srcView, w, h, x, y + 1);
      const z = getPixel(srcView, w, h, x + 1, y + 1);

      const e0 = pixelsMatch(v, s) && pixelsMatch(s, t) ? s : c;
      const e1 = pixelsMatch(t, u) && pixelsMatch(u, wPx) ? u : c;
      const e2 = pixelsMatch(v, xPx) && pixelsMatch(xPx, yPx) ? xPx : c;
      const e3 = pixelsMatch(wPx, z) && pixelsMatch(z, yPx) ? z : c;

      const outY = y * 2;
      const outX = x * 2;
      dstView[outY * dstW + outX] = e0;
      dstView[outY * dstW + outX + 1] = e1;
      dstView[(outY + 1) * dstW + outX] = e2;
      dstView[(outY + 1) * dstW + outX + 1] = e3;
    }
  }

  return { width: dstW, height: dstH, data: dstBytes };
}

export function scalePixelBuffer(src: PixelBuffer, options: ScaleOptions): PixelBuffer {
  assertValidDimensions(src.width, src.height);
  const expectedLength = src.width * src.height * 4;
  if (src.data.length !== expectedLength) {
    throw new Error(`Invalid buffer byte length: expected ${expectedLength}, got ${src.data.length}`);
  }

  const { algorithm } = options;

  if (algorithm === 'nearest') {
    const scale = options.scale ?? 4;
    const targetW = options.targetWidth ?? src.width * scale;
    const targetH = options.targetHeight ?? src.height * scale;
    return scaleNearestNeighbor(src, targetW, targetH);
  }

  if (algorithm === 'scale2x') {
    const scale = options.scale ?? 2;
    const passes = scale === 8 ? 3 : scale === 4 ? 2 : scale === 2 ? 1 : 0;
    if (passes === 0) {
      throw new Error(`Scale2x (EPX) supports 2x, 4x, or 8x (received ${scale}x).`);
    }
    let current = src;
    for (let i = 0; i < passes; i++) {
      current = scale2xPass(current);
    }
    return current;
  }

  if (algorithm === 'scale3x') {
    const scale = options.scale ?? 3;
    const passes = scale === 9 ? 2 : scale === 3 ? 1 : 0;
    if (passes === 0) {
      throw new Error(`Scale3x supports 3x or 9x (received ${scale}x).`);
    }
    let current = src;
    for (let i = 0; i < passes; i++) {
      current = scale3xPass(current);
    }
    return current;
  }

  if (algorithm === 'eagle') {
    const scale = options.scale ?? 2;
    const passes = scale === 4 ? 2 : scale === 2 ? 1 : 0;
    if (passes === 0) {
      throw new Error(`Eagle 2x supports 2x or 4x (received ${scale}x).`);
    }
    let current = src;
    for (let i = 0; i < passes; i++) {
      current = eagle2xPass(current);
    }
    return current;
  }

  throw new Error(`Unsupported scaling algorithm: ${String(algorithm)}`);
}

export function extractPaletteInfo(buf: PixelBuffer, maxSwatches = 48): PaletteInfo {
  const counts = new Map<string, number>();
  let hasTransparency = false;
  const data = buf.data;

  for (let i = 0; i < data.length; i += 4) {
    const a = data[i + 3];
    if (a === 0) {
      hasTransparency = true;
      continue;
    }
    if (a < 255) {
      hasTransparency = true;
    }
    const hex =
      '#' +
      data[i].toString(16).padStart(2, '0').toUpperCase() +
      data[i + 1].toString(16).padStart(2, '0').toUpperCase() +
      data[i + 2].toString(16).padStart(2, '0').toUpperCase();
    counts.set(hex, (counts.get(hex) ?? 0) + 1);
  }

  const sorted = [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, maxSwatches)
    .map(([hex]) => hex);

  return {
    uniqueColors: counts.size,
    hasTransparency,
    swatches: sorted,
  };
}
