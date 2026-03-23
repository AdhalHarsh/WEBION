import { useEffect, useRef, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

/**
 * ColorPainter — Canvas-based wall color applicator.
 *
 * Strategy:
 * 1. Draw the room image onto a canvas.
 * 2. When user picks a color, run a tolerance-based flood fill
 *    starting from multiple "wall seed points" (top-center, top-left,
 *    top-right of the image — where walls almost always are).
 * 3. The fill replaces pixels within color-tolerance of the seed pixel
 *    with the chosen color, blended at the chosen opacity.
 * 4. Before/After toggle redraws original vs painted canvas.
 */

const SEED_OFFSETS = [
  // [xFraction, yFraction] — sample points likely to be on a wall
  [0.5, 0.08],
  [0.15, 0.12],
  [0.85, 0.12],
  [0.5, 0.25],
  [0.25, 0.18],
  [0.75, 0.18],
];

function hexToRgb(hex) {
  const h = hex.replace('#', '');
  return {
    r: parseInt(h.substring(0, 2), 16),
    g: parseInt(h.substring(2, 4), 16),
    b: parseInt(h.substring(4, 6), 16),
  };
}

function colorDiff(r1, g1, b1, r2, g2, b2) {
  return Math.sqrt((r1 - r2) ** 2 + (g1 - g2) ** 2 + (b1 - b2) ** 2);
}

/**
 * Flood fill on ImageData.
 * Starts from (sx, sy), replaces pixels within `tolerance` of the seed color
 * with a blend of the original pixel and the target color at `alpha` strength.
 */
function floodFill(imageData, sx, sy, targetRgb, tolerance, alpha) {
  const { data, width, height } = imageData;

  function idx(x, y) { return (y * width + x) * 4; }

  const si = idx(sx, sy);
  const seedR = data[si], seedG = data[si + 1], seedB = data[si + 2];

  // Don't fill if seed is very dark (likely furniture/shadow)
  const brightness = (seedR + seedG + seedB) / 3;
  if (brightness < 40) return;

  const visited = new Uint8Array(width * height);
  const stack = [[sx, sy]];

  while (stack.length) {
    const [x, y] = stack.pop();
    if (x < 0 || x >= width || y < 0 || y >= height) continue;

    const vi = y * width + x;
    if (visited[vi]) continue;
    visited[vi] = 1;

    const pi = idx(x, y);
    const pr = data[pi], pg = data[pi + 1], pb = data[pi + 2];

    if (colorDiff(pr, pg, pb, seedR, seedG, seedB) > tolerance) continue;

    // Blend: mix original pixel with target color
    data[pi]     = Math.round(pr * (1 - alpha) + targetRgb.r * alpha);
    data[pi + 1] = Math.round(pg * (1 - alpha) + targetRgb.g * alpha);
    data[pi + 2] = Math.round(pb * (1 - alpha) + targetRgb.b * alpha);

    stack.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]);
  }
}

function ColorPainter({ imageUrl, selectedColor, opacity, onOpacityChange }) {
  const canvasRef = useRef(null);
  const originalDataRef = useRef(null); // stores pristine ImageData
  const [mode, setMode] = useState('after');
  const [painting, setPainting] = useState(false);
  const [tolerance, setTolerance] = useState(55);

  // Load image into canvas once
  useEffect(() => {
    if (!imageUrl) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    fetch(imageUrl)
      .then(r => r.blob())
      .then(blob => createImageBitmap(blob))
      .then(bitmap => {
        // Cap canvas size for performance
        const maxW = 900;
        const scale = Math.min(1, maxW / bitmap.width);
        canvas.width = Math.round(bitmap.width * scale);
        canvas.height = Math.round(bitmap.height * scale);
        ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
        originalDataRef.current = ctx.getImageData(0, 0, canvas.width, canvas.height);
      });
  }, [imageUrl]);

  // Re-apply paint whenever color, opacity, tolerance, or mode changes
  const applyPaint = useCallback(() => {
    const canvas = canvasRef.current;
    const original = originalDataRef.current;
    if (!canvas || !original) return;
    const ctx = canvas.getContext('2d');

    // Always start from original
    const fresh = new ImageData(
      new Uint8ClampedArray(original.data),
      original.width,
      original.height
    );

    if (mode === 'after' && selectedColor) {
      setPainting(true);
      const rgb = hexToRgb(selectedColor);
      const w = fresh.width;
      const h = fresh.height;

      // Run flood fill from each seed point
      SEED_OFFSETS.forEach(([xf, yf]) => {
        const sx = Math.round(xf * w);
        const sy = Math.round(yf * h);
        floodFill(fresh, sx, sy, rgb, tolerance, opacity);
      });

      ctx.putImageData(fresh, 0, 0);
      setPainting(false);
    } else {
      // Before mode — restore original
      ctx.putImageData(original, 0, 0);
    }
  }, [selectedColor, opacity, tolerance, mode]);

  useEffect(() => {
    applyPaint();
  }, [applyPaint]);

  return (
    <div className="flex flex-col gap-3">
      {/* Before / After toggle */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex rounded-xl border border-white/15 bg-white/5 p-1">
          {['before', 'after'].map((m) => (
            <button
              key={m}
              onClick={() => setMode(m)}
              className={`rounded-lg px-4 py-1.5 text-xs font-bold capitalize transition-all duration-200
                ${mode === m
                  ? 'bg-violet-600 text-white shadow-lg shadow-violet-500/30'
                  : 'text-slate-400 hover:text-white'}`}
            >
              {m === 'before' ? '📷 Before' : '🎨 After'}
            </button>
          ))}
        </div>

        {mode === 'after' && selectedColor && (
          <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-1.5">
            <div className="h-4 w-4 rounded-full border border-white/20" style={{ background: selectedColor }} />
            <span className="font-mono text-xs font-semibold text-slate-300">{selectedColor}</span>
          </div>
        )}

        {painting && (
          <span className="text-xs text-violet-400 animate-pulse">Painting walls...</span>
        )}
      </div>

      {/* Canvas */}
      <div className="relative w-full overflow-hidden rounded-2xl border border-white/15 bg-black/30">
        <canvas
          ref={canvasRef}
          className="w-full object-contain"
          style={{ display: 'block', maxHeight: 460 }}
        />

        {/* Mode badge */}
        <div className="absolute left-3 top-3 rounded-full border border-white/20 bg-black/50 px-3 py-1 text-xs font-bold text-white backdrop-blur">
          {mode === 'before' ? '📷 Original' : '🎨 Wall Color Applied'}
        </div>
      </div>

      {/* Controls */}
      {mode === 'after' && selectedColor && (
        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid gap-3 rounded-2xl border border-white/10 bg-white/5 p-4 sm:grid-cols-2"
        >
          {/* Paint strength */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-400">Paint Strength</span>
              <span className="font-mono text-xs font-semibold text-violet-300">{Math.round(opacity * 100)}%</span>
            </div>
            <input
              type="range" min="0.1" max="0.9" step="0.05"
              value={opacity}
              onChange={(e) => onOpacityChange(parseFloat(e.target.value))}
              className="interior-slider"
            />
          </div>

          {/* Fill tolerance */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-400">Wall Detection</span>
              <span className="font-mono text-xs font-semibold text-violet-300">{tolerance}</span>
            </div>
            <input
              type="range" min="15" max="120" step="5"
              value={tolerance}
              onChange={(e) => setTolerance(parseInt(e.target.value))}
              className="interior-slider"
            />
          </div>
        </motion.div>
      )}
    </div>
  );
}

export default ColorPainter;
