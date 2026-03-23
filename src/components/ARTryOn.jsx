/**
 * ARTryOn.jsx
 * Fully dynamic AR try-on.
 * - Receives real products[] from the API via props
 * - Derives frame style from each product's name/category
 * - Switcher shows actual product thumbnails from DB
 * - No hardcoded models
 */
import { useEffect, useRef, useState, useCallback } from 'react';

// ─── Derive AR frame style from product name ──────────────────────────────────
// This is the ONLY place that maps product → visual style.
// Add more rules here as new product categories are added.
function deriveStyle(name = '', category = '') {
  const n = (name + ' ' + category).toLowerCase();

  if (n.includes('aviator'))
    return { shape:'aviator', frameColor:'#c9a84c', templeColor:'#a07820', lensColor:'rgba(180,150,20,0.32)', rimWidth:2,   lensRx:1.0,  lensRy:1.15 };
  if (n.includes('wayfarer'))
    return { shape:'square',  frameColor:'#111111', templeColor:'#000000', lensColor:'rgba(5,5,20,0.55)',     rimWidth:6,   lensRx:1.05, lensRy:0.85 };
  if (n.includes('round') || n.includes('tortoise') || n.includes('circle'))
    return { shape:'round',   frameColor:'#7b3a10', templeColor:'#5a2a08', lensColor:'rgba(120,60,10,0.35)',  rimWidth:4,   lensRx:0.88, lensRy:0.95 };
  if (n.includes('cat'))
    return { shape:'cat',     frameColor:'#d4547a', templeColor:'#b03060', lensColor:'rgba(220,80,130,0.28)', rimWidth:3.5, lensRx:1.0,  lensRy:0.78 };
  if (n.includes('rimless'))
    return { shape:'round',   frameColor:'#b0b8c8', templeColor:'#8090a0', lensColor:'rgba(180,210,255,0.20)',rimWidth:1.2, lensRx:0.92, lensRy:0.88 };
  if (n.includes('blue') || n.includes('light') || n.includes('screen'))
    return { shape:'square',  frameColor:'#2563eb', templeColor:'#1d4ed8', lensColor:'rgba(37,99,235,0.22)',  rimWidth:3,   lensRx:1.02, lensRy:0.80 };
  if (n.includes('sport') || n.includes('wrap'))
    return { shape:'wrap',    frameColor:'#16a34a', templeColor:'#15803d', lensColor:'rgba(22,163,74,0.28)',  rimWidth:2.5, lensRx:1.1,  lensRy:0.75 };
  if (n.includes('vintage') || n.includes('retro') || n.includes('classic'))
    return { shape:'round',   frameColor:'#92400e', templeColor:'#78350f', lensColor:'rgba(146,64,14,0.30)',  rimWidth:3.5, lensRx:0.95, lensRy:1.0  };

  // Default: clean black square
  return   { shape:'square',  frameColor:'#1e293b', templeColor:'#0f172a', lensColor:'rgba(15,23,42,0.40)',  rimWidth:3,   lensRx:1.0,  lensRy:0.82 };
}

// ─── Landmark helper ──────────────────────────────────────────────────────────
function pt(lms, idx, w, h) {
  return { x: lms[idx].x * w, y: lms[idx].y * h };
}

