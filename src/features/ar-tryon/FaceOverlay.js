/**
 * FaceOverlay.js
 * Extracts buyer's face from source canvas/image and composites it
 * onto the target (seller/mannequin) canvas using affine transformation.
 *
 * Approach:
 *  1. Compute affine transform from buyer face landmarks → mannequin face landmarks
 *  2. Warp buyer face onto mannequin coordinate space
 *  3. Apply face-shaped mask (oval) with feathered edges for natural blending
 */

import { LANDMARKS, getLandmarkPx, getFaceBounds } from './FaceDetection.js';

/**
 * Compute a similarity transform (scale + rotation + translation)
 * that maps src points to dst points using least-squares on eye centers.
 */
function computeSimilarityTransform(srcPts, dstPts) {
  // Use 2-point similarity: left eye center → right eye center
  const [s1, s2] = srcPts;
  const [d1, d2] = dstPts;

  const srcDx = s2.x - s1.x;
  const srcDy = s2.y - s1.y;
  const dstDx = d2.x - d1.x;
  const dstDy = d2.y - d1.y;

  const srcLen = Math.sqrt(srcDx * srcDx + srcDy * srcDy) || 1;
  const dstLen = Math.sqrt(dstDx * dstDx + dstDy * dstDy) || 1;

  const scale = dstLen / srcLen;
  const srcAngle = Math.atan2(srcDy, srcDx);
  const dstAngle = Math.atan2(dstDy, dstDx);
  const rotation = dstAngle - srcAngle;

  // Center of src eyes
  const srcCx = (s1.x + s2.x) / 2;
  const srcCy = (s1.y + s2.y) / 2;
  const dstCx = (d1.x + d2.x) / 2;
  const dstCy = (d1.y + d2.y) / 2;

  return { scale, rotation, srcCx, srcCy, dstCx, dstCy };
}

/**
 * Build face oval path from landmarks for masking.
 */
function buildFaceOvalPath(ctx, landmarks, width, height, expand = 1.08) {
  const ovalIdx = LANDMARKS.OVAL;
  const cx = landmarks.reduce((s, l) => s + l.x, 0) / landmarks.length * width;
  const cy = landmarks.reduce((s, l) => s + l.y, 0) / landmarks.length * height;

  ctx.beginPath();
  ovalIdx.forEach((idx, i) => {
    const lm = landmarks[idx];
    const x = cx + (lm.x * width - cx) * expand;
    const y = cy + (lm.y * height - cy) * expand;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.closePath();
}

/**
 * Main composite function.
 *
 * @param {CanvasRenderingContext2D} dstCtx   - destination canvas context (mannequin)
 * @param {HTMLCanvasElement|HTMLImageElement|HTMLVideoElement} srcImage - buyer face source
 * @param {Array} buyerLandmarks   - normalized landmarks from buyer
 * @param {Array} mannequinLandmarks - normalized landmarks from mannequin
 * @param {number} srcW  - buyer source width
 * @param {number} srcH  - buyer source height
 * @param {number} dstW  - destination canvas width
 * @param {number} dstH  - destination canvas height
 * @param {number} opacity - blend opacity (0-1)
 */
export function compositeFace(
  dstCtx,
  srcImage,
  buyerLandmarks,
  mannequinLandmarks,
  srcW, srcH,
  dstW, dstH,
  opacity = 0.92
) {
  // Key alignment points: left eye center, right eye center
  const buyerL = getLandmarkPx(buyerLandmarks, LANDMARKS.LEFT_EYE_OUTER,  srcW, srcH);
  const buyerR = getLandmarkPx(buyerLandmarks, LANDMARKS.RIGHT_EYE_OUTER, srcW, srcH);
  const mannL  = getLandmarkPx(mannequinLandmarks, LANDMARKS.LEFT_EYE_OUTER,  dstW, dstH);
  const mannR  = getLandmarkPx(mannequinLandmarks, LANDMARKS.RIGHT_EYE_OUTER, dstW, dstH);

  const xform = computeSimilarityTransform(
    [buyerL, buyerR],
    [mannL,  mannR]
  );

  // ── Offscreen canvas: warp buyer face ──────────────────────────────────────
  const offscreen = document.createElement('canvas');
  offscreen.width  = dstW;
  offscreen.height = dstH;
  const offCtx = offscreen.getContext('2d');

  offCtx.save();
  // Apply transform: translate to dst center, rotate+scale, translate back from src center
  offCtx.translate(xform.dstCx, xform.dstCy);
  offCtx.rotate(xform.rotation);
  offCtx.scale(xform.scale, xform.scale);
  offCtx.translate(-xform.srcCx, -xform.srcCy);
  offCtx.drawImage(srcImage, 0, 0, srcW, srcH);
  offCtx.restore();

  // ── Build face mask on offscreen using mannequin oval ─────────────────────
  const maskCanvas = document.createElement('canvas');
  maskCanvas.width  = dstW;
  maskCanvas.height = dstH;
  const maskCtx = maskCanvas.getContext('2d');

  // Feathered oval mask
  buildFaceOvalPath(maskCtx, mannequinLandmarks, dstW, dstH, 1.05);
  maskCtx.fillStyle = '#fff';
  maskCtx.fill();

  // Feather: blur the mask edges by drawing a slightly smaller filled oval on top
  // using destination-out to soften
  maskCtx.save();
  maskCtx.globalCompositeOperation = 'destination-out';
  buildFaceOvalPath(maskCtx, mannequinLandmarks, dstW, dstH, 1.05);
  // Create gradient from center outward for feathering
  const bounds = getFaceBounds(mannequinLandmarks, dstW, dstH);
  const fcx = bounds.x + bounds.w / 2;
  const fcy = bounds.y + bounds.h / 2;
  const grad = maskCtx.createRadialGradient(
    fcx, fcy, Math.min(bounds.w, bounds.h) * 0.35,
    fcx, fcy, Math.max(bounds.w, bounds.h) * 0.55
  );
  grad.addColorStop(0, 'rgba(0,0,0,0)');
  grad.addColorStop(1, 'rgba(0,0,0,1)');
  maskCtx.fillStyle = grad;
  maskCtx.fill();
  maskCtx.restore();

  // ── Apply mask to warped buyer face ───────────────────────────────────────
  offCtx.save();
  offCtx.globalCompositeOperation = 'destination-in';
  offCtx.drawImage(maskCanvas, 0, 0);
  offCtx.restore();

  // ── Composite onto destination ────────────────────────────────────────────
  dstCtx.save();
  dstCtx.globalAlpha = opacity;
  dstCtx.drawImage(offscreen, 0, 0);
  dstCtx.restore();
}

/**
 * Draw a "no face detected" indicator on canvas.
 */
export function drawNoFaceIndicator(ctx, w, h, message = 'Align face to camera') {
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.fillRect(0, h - 44, w, 44);
  ctx.fillStyle = 'rgba(255,200,50,0.9)';
  ctx.font = '14px Inter, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(message, w / 2, h - 16);
  ctx.restore();
}
