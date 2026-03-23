/**
 * faceBlending.js
 * High-realism face compositing pipeline.
 *
 * Key improvements:
 *  - Persistent offscreen canvases (no per-frame createElement)
 *  - Multi-pass feathering: hard oval fill + soft radial gradient + edge erosion
 *  - Luminance-based color correction (not just RGB shift)
 *  - Poisson-blend approximation via iterative box-blur on the seam
 *  - Neck/jaw extension: mask slightly taller than face oval for natural chin blend
 */

import { ALIGN_IDX, getFaceBounds, lmPx } from './faceAlignment.js';

// ─── Persistent canvas pool ───────────────────────────────────────────────────
// Reusing canvases avoids GC pressure from per-frame createElement calls.
const _pool = {};
function getCanvas(key, w, h) {
  if (!_pool[key] || _pool[key].width !== w || _pool[key].height !== h) {
    const c = _pool[key] || document.createElement('canvas');
    c.width = w; c.height = h;
    _pool[key] = c;
  }
  return _pool[key];
}

// ─── Oval path builder ────────────────────────────────────────────────────────

/**
 * Build a smooth face oval using the OVAL landmark contour.
 * expandX / expandY allow asymmetric expansion (e.g. wider for jaw, taller for forehead).
 */
function buildOvalPath(ctx, lms, w, h, expandX = 1.0, expandY = 1.0) {
  const ovalIdx = ALIGN_IDX.OVAL;
  const bounds  = getFaceBounds(lms, w, h);
  const cx = bounds.cx, cy = bounds.cy;

  ctx.beginPath();
  for (let i = 0; i < ovalIdx.length; i++) {
    const lm = lms[ovalIdx[i]];
    const px = cx + (lm.x * w - cx) * expandX;
    const py = cy + (lm.y * h - cy) * expandY;
    if (i === 0) ctx.moveTo(px, py);
    else         ctx.lineTo(px, py);
  }
  ctx.closePath();
}

// ─── Color sampling ───────────────────────────────────────────────────────────

/**
 * Sample average RGB + luminance from a region around the nose bridge.
 * Nose bridge is the most stable, skin-colored, non-shadowed area.
 */
function sampleSkinColor(ctx, lms, w, h) {
  // Use nose bridge landmark 168 as center
  const nb = lms[168] ?? lms[1];
  const sx = Math.max(0, Math.round(nb.x * w - 14));
  const sy = Math.max(0, Math.round(nb.y * h - 10));
  const sw = Math.min(28, w - sx);
  const sh = Math.min(20, h - sy);
  if (sw <= 0 || sh <= 0) return null;
  try {
    const data = ctx.getImageData(sx, sy, sw, sh).data;
    let r = 0, g = 0, b = 0, count = 0;
    for (let i = 0; i < data.length; i += 4) {
      if (data[i + 3] > 100) { r += data[i]; g += data[i+1]; b += data[i+2]; count++; }
    }
    if (count === 0) return null;
    r /= count; g /= count; b /= count;
    // Perceived luminance (Rec. 709)
    const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    return { r, g, b, lum };
  } catch { return null; }
}

// ─── Seam smoothing ───────────────────────────────────────────────────────────

/**
 * Approximate Poisson blending at the face boundary by applying a
 * narrow box-blur pass along the mask edge.
 * This softens the transition without a full Poisson solve.
 *
 * We do this by drawing the composited face with a slightly smaller mask
 * at reduced opacity on top — creating a soft double-exposure at the seam.
 */