// ─── Draw one lens ────────────────────────────────────────────────────────────
function drawLens(ctx, cx, cy, rx, ry, s, side) {
  ctx.save();
  ctx.beginPath();

  switch (s.shape) {
    case 'round':
      ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
      break;

    case 'aviator':
      ctx.moveTo(cx, cy - ry * 0.9);
      ctx.bezierCurveTo(cx+rx, cy-ry*0.9, cx+rx, cy+ry*0.5, cx+rx*0.6, cy+ry);
      ctx.bezierCurveTo(cx+rx*0.2, cy+ry*1.3, cx-rx*0.2, cy+ry*1.3, cx-rx*0.6, cy+ry);
      ctx.bezierCurveTo(cx-rx, cy+ry*0.5, cx-rx, cy-ry*0.9, cx, cy-ry*0.9);
      ctx.closePath();
      break;

    case 'square': {
      const r = Math.min(rx, ry) * 0.18;
      ctx.moveTo(cx-rx+r, cy-ry); ctx.lineTo(cx+rx-r, cy-ry);
      ctx.quadraticCurveTo(cx+rx, cy-ry, cx+rx, cy-ry+r);
      ctx.lineTo(cx+rx, cy+ry-r);
      ctx.quadraticCurveTo(cx+rx, cy+ry, cx+rx-r, cy+ry);
      ctx.lineTo(cx-rx+r, cy+ry);
      ctx.quadraticCurveTo(cx-rx, cy+ry, cx-rx, cy+ry-r);
      ctx.lineTo(cx-rx, cy-ry+r);
      ctx.quadraticCurveTo(cx-rx, cy-ry, cx-rx+r, cy-ry);
      ctx.closePath();
      break;
    }

    case 'cat':
      if (side === 'left') {
        ctx.moveTo(cx-rx, cy+ry*0.3);
        ctx.bezierCurveTo(cx-rx, cy-ry*0.5, cx-rx*0.3, cy-ry, cx+rx*0.2, cy-ry*1.1);
        ctx.bezierCurveTo(cx+rx*0.7, cy-ry*0.5, cx+rx, cy-ry*0.1, cx+rx, cy+ry*0.4);
        ctx.bezierCurveTo(cx+rx, cy+ry, cx-rx, cy+ry, cx-rx, cy+ry*0.3);
      } else {
        ctx.moveTo(cx+rx, cy+ry*0.3);
        ctx.bezierCurveTo(cx+rx, cy-ry*0.5, cx+rx*0.3, cy-ry, cx-rx*0.2, cy-ry*1.1);
        ctx.bezierCurveTo(cx-rx*0.7, cy-ry*0.5, cx-rx, cy-ry*0.1, cx-rx, cy+ry*0.4);
        ctx.bezierCurveTo(cx-rx, cy+ry, cx+rx, cy+ry, cx+rx, cy+ry*0.3);
      }
      ctx.closePath();
      break;

    case 'wrap':
      // Sporty wrap-around: wider, flatter
      ctx.ellipse(cx, cy, rx * 1.1, ry * 0.7, side === 'left' ? -0.15 : 0.15, 0, Math.PI * 2);
      break;

    default:
      ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  }

  ctx.fillStyle = s.lensColor;
  ctx.fill();
  ctx.strokeStyle = s.frameColor;
  ctx.lineWidth = s.rimWidth;
  ctx.stroke();
  ctx.restore();
}

// ─── Draw full glasses on face ────────────────────────────────────────────────
function drawGlasses(ctx, lms, w, h, s) {
  const lOuter = pt(lms, 33,  w, h);
  const lInner = pt(lms, 133, w, h);
  const rInner = pt(lms, 362, w, h);
  const rOuter = pt(lms, 263, w, h);
  const lEar   = pt(lms, 234, w, h);
  const rEar   = pt(lms, 454, w, h);
  const lTop   = pt(lms, 159, w, h);
  const lBot   = pt(lms, 145, w, h);
  const rTop   = pt(lms, 386, w, h);
  const rBot   = pt(lms, 374, w, h);

  const lCx = (lOuter.x + lInner.x) / 2;
  const lCy = (lTop.y  + lBot.y)  / 2;
  const rCx = (rInner.x + rOuter.x) / 2;
  const rCy = (rTop.y  + rBot.y)  / 2;

  const eyeSpan = Math.abs(rOuter.x - lOuter.x);
  const rx = eyeSpan * 0.235 * (s.lensRx || 1);
  const ry = eyeSpan * 0.235 * 0.68 * (s.lensRy || 1);

  const angle = Math.atan2(rCy - lCy, rCx - lCx);
  const midX  = (lCx + rCx) / 2;
  const midY  = (lCy + rCy) / 2;

  ctx.save();
  ctx.translate(midX, midY);
  ctx.rotate(angle);
  ctx.translate(-midX, -midY);

  drawLens(ctx, lCx, lCy, rx, ry, s, 'left');
  drawLens(ctx, rCx, rCy, rx, ry, s, 'right');

  // Bridge
  ctx.beginPath();
  ctx.moveTo(lInner.x + rx * 0.05, lCy);
  ctx.bezierCurveTo(
    lInner.x + (rInner.x - lInner.x) * 0.3, lCy + ry * 0.5,
    rInner.x - (rInner.x - lInner.x) * 0.3, rCy + ry * 0.5,
    rInner.x - rx * 0.05, rCy
  );
  ctx.strokeStyle = s.frameColor;
  ctx.lineWidth = s.rimWidth * 0.85;
  ctx.stroke();

  // Temples
  ctx.strokeStyle = s.templeColor;
  ctx.lineWidth = s.rimWidth * 0.7;
  ctx.beginPath();
  ctx.moveTo(lOuter.x - rx * 0.05, lCy);
  ctx.bezierCurveTo(lOuter.x - rx * 0.6, lCy, lEar.x + 15, lEar.y - 8, lEar.x, lEar.y);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(rOuter.x + rx * 0.05, rCy);
  ctx.bezierCurveTo(rOuter.x + rx * 0.6, rCy, rEar.x - 15, rEar.y - 8, rEar.x, rEar.y);
  ctx.stroke();

  ctx.restore();
}

