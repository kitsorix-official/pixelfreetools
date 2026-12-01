import { scalePixelBuffer, type ScaleOptions } from '../lib/pixel-math';

interface WorkerRequest {
  id: number;
  width: number;
  height: number;
  buffer: ArrayBuffer;
  options: ScaleOptions;
}

self.onmessage = (event: MessageEvent<WorkerRequest>) => {
  const { id, width, height, buffer, options } = event.data;
  try {
    const result = scalePixelBuffer(
      {
        width,
        height,
        data: new Uint8ClampedArray(buffer),
      },
      options
    );
    const outBuffer = result.data.buffer;
    self.postMessage(
      {
        id,
        ok: true,
        width: result.width,
        height: result.height,
        buffer: outBuffer,
      },
      { transfer: [outBuffer] }
    );
  } catch (err) {
    self.postMessage({
      id,
      ok: false,
      error: err instanceof Error ? err.message : 'Scaling failed.',
    });
  }
};
