/**
 * canvasHelpers.js
 * Utility functions for canvas sizing, image loading, and frame capture.
 */

/**
 * Load an image from a URL, returns HTMLImageElement.
 */
export function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload  = () => resolve(img);
    img.onerror = () => reject(new Error(`Failed to load image: ${src}`));
    img.src = src;
  });
}

/**
 * Resize a canvas to match a source element's natural dimensions,
 * capped at maxW × maxH to keep performance reasonable.
 */
export function fitCanvas(canvas, srcW, srcH, maxW = 720, maxH = 540) {
  const aspect = srcW / srcH;
  let w = Math.min(srcW, maxW);
  let h = Math.round(w / aspect);
  if (h > maxH) { h = maxH; w = Math.round(h * aspect); }
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width  = w;
    canvas.height = h;
  }
  return { w, h };
}

/**
 * Capture a single frame from a video element into an offscreen canvas.
 * Returns the canvas (can be used as an image source).
 */
export function captureVideoFrame(video) {
  const c = document.createElement('canvas');
  c.width  = video.videoWidth  || 640;
  c.height = video.videoHeight || 480;
  c.getContext('2d').drawImage(video, 0, 0);
  return c;
}

/**
 * Draw a loading spinner on a canvas context.
 */
export function drawSpinner(ctx, w, h, label = 'Loading...') {
  ctx.save();
  ctx.fillStyle = '#0f0f13';
  ctx.fillRect(0, 0, w, h);

  const cx = w / 2, cy = h / 2, r = 22;
  const now = Date.now() / 1000;
  ctx.strokeStyle = 'rgba(139,92,246,0.9)';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(cx, cy, r, now * 3, now * 3 + Math.PI * 1.4);
  ctx.stroke();

  ctx.fillStyle = 'rgba(200,200,220,0.8)';
  ctx.font = '12px Inter, system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, cx, cy + r + 18);
  ctx.restore();
}
