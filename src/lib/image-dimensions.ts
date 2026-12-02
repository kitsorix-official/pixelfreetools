export type ImageFormat = 'png' | 'gif' | 'bmp' | 'webp' | 'jpeg';

export interface ImageDimensions {
  format: ImageFormat;
  width: number;
  height: number;
}

function matches(bytes: Uint8Array, offset: number, signature: number[]): boolean {
  if (offset < 0 || offset + signature.length > bytes.length) return false;
  for (let i = 0; i < signature.length; i++) {
    if (bytes[offset + i] !== signature[i]) return false;
  }
  return true;
}

function ascii(bytes: Uint8Array, offset: number, length: number): string {
  let out = '';
  for (let i = 0; i < length; i++) {
    out += String.fromCharCode(bytes[offset + i] ?? 0);
  }
  return out;
}

function readUint24LE(view: DataView, offset: number): number {
  return (
    (view.getUint8(offset) ?? 0) |
    ((view.getUint8(offset + 1) ?? 0) << 8) |
    ((view.getUint8(offset + 2) ?? 0) << 16)
  );
}

function parsePng(bytes: Uint8Array, view: DataView): ImageDimensions | null {
  if (!matches(bytes, 0, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) return null;
  if (bytes.length < 24 || ascii(bytes, 12, 4) !== 'IHDR') return null;
  return {
    format: 'png',
    width: view.getUint32(16),
    height: view.getUint32(20),
  };
}

function parseGif(bytes: Uint8Array, view: DataView): ImageDimensions | null {
  if (bytes.length < 10) return null;
  if (ascii(bytes, 0, 3) !== 'GIF') return null;
  const version = ascii(bytes, 3, 3);
  if (version !== '87a' && version !== '89a') return null;
  return {
    format: 'gif',
    width: view.getUint16(6, true),
    height: view.getUint16(8, true),
  };
}

function parseBmp(bytes: Uint8Array, view: DataView): ImageDimensions | null {
  if (bytes.length < 18 || bytes[0] !== 0x42 || bytes[1] !== 0x4d) return null;
  const dibSize = view.getUint32(14, true);

  // BITMAPCOREHEADER uses 16-bit dimensions.
  if (dibSize === 12 && bytes.length >= 22) {
    return {
      format: 'bmp',
      width: view.getUint16(18, true),
      height: view.getUint16(20, true),
    };
  }

  // BITMAPINFOHEADER and newer use signed 32-bit dimensions; a negative height means top-down.
  if (dibSize >= 40 && bytes.length >= 26) {
    return {
      format: 'bmp',
      width: Math.abs(view.getInt32(18, true)),
      height: Math.abs(view.getInt32(22, true)),
    };
  }

  return null;
}

function parseWebp(bytes: Uint8Array, view: DataView): ImageDimensions | null {
  if (bytes.length < 30 || ascii(bytes, 0, 4) !== 'RIFF' || ascii(bytes, 8, 4) !== 'WEBP') {
    return null;
  }

  const chunk = ascii(bytes, 12, 4);

  if (chunk === 'VP8X') {
    return {
      format: 'webp',
      width: 1 + readUint24LE(view, 24),
      height: 1 + readUint24LE(view, 27),
    };
  }

  if (chunk === 'VP8 ') {
    if (bytes[23] !== 0x9d || bytes[24] !== 0x01 || bytes[25] !== 0x2a) return null;
    return {
      format: 'webp',
      width: view.getUint16(26, true) & 0x3fff,
      height: view.getUint16(28, true) & 0x3fff,
    };
  }

  if (chunk === 'VP8L') {
    if (bytes[20] !== 0x2f || bytes.length < 25) return null;
    const bits = view.getUint32(21, true);
    return {
      format: 'webp',
      width: (bits & 0x3fff) + 1,
      height: ((bits >>> 14) & 0x3fff) + 1,
    };
  }

  return null;
}

function parseJpeg(bytes: Uint8Array, view: DataView): ImageDimensions | null {
  if (bytes.length < 4 || bytes[0] !== 0xff || bytes[1] !== 0xd8) return null;

  let offset = 2;
  while (offset + 4 <= bytes.length) {
    if (bytes[offset] !== 0xff) {
      offset++;
      continue;
    }

    let marker = bytes[offset + 1] ?? 0;
    while (marker === 0xff && offset + 2 < bytes.length) {
      offset++;
      marker = bytes[offset + 1] ?? 0;
    }

    // Standalone and restart markers carry no length field.
    if (marker === 0x01 || marker === 0xd8 || marker === 0xd9) {
      offset += 2;
      continue;
    }
    if (marker >= 0xd0 && marker <= 0xd7) {
      offset += 2;
      continue;
    }

    // Start of scan: no SOF marker appeared before the image data.
    if (marker === 0xda || marker === 0x00) break;

    if (offset + 4 > bytes.length) break;
    const length = view.getUint16(offset + 2);
    if (length < 2) break;

    const isStartOfFrame =
      marker >= 0xc0 &&
      marker <= 0xcf &&
      marker !== 0xc4 &&
      marker !== 0xc8 &&
      marker !== 0xcc;

    if (isStartOfFrame) {
      if (offset + 9 > bytes.length) return null;
      return {
        format: 'jpeg',
        height: view.getUint16(offset + 5),
        width: view.getUint16(offset + 7),
      };
    }

    offset += 2 + length;
  }

  return null;
}

/**
 * Reads image dimensions from file headers without decoding pixel data.
 * Returns null for unsupported or malformed formats so callers can reject
 * the file before handing it to the browser image decoder.
 */
export function readImageDimensions(buffer: ArrayBuffer): ImageDimensions | null {
  try {
    const bytes = new Uint8Array(buffer);
    if (bytes.length < 2) return null;
    const view = new DataView(buffer);

    return (
      parsePng(bytes, view) ??
      parseGif(bytes, view) ??
      parseBmp(bytes, view) ??
      parseWebp(bytes, view) ??
      parseJpeg(bytes, view)
    );
  } catch {
    return null;
  }
}
