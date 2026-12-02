import {
  extractPaletteInfo,
  MAX_OUTPUT_DIMENSION,
  scalePixelBuffer,
  type PixelBuffer,
  type ScaleOptions,
  type ScalingAlgorithm,
} from '@/lib/pixel-math';
import { readImageDimensions } from '@/lib/image-dimensions';
import { generateSampleSprite } from '@/lib/sample-sprites';

interface AppState {
  source: PixelBuffer;
  output: PixelBuffer | null;
  sourceName: string;
  algorithm: ScalingAlgorithm;
  scale: number;
  customWidth: number | null;
  customHeight: number | null;
  viewMode: 'split' | 'side';
  zoom: 'fit' | number;
  showGrid: boolean;
  backdrop: 'checker-dark' | 'checker-light' | 'solid-dark' | 'solid-white';
  splitPercent: number;
}

const ALGO_SCALES: Record<ScalingAlgorithm, number[]> = {
  nearest: [2, 3, 4, 6, 8, 12, 16],
  scale2x: [2, 4, 8],
  scale3x: [3, 9],
  eagle: [2, 4],
};

const MAX_INPUT_FILE_BYTES = 25 * 1024 * 1024;

/** Keeps download filenames predictable even when the source name is hostile. */
function sanitizeFileName(name: string): string {
  const cleaned = name
    .normalize('NFKD')
    .replace(/[^\w.-]+/g, '-')
    .replace(/^[.-]+|[.-]+$/g, '')
    .slice(0, 80);
  return cleaned || 'sprite';
}

function generateCalibrationSprite(width: number, height: number): PixelBuffer {
  const safeW = Math.min(Math.max(1, width), 1024);
  const safeH = Math.min(Math.max(1, height), 1024);
  const data = new Uint8ClampedArray(safeW * safeH * 4);

  for (let y = 0; y < safeH; y++) {
    for (let x = 0; x < safeW; x++) {
      const idx = (y * safeW + x) * 4;
      const isBorder = x === 0 || y === 0 || x === safeW - 1 || y === safeH - 1;
      const isDiag =
        Math.abs(x * safeH - y * safeW) < Math.max(safeW, safeH) ||
        Math.abs((safeW - 1 - x) * safeH - y * safeW) < Math.max(safeW, safeH);
      const isCenter =
        Math.abs(x - Math.floor(safeW / 2)) <= 1 || Math.abs(y - Math.floor(safeH / 2)) <= 1;

      if (isBorder) {
        data[idx] = 34;
        data[idx + 1] = 211;
        data[idx + 2] = 238;
        data[idx + 3] = 255;
      } else if (isCenter) {
        data[idx] = 16;
        data[idx + 1] = 185;
        data[idx + 2] = 129;
        data[idx + 3] = 255;
      } else if (isDiag) {
        data[idx] = 248;
        data[idx + 1] = 250;
        data[idx + 2] = 252;
        data[idx + 3] = 255;
      } else if (((x >> 2) + (y >> 2)) % 2 === 0) {
        data[idx] = 15;
        data[idx + 1] = 23;
        data[idx + 2] = 42;
        data[idx + 3] = 255;
      } else {
        data[idx] = 30;
        data[idx + 1] = 41;
        data[idx + 2] = 59;
        data[idx + 3] = 255;
      }
    }
  }
  return { width: safeW, height: safeH, data };
}

