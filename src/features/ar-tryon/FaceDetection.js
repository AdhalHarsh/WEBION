/**
 * FaceDetection.js
 * Loads MediaPipe FaceMesh and extracts normalized landmarks.
 * Also loads MediaPipe Pose for optional shoulder detection.
 */

const CDN = 'https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh@0.4';

function loadScript(src) {
  return new Promise((resolve, reject) => {
    if (document.querySelector(`script[src="${src}"]`)) { resolve(); return; }
    const s = document.createElement('script');
    s.src = src;
    s.crossOrigin = 'anonymous';
    s.onload = resolve;
    s.onerror = () => reject(new Error(`Failed to load: ${src}`));
    document.head.appendChild(s);
  });
}

export async function loadFaceMesh() {
  if (window.__faceMeshInstance) return window.__faceMeshInstance;

  await loadScript(`${CDN}/face_mesh.js`);

  if (!window.FaceMesh) throw new Error('FaceMesh not available after script load');

  const fm = new window.FaceMesh({
    locateFile: (f) => `${CDN}/${f}`,
  });

  fm.setOptions({
    maxNumFaces: 1,
    refineLandmarks: true,
    minDetectionConfidence: 0.5,
    minTrackingConfidence: 0.5,
  });

  window.__faceMeshInstance = fm;
  return fm;
}

/**
 * Key landmark indices for face swap alignment.
 * Using stable points: left eye outer, right eye outer, nose tip, chin.
 */
export const LANDMARKS = {
  LEFT_EYE_OUTER:  33,
  RIGHT_EYE_OUTER: 263,
  LEFT_EYE_INNER:  133,
  RIGHT_EYE_INNER: 362,
  NOSE_TIP:        1,
  CHIN:            152,
  LEFT_EAR:        234,
  RIGHT_EAR:       454,
  FOREHEAD:        10,
  LEFT_MOUTH:      61,
  RIGHT_MOUTH:     291,
  // Face oval contour indices (subset for mask)
  OVAL: [10,338,297,332,284,251,389,356,454,323,361,288,397,365,379,378,400,377,152,148,176,149,150,136,172,58,132,93,234,127,162,21,54,103,67,109],
};

/**
 * Extract pixel coordinates from normalized landmarks.
 */
export function getLandmarkPx(landmarks, idx, width, height) {
  const lm = landmarks[idx];
  return { x: lm.x * width, y: lm.y * height };
}

/**
 * Get face bounding box from landmarks.
 */
export function getFaceBounds(landmarks, width, height) {
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const lm of landmarks) {
    const x = lm.x * width;
    const y = lm.y * height;
    if (x < minX) minX = x;
    if (y < minY) minY = y;
    if (x > maxX) maxX = x;
    if (y > maxY) maxY = y;
  }
  return { x: minX, y: minY, w: maxX - minX, h: maxY - minY };
}
