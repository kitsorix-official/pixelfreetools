import { describe, expect, it } from 'vitest';
import { readImageDimensions } from '../src/lib/image-dimensions';

function bytes(length: number): { buffer: ArrayBuffer; buf: Uint8Array; view: DataView } {
  const buffer = new ArrayBuffer(length);
  return { buffer, buf: new Uint8Array(buffer), view: new DataView(buffer) };
}

function writeAscii(buf: Uint8Array, offset: number, value: string): void {
  for (let i = 0; i < value.length; i++) {
    buf[offset + i] = value.charCodeAt(i);
  }
}

function png(width: number, height: number): ArrayBuffer {
  const { buffer, buf, view } = bytes(33);
  buf.set([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a], 0);
  view.setUint32(8, 13);
  writeAscii(buf, 12, 'IHDR');
  view.setUint32(16, width);
  view.setUint32(20, height);
  return buffer;
}

function gif(width: number, height: number, version = '89a'): ArrayBuffer {
  const { buffer, buf, view } = bytes(13);
  writeAscii(buf, 0, `GIF${version}`);
  view.setUint16(6, width, true);
  view.setUint16(8, height, true);
  return buffer;
}

function bmp(width: number, height: number, dibSize = 40): ArrayBuffer {
  const { buffer, buf, view } = bytes(30);
  buf[0] = 0x42;
  buf[1] = 0x4d;
  view.setUint32(14, dibSize, true);
  if (dibSize === 12) {
    view.setUint16(18, width, true);
    view.setUint16(20, height, true);
  } else {
    view.setInt32(18, width, true);
    view.setInt32(22, height, true);
  }
  return buffer;
}

function webpVp8x(width: number, height: number): ArrayBuffer {
  const { buffer, buf, view } = bytes(30);
  writeAscii(buf, 0, 'RIFF');
  writeAscii(buf, 8, 'WEBP');
  writeAscii(buf, 12, 'VP8X');
  // 24-bit little-endian dimensions are stored as size minus one.
  const w = width - 1;
  const h = height - 1;
  view.setUint8(24, w & 0xff);
  view.setUint8(25, (w >> 8) & 0xff);
  view.setUint8(26, (w >> 16) & 0xff);
  view.setUint8(27, h & 0xff);
  view.setUint8(28, (h >> 8) & 0xff);
  view.setUint8(29, (h >> 16) & 0xff);
  return buffer;
}

function webpVp8l(width: number, height: number): ArrayBuffer {
  const { buffer, buf, view } = bytes(30);
  writeAscii(buf, 0, 'RIFF');
  writeAscii(buf, 8, 'WEBP');
  writeAscii(buf, 12, 'VP8L');
  buf[20] = 0x2f;
  const bits = (width - 1) | ((height - 1) << 14);
  view.setUint32(21, bits, true);
  return buffer;
}

function jpeg(width: number, height: number): ArrayBuffer {
  const { buffer, buf, view } = bytes(12);
  buf[0] = 0xff;
  buf[1] = 0xd8;
  buf[2] = 0xff;
  buf[3] = 0xc0;
  view.setUint16(4, 17);
  view.setUint8(6, 8);
  view.setUint16(7, height);
  view.setUint16(9, width);
  return buffer;
}

describe('readImageDimensions', () => {
  it('reads PNG dimensions from IHDR', () => {
    expect(readImageDimensions(png(64, 32))).toEqual({ format: 'png', width: 64, height: 32 });
  });

  it('reads GIF87a and GIF89a dimensions', () => {
    expect(readImageDimensions(gif(16, 24))).toEqual({ format: 'gif', width: 16, height: 24 });
    expect(readImageDimensions(gif(16, 24, '87a'))).toEqual({ format: 'gif', width: 16, height: 24 });
  });

  it('reads BMP dimensions from both core and info headers', () => {
    expect(readImageDimensions(bmp(48, 32))).toEqual({ format: 'bmp', width: 48, height: 32 });
    expect(readImageDimensions(bmp(48, 32, 12))).toEqual({ format: 'bmp', width: 48, height: 32 });
  });

  it('treats negative BMP height (top-down) as a positive height', () => {
    expect(readImageDimensions(bmp(48, -32))).toEqual({ format: 'bmp', width: 48, height: 32 });
  });

  it('reads WebP VP8X dimensions', () => {
    expect(readImageDimensions(webpVp8x(300, 200))).toEqual({ format: 'webp', width: 300, height: 200 });
  });

  it('reads WebP VP8L dimensions', () => {
    expect(readImageDimensions(webpVp8l(300, 200))).toEqual({ format: 'webp', width: 300, height: 200 });
  });

  it('reads JPEG dimensions from a start-of-frame marker', () => {
    expect(readImageDimensions(jpeg(120, 80))).toEqual({ format: 'jpeg', width: 120, height: 80 });
  });

  it('returns null for empty, truncated, or unknown data', () => {
    expect(readImageDimensions(new ArrayBuffer(0))).toBeNull();
    expect(readImageDimensions(new ArrayBuffer(1))).toBeNull();
    expect(readImageDimensions(new TextEncoder().encode('not an image at all').buffer)).toBeNull();
  });

  it('returns null for malformed headers', () => {
    const brokenPng = new Uint8Array(png(64, 32));
    writeAscii(brokenPng, 12, 'NOPE');
    expect(readImageDimensions(brokenPng.buffer)).toBeNull();

    const brokenGif = new Uint8Array(gif(16, 24));
    writeAscii(brokenGif, 3, '90a');
    expect(readImageDimensions(brokenGif.buffer)).toBeNull();

    const brokenWebp = new Uint8Array(webpVp8x(300, 200));
    writeAscii(brokenWebp, 12, 'NOPE');
    expect(readImageDimensions(brokenWebp.buffer)).toBeNull();

    expect(readImageDimensions(new Uint8Array([0xff, 0xd8, 0x00, 0x00]).buffer)).toBeNull();
  });

  it('does not throw on hostile buffers', () => {
    const { buffer, buf, view } = bytes(4);
    buf[0] = 0xff;
    buf[1] = 0xd8;
    view.setUint16(2, 0xffff);
    expect(() => readImageDimensions(buffer)).not.toThrow();
  });
});