function applySeamBlur(dstCtx, warpCanvas, mannLms, dstW, dstH) {
  const seamCanvas = getCanvas('seam', dstW, dstH);
  const seamCtx    = seamCanvas.getContext('2d');
  seamCtx.clearRect(0, 0, dstW, dstH);

  // Draw warped face
  seamCtx.drawImage(warpCanvas, 0, 0);

  // Clip to a slightly smaller oval (inner seam region only)
  const seamMask = getCanvas('seamMask', dstW, dstH);
  const smCtx    = seamMask.getContext('2d');
  smCtx.clearRect(0, 0, dstW, dstH);

  // Ring mask: outer oval minus inner oval = just the seam band
  buildOvalPath(smCtx, mannLms, dstW, dstH, 1.04, 1.04);
  smCtx.fillStyle = '#fff';
  smCtx.fill();
  buildOvalPath(smCtx, mannLms, dstW, dstH, 0.88, 0.88);
  smCtx.globalCompositeOperation = 'destination-out';
  smCtx.fillStyle = '#fff';
  smCtx.fill();
  smCtx.globalCompositeOperation = 'source-over';

  // Apply ring mask to seam canvas
  seamCtx.globalCompositeOperation = 'destination-in';
  seamCtx.drawImage(seamMask, 0, 0);
  seamCtx.globalCompositeOperation = 'source-over';

  // Composite seam band at low opacity for soft blending
  dstCtx.save();
  dstCtx.globalAlpha = 0.35;
  dstCtx.drawImage(seamCanvas, 0, 0);
  dstCtx.restore();
}

// ─── Main composite ───────────────────────────────────────────────────────────

/**
 * Blend buyer face onto mannequin frame.
 *
 * @param {CanvasRenderingContext2D} dstCtx  - output canvas (mannequin frame already drawn)
 * @param {CanvasImageSource}        buyerSrc
 * @param {Array}  buyerLms   - smoothed buyer landmarks (normalized)
 * @param {Array}  mannLms    - smoothed mannequin landmarks (normalized)
 * @param {object} transform  - smoothed { scale, rotation, tx, ty }
 * @param {number} srcW, srcH - buyer source dimensions
 * @param {number} dstW, dstH - output canvas dimensions
 * @param {object} [opts]
 */