function initScalerApp(): void {
  const root = document.getElementById('scaler-workspace');
  if (!root) return;

  const dropZone = document.getElementById('drop-zone') as HTMLElement;
  const fileInput = document.getElementById('file-input') as HTMLInputElement;
  const scaleButtonsWrap = document.getElementById('scale-buttons') as HTMLElement;
  const activeScaleBadge = document.getElementById('active-scale-badge') as HTMLElement;
  const customDimPanel = document.getElementById('custom-dim-panel') as HTMLElement;
  const customWInput = document.getElementById('custom-w') as HTMLInputElement;
  const customHInput = document.getElementById('custom-h') as HTMLInputElement;
  const aspectLockInput = document.getElementById('aspect-lock') as HTMLInputElement;
  const applyCustomBtn = document.getElementById('apply-custom-btn') as HTMLButtonElement;
  const snapIntegerBtn = document.getElementById('snap-integer-btn') as HTMLButtonElement;
  const statusEl = document.getElementById('scaler-status') as HTMLElement;

  const downloadPngBtn = document.getElementById('download-png-btn') as HTMLButtonElement;
  const downloadWebpBtn = document.getElementById('download-webp-btn') as HTMLButtonElement;
  const copyClipboardBtn = document.getElementById('copy-clipboard-btn') as HTMLButtonElement;

  const modeSliderBtn = document.getElementById('mode-slider-btn') as HTMLButtonElement;
  const modeSideBtn = document.getElementById('mode-side-btn') as HTMLButtonElement;
  const gridToggleBtn = document.getElementById('grid-toggle-btn') as HTMLButtonElement;
  const backdropSelect = document.getElementById('backdrop-select') as HTMLSelectElement;

  const splitStageWrap = document.getElementById('split-stage-wrap') as HTMLElement;
  const sideStageWrap = document.getElementById('side-stage-wrap') as HTMLElement;
  const splitStage = document.getElementById('split-stage') as HTMLElement;
  const splitFrame = document.getElementById('split-frame') as HTMLElement;
  const beforeClip = document.getElementById('before-clip') as HTMLElement;
  const splitDivider = document.getElementById('split-divider') as HTMLElement;
  const splitRange = document.getElementById('split-range') as HTMLInputElement;

  const beforeCanvas = document.getElementById('before-canvas') as HTMLCanvasElement;
  const afterCanvas = document.getElementById('after-canvas') as HTMLCanvasElement;
  const gridCanvas = document.getElementById('grid-overlay-canvas') as HTMLCanvasElement;
  const sideBeforeBox = document.getElementById('side-before-box') as HTMLElement;
  const sideAfterBox = document.getElementById('side-after-box') as HTMLElement;
  const sideBeforeCanvas = document.getElementById('side-before-canvas') as HTMLCanvasElement;
  const sideAfterCanvas = document.getElementById('side-after-canvas') as HTMLCanvasElement;

  const statInputSize = document.getElementById('stat-input-size') as HTMLElement;
  const statOutputSize = document.getElementById('stat-output-size') as HTMLElement;
  const statColors = document.getElementById('stat-colors') as HTMLElement;
  const statTime = document.getElementById('stat-time') as HTMLElement;
  const paletteSwatches = document.getElementById('palette-swatches') as HTMLElement;
  const swatchFeedback = document.getElementById('swatch-copy-feedback') as HTMLElement;

  const algoButtons = Array.from(document.querySelectorAll<HTMLButtonElement>('.algo-btn'));
  const zoomButtons = Array.from(document.querySelectorAll<HTMLButtonElement>('.zoom-btn'));
  const sampleButtons = Array.from(document.querySelectorAll<HTMLButtonElement>('.sample-btn'));

  let worker: Worker | null = null;
  let jobCounter = 0;

  try {
    worker = new Worker(new URL('../workers/scaler.worker.ts', import.meta.url), { type: 'module' });
  } catch {
    worker = null;
  }

  // Parse URL query params (?w=...&h=...&scale=...&algo=...)
  const params = new URLSearchParams(window.location.search);
  const paramAlgo = params.get('algo');
  const initialAlgo: ScalingAlgorithm =
    paramAlgo === 'scale2x' || paramAlgo === 'scale3x' || paramAlgo === 'eagle'
      ? paramAlgo
      : 'nearest';

  const validScales = ALGO_SCALES[initialAlgo];
  const paramScale = Number(params.get('scale'));
  const initialScale = validScales.includes(paramScale) ? paramScale : validScales[0];

  const paramW = Number(params.get('w'));
  const paramH = Number(params.get('h'));
  let initialSource: PixelBuffer;
  let initialName = 'emerald-slime';

  if (Number.isInteger(paramW) && Number.isInteger(paramH) && paramW > 0 && paramH > 0) {
    initialSource = generateCalibrationSprite(paramW, paramH);
    initialName = `preset-${initialSource.width}x${initialSource.height}`;
  } else {
    initialSource = generateSampleSprite('emerald-slime');
  }

  const state: AppState = {
    source: initialSource,
    output: null,
    sourceName: initialName,
    algorithm: initialAlgo,
    scale: initialScale,
    customWidth: null,
    customHeight: null,
    viewMode: 'split',
    zoom: 'fit',
    showGrid: false,
    backdrop: 'checker-dark',
    splitPercent: 50,
  };

  function showStatus(msg: string, isError = false): void {
    statusEl.textContent = msg;
    statusEl.classList.remove(
      'hidden',
      'border-rose-500/40',
      'bg-rose-500/10',
      'text-rose-200',
      'border-cyan-500/40',
      'bg-cyan-500/10',
      'text-cyan-200'
    );
    if (isError) {
      statusEl.classList.add('border-rose-500/40', 'bg-rose-500/10', 'text-rose-200');
    } else {
      statusEl.classList.add('border-cyan-500/40', 'bg-cyan-500/10', 'text-cyan-200');
    }
  }

  function clearStatus(): void {
    statusEl.classList.add('hidden');
  }

  function renderAlgorithmButtons(): void {
    for (const btn of algoButtons) {
      const algo = btn.dataset.algo as ScalingAlgorithm;
      const active = algo === state.algorithm;
      btn.classList.toggle('border-cyan-400', active);
      btn.classList.toggle('bg-cyan-500/15', active);
      btn.classList.toggle('text-cyan-200', active);
      btn.classList.toggle('border-slate-700', !active);
      btn.classList.toggle('bg-[#0B0F17]', !active);
      btn.classList.toggle('text-slate-200', !active);
    }
    customDimPanel.classList.toggle('hidden', state.algorithm !== 'nearest');
  }

  function renderScaleButtons(): void {
    const scales = ALGO_SCALES[state.algorithm];
    if (!scales.includes(state.scale) && state.customWidth === null) {
      state.scale = scales[0];
    }
    scaleButtonsWrap.replaceChildren();
    for (const s of scales) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = `${s}×`;
      btn.dataset.scale = String(s);
      const isActive = state.customWidth === null && state.scale === s;
      btn.className = isActive
        ? 'rounded-md border border-cyan-400 bg-cyan-500/15 px-2.5 py-1 font-mono text-xs font-bold text-cyan-200 cursor-pointer'
        : 'rounded-md border border-slate-700 bg-[#0B0F17] px-2.5 py-1 font-mono text-xs text-slate-300 hover:border-slate-500 cursor-pointer';
      btn.addEventListener('click', () => {
        state.scale = s;
        state.customWidth = null;
        state.customHeight = null;
        runScaleJob();
      });
      scaleButtonsWrap.appendChild(btn);
    }
    activeScaleBadge.textContent =
      state.customWidth !== null && state.customHeight !== null
        ? `${state.customWidth}×${state.customHeight}`
        : `${state.scale}×`;
  }

  function syncCustomInputs(): void {
    const targetW = state.customWidth ?? state.source.width * state.scale;
    const targetH = state.customHeight ?? state.source.height * state.scale;
    customWInput.value = String(targetW);
    customHInput.value = String(targetH);
  }

  function paintBufferToCanvas(canvas: HTMLCanvasElement, buf: PixelBuffer): void {
    canvas.width = buf.width;
    canvas.height = buf.height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const imgData = new ImageData(new Uint8ClampedArray(buf.data), buf.width, buf.height);
    ctx.putImageData(imgData, 0, 0);
  }

  function computeDisplayDimensions(outW: number, outH: number): { dispW: number; dispH: number } {
    if (state.zoom === 'fit') {
      const maxW = Math.max(240, splitStage.clientWidth - 28);
      const maxH = Math.max(240, splitStage.clientHeight - 28);
      const ratio = Math.min(maxW / outW, maxH / outH);
      return {
        dispW: Math.max(1, Math.round(outW * ratio)),
        dispH: Math.max(1, Math.round(outH * ratio)),
      };
    }
    return {
      dispW: Math.round(outW * state.zoom),
      dispH: Math.round(outH * state.zoom),
    };
  }

  function drawGridOverlay(dispW: number, dispH: number): void {
    if (!state.showGrid || !state.output) {
      gridCanvas.classList.add('hidden');
      return;
    }
    gridCanvas.classList.remove('hidden');
    gridCanvas.width = dispW;
    gridCanvas.height = dispH;
    const ctx = gridCanvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, dispW, dispH);

    const cols = state.source.width;
    const rows = state.source.height;
    const cellW = dispW / cols;
    const cellH = dispH / rows;
    if (cellW < 3 || cellH < 3) return;

    ctx.strokeStyle = 'rgba(34, 211, 238, 0.35)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let c = 1; c < cols; c++) {
      const x = Math.round(c * cellW) + 0.5;
      ctx.moveTo(x, 0);
      ctx.lineTo(x, dispH);
    }
    for (let r = 1; r < rows; r++) {
      const y = Math.round(r * cellH) + 0.5;
      ctx.moveTo(0, y);
      ctx.lineTo(dispW, y);
    }
    ctx.stroke();
  }

  function renderViewport(): void {
    if (!state.output) return;
    const out = state.output;
    const { dispW, dispH } = computeDisplayDimensions(out.width, out.height);

    // Split view canvases
    paintBufferToCanvas(afterCanvas, out);
    paintBufferToCanvas(beforeCanvas, state.source);

    splitFrame.style.width = `${dispW}px`;
    splitFrame.style.height = `${dispH}px`;
    afterCanvas.style.width = `${dispW}px`;
    afterCanvas.style.height = `${dispH}px`;
    beforeCanvas.style.width = `${dispW}px`;
    beforeCanvas.style.height = `${dispH}px`;

    // Side-by-side canvases
    paintBufferToCanvas(sideBeforeCanvas, state.source);
    paintBufferToCanvas(sideAfterCanvas, out);
    const sideW = Math.min(dispW, 340);
    const sideH = Math.round((sideW * out.height) / out.width);
    sideBeforeCanvas.style.width = `${sideW}px`;
    sideBeforeCanvas.style.height = `${sideH}px`;
    sideAfterCanvas.style.width = `${sideW}px`;
    sideAfterCanvas.style.height = `${sideH}px`;

    updateSplitSlider(state.splitPercent);
    drawGridOverlay(dispW, dispH);
  }

  function updateSplitSlider(pct: number): void {
    const clamped = Math.min(100, Math.max(0, pct));
    state.splitPercent = clamped;
    splitRange.value = String(clamped);
    beforeClip.style.clipPath = `inset(0 ${100 - clamped}% 0 0)`;
    splitDivider.style.left = `${clamped}%`;
  }

  function renderTelemetry(elapsedMs: number): void {
    if (!state.output) return;
    statInputSize.textContent = `${state.source.width}×${state.source.height}`;
    statOutputSize.textContent = `${state.output.width}×${state.output.height}`;
    statTime.textContent = `${elapsedMs.toFixed(1)} ms`;

    const info = extractPaletteInfo(state.output);
    statColors.textContent = `${info.uniqueColors}${info.hasTransparency ? ' + α' : ''}`;

    paletteSwatches.replaceChildren();
    for (const hex of info.swatches) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.title = `Copy ${hex}`;
      btn.ariaLabel = `Copy color ${hex}`;
      btn.className =
        'flex items-center gap-1.5 rounded border border-slate-700 bg-[#0B0F17] px-2 py-1 font-mono text-[11px] text-slate-300 hover:border-cyan-400 cursor-pointer';
      const swatch = document.createElement('span');
      swatch.className = 'h-3 w-3 rounded-sm border border-white/20';
      swatch.style.background = hex;
      const label = document.createElement('span');
      label.textContent = hex;
      btn.replaceChildren(swatch, label);
      btn.addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText(hex);
          swatchFeedback.textContent = `Copied ${hex}`;
          setTimeout(() => {
            if (swatchFeedback.textContent === `Copied ${hex}`) swatchFeedback.textContent = '';
          }, 1800);
        } catch {
          swatchFeedback.textContent = hex;
        }
      });
      paletteSwatches.appendChild(btn);
    }
  }

  async function runScaleJob(): Promise<void> {
    renderAlgorithmButtons();
    renderScaleButtons();
    syncCustomInputs();

    const targetW =
      state.algorithm === 'nearest' && state.customWidth !== null
        ? state.customWidth
        : state.source.width * state.scale;
    const targetH =
      state.algorithm === 'nearest' && state.customHeight !== null
        ? state.customHeight
        : state.source.height * state.scale;

    if (targetW > MAX_OUTPUT_DIMENSION || targetH > MAX_OUTPUT_DIMENSION) {
      showStatus(
        `Target ${targetW}×${targetH} exceeds the ${MAX_OUTPUT_DIMENSION}×${MAX_OUTPUT_DIMENSION} safety limit. Reduce scale or dimensions.`,
        true
      );
      return;
    }
    clearStatus();

    const options: ScaleOptions = {
      algorithm: state.algorithm,
      scale: state.scale,
      ...(state.algorithm === 'nearest' && state.customWidth !== null && state.customHeight !== null
        ? { targetWidth: state.customWidth, targetHeight: state.customHeight }
        : {}),
    };

    const currentJobId = ++jobCounter;
    const t0 = performance.now();

    const executeFallback = () => {
      try {
        const res = scalePixelBuffer(state.source, options);
        if (currentJobId !== jobCounter) return;
        state.output = res;
        renderViewport();
        renderTelemetry(performance.now() - t0);
      } catch (err) {
        showStatus(err instanceof Error ? err.message : 'Scaling failed.', true);
      }
    };

    if (!worker) {
      executeFallback();
      return;
    }

    try {
      const copy = new Uint8ClampedArray(state.source.data);
      const result = await new Promise<PixelBuffer>((resolve, reject) => {
        if (!worker) return reject(new Error('No worker'));
        const onMessage = (ev: MessageEvent) => {
          if (ev.data.id !== currentJobId) return;
          worker?.removeEventListener('message', onMessage);
          worker?.removeEventListener('error', onError);
          if (ev.data.ok) {
            resolve({
              width: ev.data.width,
              height: ev.data.height,
              data: new Uint8ClampedArray(ev.data.buffer),
            });
          } else {
            reject(new Error(ev.data.error || 'Worker scaling error'));
          }
        };
        const onError = () => {
          worker?.removeEventListener('message', onMessage);
          worker?.removeEventListener('error', onError);
          reject(new Error('Worker execution failed'));
        };
        worker.addEventListener('message', onMessage);
        worker.addEventListener('error', onError);
        worker.postMessage(
          {
            id: currentJobId,
            width: state.source.width,
            height: state.source.height,
            buffer: copy.buffer,
            options,
          },
          [copy.buffer]
        );
      });

      if (currentJobId !== jobCounter) return;
      state.output = result;
      renderViewport();
      renderTelemetry(performance.now() - t0);
    } catch {
      executeFallback();
    }
  }

  async function loadImageFromBlob(blob: Blob, name: string): Promise<void> {
    if (blob.size > MAX_INPUT_FILE_BYTES) {
      showStatus('Image file is too large. Choose a file under 25 MB.', true);
      return;
    }

    try {
      const buffer = await blob.arrayBuffer();
      const dimensions = readImageDimensions(buffer);
      if (!dimensions || dimensions.width < 1 || dimensions.height < 1) {
        showStatus('Unsupported or malformed image. Use PNG, WebP, GIF, BMP, or JPEG.', true);
        return;
      }
      if (
        dimensions.width > MAX_OUTPUT_DIMENSION ||
        dimensions.height > MAX_OUTPUT_DIMENSION
      ) {
        showStatus(
          `Source image ${dimensions.width}×${dimensions.height} exceeds the ${MAX_OUTPUT_DIMENSION}×${MAX_OUTPUT_DIMENSION} safety limit.`,
          true
        );
        return;
      }

      const bitmap = await createImageBitmap(blob);
      try {
        // Defense in depth: the header check above can be spoofed, so re-check
        // the decoder's reported dimensions before allocating any pixel buffers.
        if (bitmap.width > MAX_OUTPUT_DIMENSION || bitmap.height > MAX_OUTPUT_DIMENSION) {
          throw new Error(
            `Source image ${bitmap.width}×${bitmap.height} exceeds the ${MAX_OUTPUT_DIMENSION}×${MAX_OUTPUT_DIMENSION} safety limit.`
          );
        }

        const canvas = document.createElement('canvas');
        canvas.width = bitmap.width;
        canvas.height = bitmap.height;
        const ctx = canvas.getContext('2d');
        if (!ctx) throw new Error('Canvas 2D unavailable');
        ctx.drawImage(bitmap, 0, 0);
        const imgData = ctx.getImageData(0, 0, bitmap.width, bitmap.height);

        state.source = {
          width: imgData.width,
          height: imgData.height,
          data: imgData.data,
        };
        state.sourceName = sanitizeFileName(name.replace(/\.[^.]+$/, ''));
        state.customWidth = null;
        state.customHeight = null;
        await runScaleJob();
      } finally {
        bitmap.close();
      }
    } catch (err) {
      showStatus(
        err instanceof Error
          ? err.message
          : 'Could not decode image. Use PNG, WebP, GIF, BMP, or JPEG.',
        true
      );
    }
  }

  function exportCanvasBlob(mime: 'image/png' | 'image/webp'): Promise<Blob> {
    return new Promise((resolve, reject) => {
      if (!state.output) return reject(new Error('No scaled image'));
      const exportCanvas = document.createElement('canvas');
      paintBufferToCanvas(exportCanvas, state.output);
      exportCanvas.toBlob(
        (blob) => {
          if (!blob) return reject(new Error(`Failed to encode ${mime}`));
          resolve(blob);
        },
        mime,
        1.0
      );
    });
  }

  // Event Listeners
  dropZone.addEventListener('click', () => fileInput.click());
  dropZone.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      fileInput.click();
    }
  });
  dropZone.addEventListener('dragover', (e) => {
    e.preventDefault();
    dropZone.classList.add('border-cyan-400', 'bg-cyan-500/5');
  });
  dropZone.addEventListener('dragleave', () => {
    dropZone.classList.remove('border-cyan-400', 'bg-cyan-500/5');
  });
  dropZone.addEventListener('drop', (e) => {
    e.preventDefault();
    dropZone.classList.remove('border-cyan-400', 'bg-cyan-500/5');
    const file = e.dataTransfer?.files?.[0];
    if (file) loadImageFromBlob(file, file.name);
  });

  fileInput.addEventListener('change', () => {
    const file = fileInput.files?.[0];
    if (file) loadImageFromBlob(file, file.name);
  });

  window.addEventListener('paste', (e) => {
    const items = e.clipboardData?.items;
    if (!items) return;
    for (const item of items) {
      if (item.type.startsWith('image/')) {
        const blob = item.getAsFile();
        if (blob) {
          loadImageFromBlob(blob, 'pasted-sprite');
          break;
        }
      }
    }
  });

  for (const btn of algoButtons) {
    btn.addEventListener('click', () => {
      const algo = btn.dataset.algo as ScalingAlgorithm;
      state.algorithm = algo;
      state.customWidth = null;
      state.customHeight = null;
      if (!ALGO_SCALES[algo].includes(state.scale)) {
        state.scale = ALGO_SCALES[algo][0];
      }
      runScaleJob();
    });
  }

  for (const btn of sampleButtons) {
    btn.addEventListener('click', () => {
      const id = btn.dataset.sampleId || 'emerald-slime';
      state.source = generateSampleSprite(id);
      state.sourceName = id;
      state.customWidth = null;
      state.customHeight = null;
      runScaleJob();
    });
  }

  customWInput.addEventListener('input', () => {
    if (!aspectLockInput.checked) return;
    const w = Number(customWInput.value);
    if (w > 0) {
      customHInput.value = String(Math.max(1, Math.round((w * state.source.height) / state.source.width)));
    }
  });

  customHInput.addEventListener('input', () => {
    if (!aspectLockInput.checked) return;
    const h = Number(customHInput.value);
    if (h > 0) {
      customWInput.value = String(Math.max(1, Math.round((h * state.source.width) / state.source.height)));
    }
  });

  applyCustomBtn.addEventListener('click', () => {
    const w = Math.round(Number(customWInput.value));
    const h = Math.round(Number(customHInput.value));
    if (!Number.isFinite(w) || !Number.isFinite(h) || w < 1 || h < 1) {
      showStatus('Enter positive width and height values.', true);
      return;
    }
    state.algorithm = 'nearest';
    state.customWidth = w;
    state.customHeight = h;
    runScaleJob();
  });

  snapIntegerBtn.addEventListener('click', () => {
    const w = Math.max(state.source.width, Math.round(Number(customWInput.value) || state.source.width));
    const factor = Math.max(1, Math.round(w / state.source.width));
    const snappedW = state.source.width * factor;
    const snappedH = state.source.height * factor;
    state.algorithm = 'nearest';
    state.scale = factor;
    state.customWidth = ALGO_SCALES.nearest.includes(factor) ? null : snappedW;
    state.customHeight = ALGO_SCALES.nearest.includes(factor) ? null : snappedH;
    customWInput.value = String(snappedW);
    customHInput.value = String(snappedH);
    runScaleJob();
  });

  // View mode & inspection controls
  modeSliderBtn.addEventListener('click', () => {
    state.viewMode = 'split';
    splitStageWrap.classList.remove('hidden');
    sideStageWrap.classList.add('hidden');
    modeSliderBtn.className =
      'rounded-md border border-cyan-400 bg-cyan-500/15 px-2.5 py-1 text-xs font-semibold text-cyan-200 cursor-pointer';
    modeSideBtn.className =
      'rounded-md border border-slate-700 bg-[#0B0F17] px-2.5 py-1 text-xs font-semibold text-slate-300 hover:border-slate-500 cursor-pointer';
    renderViewport();
  });

  modeSideBtn.addEventListener('click', () => {
    state.viewMode = 'side';
    splitStageWrap.classList.add('hidden');
    sideStageWrap.classList.remove('hidden');
    modeSideBtn.className =
      'rounded-md border border-cyan-400 bg-cyan-500/15 px-2.5 py-1 text-xs font-semibold text-cyan-200 cursor-pointer';
    modeSliderBtn.className =
      'rounded-md border border-slate-700 bg-[#0B0F17] px-2.5 py-1 text-xs font-semibold text-slate-300 hover:border-slate-500 cursor-pointer';
    renderViewport();
  });

  for (const btn of zoomButtons) {
    btn.addEventListener('click', () => {
      const z = btn.dataset.zoom;
      state.zoom = z === 'fit' ? 'fit' : Number(z);
      for (const b of zoomButtons) {
        const active = b === btn;
        b.classList.toggle('border-cyan-400', active);
        b.classList.toggle('bg-cyan-500/15', active);
        b.classList.toggle('text-cyan-200', active);
        b.classList.toggle('font-semibold', active);
        b.classList.toggle('border-slate-700', !active);
        b.classList.toggle('bg-[#0B0F17]', !active);
        b.classList.toggle('text-slate-300', !active);
      }
      renderViewport();
    });
  }

  gridToggleBtn.addEventListener('click', () => {
    state.showGrid = !state.showGrid;
    gridToggleBtn.textContent = `Pixel Grid: ${state.showGrid ? 'On' : 'Off'}`;
    gridToggleBtn.setAttribute('aria-pressed', String(state.showGrid));
    gridToggleBtn.classList.toggle('border-cyan-400', state.showGrid);
    gridToggleBtn.classList.toggle('text-cyan-300', state.showGrid);
    renderViewport();
  });

  backdropSelect.addEventListener('change', () => {
    const val = backdropSelect.value as AppState['backdrop'];
    state.backdrop = val;
    const boxes = [splitStage, sideBeforeBox, sideAfterBox];
    for (const box of boxes) {
      box.classList.remove('checker-dark', 'checker-light', 'bg-[#0B0F17]', 'bg-white');
      if (val === 'checker-dark') box.classList.add('checker-dark');
      else if (val === 'checker-light') box.classList.add('checker-light');
      else if (val === 'solid-dark') box.classList.add('bg-[#0B0F17]');
      else box.classList.add('bg-white');
    }
  });

  splitRange.addEventListener('input', () => {
    updateSplitSlider(Number(splitRange.value));
  });

  // Pointer dragging directly on split frame
  let dragging = false;
  const updateFromPointer = (clientX: number) => {
    const rect = splitFrame.getBoundingClientRect();
    if (rect.width <= 0) return;
    const pct = ((clientX - rect.left) / rect.width) * 100;
    updateSplitSlider(pct);
  };
  splitFrame.addEventListener('pointerdown', (e) => {
    dragging = true;
    splitFrame.setPointerCapture(e.pointerId);
    updateFromPointer(e.clientX);
  });
  splitFrame.addEventListener('pointermove', (e) => {
    if (dragging) updateFromPointer(e.clientX);
  });
  splitFrame.addEventListener('pointerup', () => {
    dragging = false;
  });

  // Exports
  async function triggerDownload(mime: 'image/png' | 'image/webp', ext: string): Promise<void> {
    try {
      const blob = await exportCanvasBlob(mime);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      const suffix = state.output ? `${state.output.width}x${state.output.height}` : `${state.scale}x`;
      a.download = `${sanitizeFileName(state.sourceName)}-${state.algorithm}-${suffix}.${ext}`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      showStatus(`Exported ${ext.toUpperCase()} (${suffix}) locally.`);
    } catch (err) {
      showStatus(err instanceof Error ? err.message : `Failed to export ${ext}.`, true);
    }
  }

  downloadPngBtn.addEventListener('click', () => triggerDownload('image/png', 'png'));
  downloadWebpBtn.addEventListener('click', () => triggerDownload('image/webp', 'webp'));

  copyClipboardBtn.addEventListener('click', async () => {
    try {
      const blob = await exportCanvasBlob('image/png');
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
      showStatus('Copied lossless PNG to clipboard.');
    } catch {
      showStatus('Clipboard image copy is not permitted in this browser context. Use Download PNG instead.', true);
    }
  });

  window.addEventListener('resize', () => {
    if (state.zoom === 'fit') renderViewport();
  });

  runScaleJob();
}

initScalerApp();
