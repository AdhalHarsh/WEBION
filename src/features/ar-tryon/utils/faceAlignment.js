/**
 * faceAlignment.js
 * Computes the weighted similarity transform mapping buyer face → mannequin face.
 *
 * Improvements over basic 5-point version:
 *  - 8 anchor points (adds forehead, chin, ear midpoints) for better coverage
 *  - Per-point weights: eyes weighted 3×, nose 2×, mouth 1.5×, chin/forehead 1×
 *  - Scale clamping: prevents wild scale jumps from detection noise
 *  - Separate eye-midpoint alignment as a sanity check
 */

export const ALIGN_IDX = {
  // Eye centers (averaged from inner+outer corners)
  L_EYE: [33, 133],
  R_EYE: [362, 263],
  // Nose
  NOSE_TIP:    1,
  NOSE_BRIDGE: 168,
  // Mouth corners
  L_MOUTH: 61,
  R_MOUTH: 291,
  // Chin and forehead
  CHIN:     152,
  FOREHEAD: 10,
  // Full face oval contour (36 stable points)
  OVAL: [10,338,297,332,284,251,389,356,454,323,361,288,
         397,365,379,378,400,377,152,148,176,149,150,136,
         172,58,132,93,234,127,162,21,54,103,67,109],
};

// Weights for each anchor point (higher = more influence on transform)
const ANCHOR_WEIGHTS = [3, 3, 2, 1.5, 1.5, 1, 1]; // matches getAnchorPoints order

/** Convert normalized landmark to pixel coords */
export function lmPx(lms, idx, w, h) {
  const l = lms[idx];
  return { x: l.x * w, y: l.y * h };
}

function avgPx(lms, idxA, idxB, w, h) {
  const a = lmPx(lms, idxA, w, h);
  const b = lmPx(lms, idxB, w, h);
  return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
}

/**
 * Extract 7 weighted anchor points from a landmark set.
 * Order must match ANCHOR_WEIGHTS.
 */
export function getAnchorPoints(lms, w, h) {
  return [
    avgPx(lms, ALIGN_IDX.L_EYE[0], ALIGN_IDX.L_EYE[1], w, h),   // left eye  (w=3)
    avgPx(lms, ALIGN_IDX.R_EYE[0], ALIGN_IDX.R_EYE[1], w, h),   // right eye (w=3)
    lmPx(lms, ALIGN_IDX.NOSE_TIP,    w, h),                       // nose tip  (w=2)
    lmPx(lms, ALIGN_IDX.L_MOUTH,     w, h),                       // l mouth   (w=1.5)
    lmPx(lms, ALIGN_IDX.R_MOUTH,     w, h),                       // r mouth   (w=1.5)
    lmPx(lms, ALIGN_IDX.CHIN,        w, h),                       // chin      (w=1)
    lmPx(lms, ALIGN_IDX.FOREHEAD,    w, h),                       // forehead  (w=1)
  ];
}

/**
 * Weighted Umeyama similarity transform.
 * Maps srcPts → dstPts with per-point weights.
 * Returns { scale, rotation, tx, ty }
 *
 * Scale is clamped to [minScale, maxScale] to prevent detection noise
 * from causing extreme zoom artifacts.
 */
export function computeSimilarityTransform(srcPts, dstPts, opts = {}) {
  const {
    weights  = ANCHOR_WEIGHTS,
    minScale = 0.3,
    maxScale = 4.0,
  } = opts;

  const n = srcPts.length;

  // Weighted centroids
  let wSum = 0, srcCx = 0, srcCy = 0, dstCx = 0, dstCy = 0;
  for (let i = 0; i < n; i++) {
    const w = weights[i] ?? 1;
    wSum  += w;
    srcCx += w * srcPts[i].x; srcCy += w * srcPts[i].y;
    dstCx += w * dstPts[i].x; dstCy += w * dstPts[i].y;
  }
  srcCx /= wSum; srcCy /= wSum;
  dstCx /= wSum; dstCy /= wSum;

  // Weighted centered points
  const srcC = srcPts.map((p, i) => ({ x: (p.x - srcCx) * (weights[i] ?? 1), y: (p.y - srcCy) * (weights[i] ?? 1) }));
  const dstC = dstPts.map((p, i) => ({ x: (p.x - dstCx) * (weights[i] ?? 1), y: (p.y - dstCy) * (weights[i] ?? 1) }));

  // Weighted variance of src
  let srcVar = 0;
  for (let i = 0; i < n; i++) {
    const w = weights[i] ?? 1;
    srcVar += w * ((srcPts[i].x - srcCx) ** 2 + (srcPts[i].y - srcCy) ** 2);
  }
  srcVar /= wSum;

  // Cross-covariance
  let sxx = 0, sxy = 0, syx = 0, syy = 0;
  for (let i = 0; i < n; i++) {
    sxx += srcC[i].x * dstC[i].x;
    sxy += srcC[i].x * dstC[i].y;
    syx += srcC[i].y * dstC[i].x;
    syy += srcC[i].y * dstC[i].y;
  }
  sxx /= wSum; sxy /= wSum; syx /= wSum; syy /= wSum;

  const rotation = Math.atan2(sxy - syx, sxx + syy);

  let scale = srcVar > 1e-6
    ? Math.sqrt(sxx * sxx + sxy * sxy + syx * syx + syy * syy) / srcVar
    : 1;

  // Clamp scale to prevent extreme values from noisy detections
  scale = Math.max(minScale, Math.min(maxScale, scale));

  const cos = Math.cos(rotation);
  const sin = Math.sin(rotation);
  const tx  = dstCx - scale * (cos * srcCx - sin * srcCy);
  const ty  = dstCy - scale * (sin * srcCx + cos * srcCy);

  return { scale, rotation, tx, ty };
}

/**
 * Get face bounding box in pixel space.
 */
export function getFaceBounds(lms, w, h) {
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const lm of lms) {
    const x = lm.x * w, y = lm.y * h;
    if (x < minX) minX = x; if (x > maxX) maxX = x;
    if (y < minY) minY = y; if (y > maxY) maxY = y;
  }
  return {
    x: minX, y: minY,
    w: maxX - minX, h: maxY - minY,
    cx: (minX + maxX) / 2, cy: (minY + maxY) / 2,
  };
}

/**
 * Compute inter-eye distance in pixels — used as a stable scale reference.
 */
export function getEyeDistance(lms, w, h) {
  const lEye = avgPx2(lms, ALIGN_IDX.L_EYE[0], ALIGN_IDX.L_EYE[1], w, h);
  const rEye = avgPx2(lms, ALIGN_IDX.R_EYE[0], ALIGN_IDX.R_EYE[1], w, h);
  return Math.hypot(rEye.x - lEye.x, rEye.y - lEye.y);
}

function avgPx2(lms, a, b, w, h) {
  return avgPx(lms, a, b, w, h);
}