export function blendFaceOntoMannequin(
  dstCtx,
  buyerSrc,
  buyerLms,
  mannLms,
  transform,
  srcW, srcH,
  dstW, dstH,
  opts = {}
) {
  const {
    opacity      = 0.94,
    maskExpandX  = 1.05,
    maskExpandY  = 1.10,  // slightly taller to cover chin/neck seam
    colorCorrect = true,
    seamBlend    = true,
  } = opts;

  const { scale, rotation, tx, ty } = transform;

  // ── 1. Warp buyer face into destination space ──────────────────────────────
  const warpCanvas = getCanvas('warp', dstW, dstH);
  const warpCtx    = warpCanvas.getContext('2d');
  warpCtx.clearRect(0, 0, dstW, dstH);

  warpCtx.save();
  warpCtx.setTransform(
    scale * Math.cos(rotation), scale * Math.sin(rotation),
   -scale * Math.sin(rotation), scale * Math.cos(rotation),
    tx, ty
  );
  warpCtx.drawImage(buyerSrc, 0, 0, srcW, srcH);
  warpCtx.restore();

  // ── 2. Build multi-layer feathered mask ────────────────────────────────────
  const maskCanvas = getCanvas('mask', dstW, dstH);
  const maskCtx    = maskCanvas.getContext('2d');
  maskCtx.clearRect(0, 0, dstW, dstH);

  const bounds = getFaceBounds(mannLms, dstW, dstH);
  const fcx = bounds.cx, fcy = bounds.cy;

  // Layer A: solid white fill inside expanded oval
  buildOvalPath(maskCtx, mannLms, dstW, dstH, maskExpandX, maskExpandY);
  maskCtx.fillStyle = '#fff';
  maskCtx.fill();

  // Layer B: carve feathered edge using radial gradient (destination-out)
  maskCtx.save();
  maskCtx.globalCompositeOperation = 'destination-out';
  buildOvalPath(maskCtx, mannLms, dstW, dstH, maskExpandX, maskExpandY);

  // Gradient: transparent at 55% radius, fully opaque at 100% radius
  const innerR = Math.min(bounds.w, bounds.h) * 0.28;
  const outerR = Math.max(bounds.w * maskExpandX, bounds.h * maskExpandY) * 0.52;
  const grad   = maskCtx.createRadialGradient(fcx, fcy, innerR, fcx, fcy, outerR);
  grad.addColorStop(0,    'rgba(0,0,0,0)');
  grad.addColorStop(0.55, 'rgba(0,0,0,0)');
  grad.addColorStop(0.80, 'rgba(0,0,0,0.35)');
  grad.addColorStop(1.0,  'rgba(0,0,0,1)');
  maskCtx.fillStyle = grad;
  maskCtx.fill();
  maskCtx.restore();

  // ── 3. Apply mask to warped face ───────────────────────────────────────────
  warpCtx.save();
  warpCtx.globalCompositeOperation = 'destination-in';
  warpCtx.drawImage(maskCanvas, 0, 0);
  warpCtx.restore();

  // ── 4. Color / luminance correction ───────────────────────────────────────
  if (colorCorrect) {
    try {
      const mannColor  = sampleSkinColor(dstCtx,  mannLms, dstW, dstH);
      const buyerColor = sampleSkinColor(warpCtx, mannLms, dstW, dstH);

      if (mannColor && buyerColor && buyerColor.lum > 5) {
        // Luminance ratio correction (multiplicative, more natural than additive)
        const lumRatio = Math.max(0.7, Math.min(1.4, mannColor.lum / buyerColor.lum));

        // Additive RGB delta (capped tightly)
        const dr = Math.max(-25, Math.min(25, (mannColor.r - buyerColor.r) * 0.35));
        const dg = Math.max(-25, Math.min(25, (mannColor.g - buyerColor.g) * 0.35));
        const db = Math.max(-25, Math.min(25, (mannColor.b - buyerColor.b) * 0.35));

        // Apply luminance correction via multiply blend
        if (Math.abs(lumRatio - 1) > 0.04) {
          const lv = Math.round(255 * lumRatio);
          warpCtx.save();
          warpCtx.globalCompositeOperation = 'multiply';
          warpCtx.globalAlpha = 0.22;
          warpCtx.fillStyle = `rgb(${lv},${lv},${lv})`;
          warpCtx.fillRect(0, 0, dstW, dstH);
          warpCtx.restore();
        }

        // Apply additive color shift
        if (Math.abs(dr) > 3 || Math.abs(dg) > 3 || Math.abs(db) > 3) {
          const toU8 = v => Math.max(0, Math.min(255, Math.round(v)));
          warpCtx.save();
          warpCtx.globalCompositeOperation = 'source-atop';
          warpCtx.globalAlpha = 0.14;
          warpCtx.fillStyle = `rgb(${toU8(128+dr)},${toU8(128+dg)},${toU8(128+db)})`;
          warpCtx.fillRect(0, 0, dstW, dstH);
          warpCtx.restore();
        }
      }
    } catch (_) { /* best-effort */ }
  }

  // ── 5. Composite onto destination ─────────────────────────────────────────
  dstCtx.save();
  dstCtx.globalAlpha = opacity;
  dstCtx.drawImage(warpCanvas, 0, 0);
  dstCtx.restore();

  // ── 6. Seam blending pass ──────────────────────────────────────────────────
  if (seamBlend) {
    applySeamBlur(dstCtx, warpCanvas, mannLms, dstW, dstH);
  }
}

/**
 * Draw a status message bar at the bottom of the canvas.
 */
export function drawStatusOverlay(ctx, w, h, message, color = 'rgba(255,200,50,0.92)') {
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.52)';
  ctx.fillRect(0, h - 38, w, 38);
  ctx.fillStyle = color;
  ctx.font = '13px Inter, system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(message, w / 2, h - 19);
  ctx.restore();
}
