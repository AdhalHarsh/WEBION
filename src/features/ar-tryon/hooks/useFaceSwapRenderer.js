/**
 * useFaceSwapRenderer.js
 * Core per-frame rendering pipeline.
 *
 * Improvements:
 *  - Reads mannequin landmarks via getLandmarks() ref (no React state latency)
 *  - Buyer detection throttled: every 2nd frame in live mode (halves CPU load)
 *  - Selfie mode: detect once, cache landmarks, skip re-detection every frame
 *  - OneEuroFilter on transform (via TransformSmoother)
 *  - LandmarkSmoother on buyer landmarks
 *  - Scale sanity check: if computed scale deviates >40% from last frame, clamp it
 */

import { useEffect, useRef, useCallback, useState } from 'react';
import { getBuyerDetector } from '../services/mediapipeService.js';
import { getAnchorPoints, computeSimilarityTransform } from '../utils/faceAlignment.js';
import { blendFaceOntoMannequin, drawStatusOverlay } from '../utils/faceBlending.js';
import { TransformSmoother, LandmarkSmoother, HoldBuffer } from '../utils/smoothing.js';
import { fitCanvas, drawSpinner } from '../utils/canvasHelpers.js';
import { VideoProcessor } from '../VideoProcessor.js';

const BUYER_HOLD_FRAMES  = 10;
const DETECT_EVERY_N     = 2;   // detect buyer face every N frames (live mode)

export function useFaceSwapRenderer({
  outputCanvasRef,
  sellerVideoRef,
  getBuyerSource,
  getLandmarks,      // () => mannequin landmarks ref (sync, no state latency)
  active,
}) {
  const detectRef       = useRef(null);
  const processorRef    = useRef(new VideoProcessor());
  const xformSmooth     = useRef(new TransformSmoother());
  const buyerSmoother   = useRef(new LandmarkSmoother(3.0, 0.025));
  const buyerHold       = useRef(new HoldBuffer(BUYER_HOLD_FRAMES));
  const frameCount      = useRef(0);
  const cachedBuyerLms  = useRef(null);  // selfie mode: cached after first detection
  const lastScale       = useRef(null);

  const [renderStatus, setRenderStatus] = useState('idle');

  useEffect(() => {
    if (!active) { processorRef.current.stop(); return; }

    let cancelled = false;

    async function init() {
      setRenderStatus('loading');
      try {
        detectRef.current = await getBuyerDetector();
      } catch {
        setRenderStatus('error');
        return;
      }
      if (cancelled) return;
      setRenderStatus('ready');
      processorRef.current.start(renderFrame);
    }

    async function renderFrame() {
      const canvas = outputCanvasRef.current;
      if (!canvas) return;

      const ctx = canvas.getContext('2d');
      const seller = sellerVideoRef?.current;

      // ── Determine seller source dimensions ──────────────────────────────
      const isVideo  = seller instanceof HTMLVideoElement;
      const isCanvas = seller instanceof HTMLCanvasElement;
      const vW = isVideo  ? (seller.videoWidth  || 640)
               : isCanvas ? (seller.width        || 640)
               : 640;
      const vH = isVideo  ? (seller.videoHeight || 480)
               : isCanvas ? (seller.height       || 480)
               : 480;

      fitCanvas(canvas, vW, vH, 720, 540);
      const W = canvas.width, H = canvas.height;

      // ── Draw seller frame ────────────────────────────────────────────────
      const sellerReady = isVideo  ? seller.readyState >= 2
                        : isCanvas ? true
                        : false;

      if (seller && sellerReady) {
        ctx.drawImage(seller, 0, 0, W, H);
      } else {
        drawSpinner(ctx, W, H, 'Waiting for seller stream...');
        return;
      }

      // ── Get buyer source ─────────────────────────────────────────────────
      const buyerSrc = getBuyerSource();
      if (!buyerSrc) {
        drawStatusOverlay(ctx, W, H, 'Waiting for your face source...', 'rgba(180,180,255,0.9)');
        return;
      }

      // ── Detect buyer face ────────────────────────────────────────────────
      frameCount.current++;
      const isSelfie = !(buyerSrc.src instanceof HTMLVideoElement);

      let rawBuyerLms = null;

      if (isSelfie) {
        // Selfie: detect once and cache — no need to re-detect every frame
        if (!cachedBuyerLms.current) {
          rawBuyerLms = await detectRef.current(buyerSrc.src);
          if (rawBuyerLms) cachedBuyerLms.current = rawBuyerLms;
        } else {
          rawBuyerLms = cachedBuyerLms.current;
        }
      } else {
        // Live webcam: detect every DETECT_EVERY_N frames
        if (frameCount.current % DETECT_EVERY_N === 0) {
          rawBuyerLms = await detectRef.current(buyerSrc.src);
        } else {
          rawBuyerLms = buyerHold.current._last; // use last known without re-detecting
        }
      }

      const heldBuyerLms = buyerHold.current.update(rawBuyerLms);
      if (!heldBuyerLms) {
        drawStatusOverlay(ctx, W, H, 'Align your face to the camera');
        return;
      }

      // Smooth buyer landmarks
      const buyerLms = buyerSmoother.current.smooth(heldBuyerLms, performance.now());

      // ── Get mannequin landmarks (sync ref, no state latency) ─────────────
      const mannLms = getLandmarks?.();
      if (!mannLms) {
        drawStatusOverlay(ctx, W, H, 'Looking for mannequin face...', 'rgba(255,220,100,0.9)');
        return;
      }

      // ── Compute transform ────────────────────────────────────────────────
      const srcAnchors = getAnchorPoints(buyerLms, buyerSrc.w, buyerSrc.h);
      const dstAnchors = getAnchorPoints(mannLms,  W, H);
      const rawXform   = computeSimilarityTransform(srcAnchors, dstAnchors);

      // Extra scale sanity: clamp per-frame scale delta to ±20%
      if (lastScale.current !== null) {
        const maxDelta = lastScale.current * 0.20;
        rawXform.scale = Math.max(
          lastScale.current - maxDelta,
          Math.min(lastScale.current + maxDelta, rawXform.scale)
        );
      }
      lastScale.current = rawXform.scale;

      const xform = xformSmooth.current.update(rawXform, performance.now());

      // ── Blend ────────────────────────────────────────────────────────────
      blendFaceOntoMannequin(
        ctx,
        buyerSrc.src,
        buyerLms,
        mannLms,
        xform,
        buyerSrc.w, buyerSrc.h,
        W, H,
        { opacity: 0.94, maskExpandX: 1.05, maskExpandY: 1.10,
          colorCorrect: true, seamBlend: true }
      );

      setRenderStatus('running');
    }

    init();

    return () => {
      cancelled = true;
      processorRef.current.stop();
      xformSmooth.current.reset();
      buyerSmoother.current.reset();
      buyerHold.current.reset();
      cachedBuyerLms.current = null;
      lastScale.current = null;
      frameCount.current = 0;
    };
  }, [active]);

  const resetSmoothers = useCallback(() => {
    xformSmooth.current.reset();
    buyerSmoother.current.reset();
    buyerHold.current.reset();
    cachedBuyerLms.current = null;
    lastScale.current = null;
    frameCount.current = 0;
  }, []);

  return { renderStatus, resetSmoothers };
}