// ─── Face shape ───────────────────────────────────────────────────────────────
function detectFaceShape(lms, w, h) {
  const ratio = Math.abs(pt(lms,152,w,h).y - pt(lms,10,w,h).y) /
                Math.abs(pt(lms,454,w,h).x - pt(lms,234,w,h).x);
  if (ratio > 1.4)  return 'Oblong';
  if (ratio > 1.2)  return 'Oval';
  if (ratio > 0.95) return 'Round';
  return 'Square';
}

// ─── Load FaceMesh from CDN ───────────────────────────────────────────────────
function loadFaceMesh() {
  return new Promise((resolve, reject) => {
    if (window.FaceMesh) { resolve(window.FaceMesh); return; }
    const s = document.createElement('script');
    s.src = 'https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh@0.4/face_mesh.js';
    s.crossOrigin = 'anonymous';
    s.onload  = () => window.FaceMesh ? resolve(window.FaceMesh) : reject(new Error('FaceMesh missing'));
    s.onerror = () => reject(new Error('Script load failed'));
    document.head.appendChild(s);
  });
}

// ─── Main component ───────────────────────────────────────────────────────────
// Props:
//   products[]        — full product list from API
//   selectedProduct   — currently selected product object
//   onSelectProduct   — callback(product) when user switches product in AR
//   onCapture         — callback(dataUrl)
//   onClose           — callback to exit AR
function ARTryOn({ products = [], selectedProduct, onSelectProduct, onCapture, onClose }) {
  const videoRef    = useRef(null);
  const canvasRef   = useRef(null);
  const streamRef   = useRef(null);
  const faceMeshRef = useRef(null);
  const rafRef      = useRef(null);
  // styleRef always holds the latest derived style so the render loop
  // picks it up immediately without restarting the camera
  const styleRef    = useRef(deriveStyle(selectedProduct?.name, selectedProduct?.category));

  const [tracking, setTracking]   = useState(false);
  const [error, setError]         = useState('');
  const [captured, setCaptured]   = useState(null);
  const [faceShape, setFaceShape] = useState('');
  const [status, setStatus]       = useState('Starting camera...');

  // Update styleRef whenever selected product changes
  useEffect(() => {
    styleRef.current = deriveStyle(selectedProduct?.name, selectedProduct?.category);
  }, [selectedProduct?.name, selectedProduct?.category]);

  // ── Camera + FaceMesh (runs once) ─────────────────────────────────────────
  useEffect(() => {
    let cancelled = false;
    let frameCount = 0;

    async function init() {
      setStatus('Requesting camera access...');
      let stream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: 'user' },
          audio: false,
        });
      } catch {
        if (!cancelled) setError('Camera access denied. Please allow camera and reload.');
        return;
      }
      if (cancelled) { stream.getTracks().forEach(t => t.stop()); return; }

      streamRef.current = stream;
      const video = videoRef.current;
      video.srcObject = stream;
      await video.play();
      if (cancelled) return;

      const canvas = canvasRef.current;
      canvas.width  = video.videoWidth  || 1280;
      canvas.height = video.videoHeight || 720;

      setStatus('Loading face detection...');
      let FaceMeshClass;
      try { FaceMeshClass = await loadFaceMesh(); }
      catch { if (!cancelled) setError('Failed to load face detection. Check internet connection.'); return; }
      if (cancelled) return;

      const faceMesh = new FaceMeshClass({
        locateFile: f => `https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh@0.4/${f}`,
      });
      faceMesh.setOptions({
        maxNumFaces: 1,
        refineLandmarks: true,
        minDetectionConfidence: 0.55,
        minTrackingConfidence: 0.55,
      });

      faceMesh.onResults((results) => {
        if (cancelled) return;
        const w = canvas.width, h = canvas.height;
        const ctx = canvas.getContext('2d');

        // Draw mirrored video frame
        ctx.save();
        ctx.translate(w, 0);
        ctx.scale(-1, 1);
        ctx.drawImage(video, 0, 0, w, h);
        ctx.restore();

        if (results.multiFaceLandmarks?.length) {
          setTracking(true);
          setStatus('Face detected ✓');
          const mirrored = results.multiFaceLandmarks[0].map(p => ({ ...p, x: 1 - p.x }));
          // Always use latest style from ref — no camera restart needed on product switch
          drawGlasses(ctx, mirrored, w, h, styleRef.current);
          frameCount++;
          if (frameCount % 60 === 0) setFaceShape(detectFaceShape(mirrored, w, h));
        } else {
          setTracking(false);
          setStatus('Align your face to the camera...');
        }
      });

      faceMeshRef.current = faceMesh;
      setStatus('Align your face to the camera...');

      async function loop() {
        if (cancelled) return;
        if (video.readyState >= 2) await faceMesh.send({ image: video });
        rafRef.current = requestAnimationFrame(loop);
      }
      rafRef.current = requestAnimationFrame(loop);
    }

    init();
    return () => {
      cancelled = true;
      cancelAnimationFrame(rafRef.current);
      streamRef.current?.getTracks().forEach(t => t.stop());
      faceMeshRef.current?.close();
    };
  }, []); // empty — camera starts once, style changes via ref

  const handleCapture = useCallback(() => {
    const dataUrl = canvasRef.current?.toDataURL('image/png');
    if (!dataUrl) return;
    setCaptured(dataUrl);
    onCapture?.(dataUrl);
  }, [onCapture]);

  const handleDownload = useCallback(() => {
    if (!captured) return;
    const a = document.createElement('a');
    a.href = captured;
    a.download = `ar-tryon-${Date.now()}.png`;
    a.click();
  }, [captured]);

  const currentStyle = deriveStyle(selectedProduct?.name, selectedProduct?.category);

  return (
    <div className="ar-overlay fixed inset-0 z-50 bg-black">
      <video ref={videoRef} className="absolute inset-0 h-full w-full object-cover opacity-0 pointer-events-none" playsInline muted />
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full object-cover" />

      {/* ── Top bar ── */}
      <div className="ar-topbar absolute left-0 right-0 top-0 flex items-center justify-between px-5 py-4">
        <div className="flex items-center gap-3 min-w-0">
          <span className={`ar-status-dot flex-shrink-0 ${tracking ? 'tracking' : 'waiting'}`} />
          <span className="text-sm font-semibold text-white truncate">{status}</span>
          {faceShape && <span className="ar-badge flex-shrink-0">{faceShape} Face</span>}
        </div>
        <button onClick={onClose} className="ar-close-btn flex-shrink-0 ml-3">✕ Exit AR</button>
      </div>

      {/* ── Currently trying strip ── */}
      {selectedProduct && (
        <div className="absolute left-1/2 top-16 -translate-x-1/2 ar-suggestion flex items-center gap-2 max-w-sm">
          <span
            className="h-3 w-3 rounded-full flex-shrink-0 border border-white/30"
            style={{ background: currentStyle.frameColor, boxShadow: `0 0 8px ${currentStyle.frameColor}` }}
          />
          <span className="text-xs font-semibold text-white truncate">
            Trying: {selectedProduct.name}
          </span>
          <span className="text-[10px] text-cyan-300 flex-shrink-0">
            · ${selectedProduct.price}
          </span>
        </div>
      )}

      {error && (
        <div className="absolute inset-x-4 top-24 rounded-xl bg-red-500/80 px-4 py-3 text-sm text-white backdrop-blur-sm">
          {error}
        </div>
      )}

      {/* ── Bottom: real product switcher + capture ── */}
      <div className="ar-controls absolute bottom-0 left-0 right-0 flex flex-col items-center gap-3 px-4 pb-8 pt-4">

        {/* Product thumbnails from DB */}
        {products.length > 1 && (
          <div className="ar-frames-row flex gap-2 overflow-x-auto pb-1 w-full">
            {products.map(p => {
              const s = deriveStyle(p.name, p.category);
              const isActive = p.id === selectedProduct?.id;
              return (
                <button
                  key={p.id}
                  onClick={() => onSelectProduct?.(p)}
                  className={`ar-product-thumb ${isActive ? 'active' : ''}`}
                  style={{ '--thumb-color': s.frameColor }}
                  title={p.name}
                >
                  {p.image
                    ? <img src={p.image} alt={p.name} className="ar-thumb-img" />
                    : <span className="ar-thumb-swatch" style={{ background: s.frameColor }} />
                  }
                  <span className="ar-thumb-label">{p.name}</span>
                </button>
              );
            })}
          </div>
        )}

        <div className="flex gap-4">
          <button onClick={handleCapture} className="ar-action-btn capture">📸 Capture</button>
          {captured && (
            <button onClick={handleDownload} className="ar-action-btn download">⬇ Save</button>
          )}
        </div>
      </div>

      {/* Captured preview */}
      {captured && (
        <div className="ar-preview absolute bottom-40 right-5">
          <img src={captured} alt="Captured" className="h-24 w-36 rounded-xl border-2 border-cyan-400 object-cover shadow-xl" />
          <button
            onClick={() => setCaptured(null)}
            className="absolute -right-2 -top-2 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-xs text-white"
          >✕</button>
        </div>
      )}
    </div>
  );
}

export default ARTryOn;
