export interface DisplayTarget {
  name: string;
  width: number;
  height: number;
}

export const STANDARD_DISPLAYS: DisplayTarget[] = [
  { name: '720p HD', width: 1280, height: 720 },
  { name: '1080p Full HD', width: 1920, height: 1080 },
  { name: '1440p QHD', width: 2560, height: 1440 },
  { name: '4K UHD', width: 3840, height: 2160 },
];

export interface IntegerFitResult {
  targetName: string;
  targetWidth: number;
  targetHeight: number;
  maxIntegerScale: number;
  scaledWidth: number;
  scaledHeight: number;
  exactFit: boolean;
  remainderX: number;
  remainderY: number;
  fillPercent: number;
}

export function computeIntegerFits(srcWidth: number, srcHeight: number): IntegerFitResult[] {
  return STANDARD_DISPLAYS.map((target) => {
    const scaleX = Math.floor(target.width / srcWidth);
    const scaleY = Math.floor(target.height / srcHeight);
    const maxIntegerScale = Math.max(1, Math.min(scaleX, scaleY));
    const scaledWidth = srcWidth * maxIntegerScale;
    const scaledHeight = srcHeight * maxIntegerScale;
    const remainderX = target.width - scaledWidth;
    const remainderY = target.height - scaledHeight;
    const exactFit = remainderX === 0 && remainderY === 0;
    const fillPercent = Number(
      (((scaledWidth * scaledHeight) / (target.width * target.height)) * 100).toFixed(1)
    );
    return {
      targetName: target.name,
      targetWidth: target.width,
      targetHeight: target.height,
      maxIntegerScale,
      scaledWidth,
      scaledHeight,
      exactFit,
      remainderX,
      remainderY,
      fillPercent,
    };
  });
}

export function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

export function formatSimplifiedRatio(width: number, height: number): string {
  const divisor = gcd(width, height);
  return `${width / divisor}:${height / divisor}`;
}
