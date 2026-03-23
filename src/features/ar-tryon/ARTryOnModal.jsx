/**
 * ARTryOnModal.jsx
 * AR Virtual Try-On modal — production quality face swap.
 *
 * SCENARIO:
 *  - sellerVideoRef: the seller's live video element (from VideoContainer / WebRTC)
 *  - Buyer uploads selfie OR uses webcam
 *  - System detects mannequin face in seller stream
 *  - Buyer face is warped, masked, and blended onto mannequin face per frame
 *  - Output rendered to a canvas the buyer sees in real time
 *
 * INTEGRATION:
 *  Pass `sellerVideoRef` from the parent (LiveStreamPage / VideoContainer).
 *  If not available (product page), pass `mannequinImageSrc` instead —
 *  the modal will create a static video-like source from the image.
 *
 * Props:
 *  sellerVideoRef    {React.RefObject}  - ref to seller <video> element (live mode)
 *  mannequinImageSrc {string}           - fallback: product image URL (static mode)
 *  productName       {string}
 *  onClose           {Function}
 */

import { useEffect, useRef, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useBuyerFaceCapture }   from './hooks/useBuyerFaceCapture.js';
import { useMannequinTracking }  from './hooks/useMannequinTracking.js';
import { useFaceSwapRenderer }   from './hooks/useFaceSwapRenderer.js';
import FaceSourcePicker          from './components/FaceSourcePicker.jsx';
import ProcessedCanvas           from './components/ProcessedCanvas.jsx';
import { loadImage }             from './utils/canvasHelpers.js';
import { destroyFaceMeshInstances } from './services/mediapipeService.js';

