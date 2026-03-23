/**
 * mediapipeService.js
 * Two independent FaceMesh instances (buyer + mannequin).
 *
 * Improvements:
 *  - Frame-skip guard: if a send() is already in-flight, skip the frame
 *    rather than queuing — prevents latency buildup under slow detection
 *  - Higher tracking confidence for mannequin (more stable on video)
 *  - Separate instances so buyer/mannequin never share result callbacks
 */

const CDN = 'https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh@0.4';

function loadScript(src) {
  return new Promise((resolve, reject) => {
    if (document.querySelector(`script[src="${src}"]`)) { resolve(); return; }
    const s = document.createElement('script');
    s.src = src;
    s.crossOrigin = 'anonymous';
    s.onload  = resolve;
    s.onerror = () => reject(new Error(`Failed to load: ${src}`));
    document.head.appendChild(s);
  });
}

let _scriptLoaded = false;
async function ensureScript() {
  if (_scriptLoaded) return;
  await loadScript(`${CDN}/face_mesh.js`);
  if (!window.FaceMesh) throw new Error('FaceMesh not available after script load');
  _scriptLoaded = true;
}

export async function createFaceMesh(opts = {}) {
  await ensureScript();
  const fm = new window.FaceMesh({ locateFile: f => `${CDN}/${f}` });
  fm.setOptions({
    maxNumFaces:            1,
    refineLandmarks:        opts.refined      ?? true,
    minDetectionConfidence: opts.minDetection ?? 0.5,
    minTrackingConfidence:  opts.minTracking  ?? 0.5,
  });
  return fm;
}

/**
 * Send one frame to FaceMesh and return landmarks (or null).
 * The `busy` flag prevents queuing multiple frames — if already processing,
 * returns the last known result immediately.
 */
export function createDetector(faceMesh) {
  let _busy    = false;
  let _lastLms = null;

  return async function detect(imageSource) {
    if (_busy) return _lastLms; // skip frame, return last known

    _busy = true;
    try {
      const lms = await new Promise((resolve) => {
        faceMesh.onResults((r) => resolve(r.multiFaceLandmarks?.[0] ?? null));
        faceMesh.send({ image: imageSource }).catch(() => resolve(null));
      });
      _lastLms = lms;
      return lms;
    } catch {
      return _lastLms;
    } finally {
      _busy = false;
    }
  };
}

// ─── Singletons ───────────────────────────────────────────────────────────────

let _buyerFM = null, _buyerDetect = null;
let _mannFM  = null, _mannDetect  = null;

export async function getBuyerDetector() {
  if (!_buyerFM) {
    _buyerFM     = await createFaceMesh({ minDetection: 0.55, minTracking: 0.6, refined: true });
    _buyerDetect = createDetector(_buyerFM);
  }
  return _buyerDetect;
}

export async function getMannequinDetector() {
  if (!_mannFM) {
    // Mannequin: slightly lower detection threshold (mannequin faces can be unusual),
    // but higher tracking confidence once found (video is stable)
    _mannFM     = await createFaceMesh({ minDetection: 0.42, minTracking: 0.65, refined: true });
    _mannDetect = createDetector(_mannFM);
  }
  return _mannDetect;
}

// Keep legacy exports for backward compat
export async function getBuyerFaceMesh()      { return _buyerFM  || (_buyerFM  = await createFaceMesh({ minDetection: 0.55, minTracking: 0.6 })); }
export async function getMannequinFaceMesh()  { return _mannFM   || (_mannFM   = await createFaceMesh({ minDetection: 0.42, minTracking: 0.65 })); }
export function detectFace(fm, src) {
  return new Promise(resolve => {
    fm.onResults(r => resolve(r.multiFaceLandmarks?.[0] ?? null));
    fm.send({ image: src }).catch(() => resolve(null));
  });
}

export function destroyFaceMeshInstances() {
  try { _buyerFM?.close(); } catch (_) {}
  try { _mannFM?.close();  } catch (_) {}
  _buyerFM = null; _buyerDetect = null;
  _mannFM  = null; _mannDetect  = null;
}