export default function ARTryOnModal({
  sellerVideoRef,
  mannequinImageSrc,
  productName,
  onClose,
}) {
  const [mode,    setMode]    = useState('live');   // 'live' | 'selfie'
  const [arOn,    setArOn]    = useState(false);    // AR processing on/off
  const [captured, setCaptured] = useState(null);

  // ── Static image fallback (product page, no live stream) ──────────────────
  // We create a hidden <video>-like canvas that holds the static image,
  // so the mannequin tracker can process it the same way as a video.
  const staticVideoRef = useRef(null);   // <video> element playing a static frame
  const staticCanvasRef = useRef(null);  // offscreen canvas used as image source
  const [staticReady, setStaticReady] = useState(false);

  // Determine which video source to use for mannequin tracking
  const mannequinSourceRef = sellerVideoRef ?? staticVideoRef;

  // ── Load static image into a canvas (fallback) ────────────────────────────
  useEffect(() => {
    if (sellerVideoRef || !mannequinImageSrc) return;
    let cancelled = false;

    loadImage(mannequinImageSrc).then((img) => {
      if (cancelled) return;
      const c = document.createElement('canvas');
      c.width  = img.naturalWidth;
      c.height = img.naturalHeight;
      c.getContext('2d').drawImage(img, 0, 0);
      staticCanvasRef.current = c;

      // Attach to a hidden video-like element via a MediaStream from the canvas
      // so useMannequinTracking can call .readyState on it.
      // Simpler: just expose the canvas directly via a custom ref wrapper.
      // We'll use a plain object that mimics the video interface.
      staticVideoRef.current = {
        readyState: 4,
        paused: false,
        videoWidth:  img.naturalWidth,
        videoHeight: img.naturalHeight,
        // drawImage-compatible: the canvas itself
        _canvas: c,
      };
      setStaticReady(true);
    }).catch(() => {});

    return () => { cancelled = true; };
  }, [mannequinImageSrc, sellerVideoRef]);

  // ── Buyer face capture ─────────────────────────────────────────────────────
  const {
    videoRef: buyerVideoRef,
    camError,
    camReady,
    selfieReady,
    getBuyerSource,
    handleSelfieUpload,
    recapture,
  } = useBuyerFaceCapture(mode);

  // ── Mannequin tracking ─────────────────────────────────────────────────────
  // For static image: wrap canvas in a proxy that looks like a video element
  const trackingSourceRef = useRef(null);
  useEffect(() => {
    if (sellerVideoRef) {
      trackingSourceRef.current = sellerVideoRef.current;
    } else if (staticCanvasRef.current) {
      // Proxy object: useMannequinTracking checks readyState and calls detectFace(fm, source)
      // MediaPipe accepts HTMLCanvasElement directly
      trackingSourceRef.current = staticCanvasRef.current;
    }
  }, [sellerVideoRef, staticReady]);

  // Build a ref-like object for useMannequinTracking
  const mannSourceRef = useRef(null);
  useEffect(() => {
    mannSourceRef.current = sellerVideoRef
      ? sellerVideoRef.current
      : staticCanvasRef.current ?? null;
  });
  // Wrap in a ref so the hook gets a stable ref object
  const stableMannRef = useRef({ current: null });
  useEffect(() => {
    const update = () => {
      stableMannRef.current.current = sellerVideoRef
        ? sellerVideoRef.current
        : staticCanvasRef.current ?? null;
    };
    update();
    const id = setInterval(update, 500);
    return () => clearInterval(id);
  }, [sellerVideoRef, staticReady]);

  const { landmarks: mannLandmarks, status: mannStatus, getLandmarks } = useMannequinTracking(
    stableMannRef.current,
    arOn
  );

  // ── Output canvas ──────────────────────────────────────────────────────────
  const outputCanvasRef = useRef(null);

  // Build a seller video ref for the renderer
  // For static mode, we need to pass the canvas as the "video"
  const rendererSellerRef = useRef({ current: null });
  useEffect(() => {
    const update = () => {
      rendererSellerRef.current.current = sellerVideoRef
        ? sellerVideoRef.current
        : staticCanvasRef.current ?? null;
    };
    update();
    const id = setInterval(update, 500);
    return () => clearInterval(id);
  }, [sellerVideoRef, staticReady]);

  const { renderStatus, resetSmoothers } = useFaceSwapRenderer({
    outputCanvasRef,
    sellerVideoRef: rendererSellerRef.current,
    getBuyerSource,
    getLandmarks,
    active: arOn,
  });

  // ── Cleanup on unmount ─────────────────────────────────────────────────────
  useEffect(() => {
    return () => {
      destroyFaceMeshInstances();
    };
  }, []);

  // ── Capture ────────────────────────────────────────────────────────────────
  const handleCapture = useCallback(() => {
    const url = outputCanvasRef.current?.toDataURL('image/png');
    if (url) setCaptured(url);
  }, []);

  const handleDownload = useCallback(() => {
    if (!captured) return;
    const a = document.createElement('a');
    a.href = captured;
    a.download = `ar-tryon-${Date.now()}.png`;
    a.click();
  }, [captured]);

  const handleModeChange = (m) => {
    setMode(m);
    setCaptured(null);
    resetSmoothers();
  };

  const isReady = renderStatus !== 'idle' && renderStatus !== 'loading';

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-[100] flex items-center justify-center bg-black/85 backdrop-blur-sm p-3"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
      >
        <motion.div
          className="relative w-full max-w-2xl rounded-2xl border border-white/15 bg-[#0f0f13] shadow-2xl overflow-hidden flex flex-col max-h-[95vh]"
          initial={{ scale: 0.93, y: 24 }}
          animate={{ scale: 1, y: 0 }}
          exit={{ scale: 0.93, y: 24 }}
          transition={{ type: 'spring', stiffness: 280, damping: 26 }}
        >
          {/* ── Header ── */}
          <div className="flex items-center justify-between border-b border-white/10 px-5 py-3 flex-shrink-0">
            <div>
              <p className="text-[10px] uppercase tracking-widest text-violet-300">AR Virtual Try-On</p>
              <h2 className="text-sm font-semibold text-white truncate max-w-xs">{productName}</h2>
            </div>
            <button
              onClick={onClose}
              className="rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs text-slate-300 hover:bg-white/10 transition-colors"
            >
              ✕ Close
            </button>
          </div>

          {/* ── Scrollable body ── */}
          <div className="overflow-y-auto flex-1 px-5 py-4 space-y-4">

            {/* Face source picker */}
            <FaceSourcePicker
              mode={mode}
              onModeChange={handleModeChange}
              camReady={camReady}
              camError={camError}
              selfieReady={selfieReady}
              videoRef={buyerVideoRef}
              onSelfieUpload={handleSelfieUpload}
              onRecapture={recapture}
            />

            {/* AR start/stop */}
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => { setArOn(v => !v); resetSmoothers(); }}
                className={`rounded-xl px-5 py-2 text-xs font-semibold transition-all ${
                  arOn
                    ? 'bg-red-600/80 text-white hover:bg-red-600'
                    : 'bg-violet-600 text-white hover:bg-violet-500 shadow-lg shadow-violet-500/25'
                }`}
              >
                {arOn ? '⏹ Stop AR' : '▶ Start AR Try-On'}
              </button>
              {arOn && (
                <span className="text-xs text-slate-400">
                  {mannStatus === 'tracking'
                    ? 'Mannequin face locked ✓'
                    : mannStatus === 'loading'
                    ? 'Loading detector...'
                    : 'Searching for mannequin face...'}
                </span>
              )}
            </div>

            {/* Output canvas */}
            <ProcessedCanvas
              canvasRef={outputCanvasRef}
              mannStatus={mannStatus}
              renderStatus={renderStatus}
              isReady={isReady || !arOn}
            />

            {/* Tip */}
            {!arOn && (
              <p className="text-xs text-slate-500 text-center">
                {sellerVideoRef
                  ? 'Press "Start AR Try-On" to see your face on the mannequin in the live stream.'
                  : 'Press "Start AR Try-On" to see your face placed on the product mannequin.'}
              </p>
            )}
          </div>

          {/* ── Footer controls ── */}
          <div className="flex items-center justify-between border-t border-white/10 px-5 py-3 flex-shrink-0">
            <div className="flex gap-2">
              <button
                type="button"
                onClick={handleCapture}
                disabled={!arOn}
                className="rounded-xl bg-violet-600 px-4 py-2 text-xs font-semibold text-white hover:bg-violet-500 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
              >
                📸 Capture
              </button>
              {captured && (
                <button
                  type="button"
                  onClick={handleDownload}
                  className="rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold text-slate-200 hover:bg-white/10 transition-colors"
                >
                  ⬇ Save
                </button>
              )}
            </div>

            {captured && (
              <div className="relative">
                <img
                  src={captured}
                  alt="Captured"
                  className="h-12 w-18 rounded-xl border border-violet-400/50 object-cover shadow-lg"
                />
                <button
                  onClick={() => setCaptured(null)}
                  className="absolute -right-1.5 -top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[9px] text-white"
                >✕</button>
              </div>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
