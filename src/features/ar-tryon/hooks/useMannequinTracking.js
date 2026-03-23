/**
 * useMannequinTracking.js
 * Tracks the mannequin face in the seller live video.
 * Uses OneEuroFilter per landmark + hold buffer + throttled React state.
 */

import { useEffect, useRef, useState, useCallback } from 'react';
import { getMannequinDetector } from '../services/mediapipeService.js';
import { LandmarkSmoother, HoldBuffer } from '../utils/smoothing.js';

const HOLD_FRAMES     = 15;
const STATE_UPDATE_MS = 50;

export function useMannequinTracking(sellerVideoRef, active) {
  const detectRef    = useRef(null);
  const smoother     = useRef(new LandmarkSmoother(2.0, 0.015));
  const holdBuf      = useRef(new HoldBuffer(HOLD_FRAMES));
  const lmsRef       = useRef(null);
  const runningRef   = useRef(false);
  const rafRef       = useRef(null);
  const lastStateUpd = useRef(0);

  const [landmarks, setLandmarks] = useState(null);
  const [status,    setStatus]    = useState('idle');
  const [error,     setError]     = useState('');

  useEffect(() => {
    if (!active) {
      runningRef.current = false;
      cancelAnimationFrame(rafRef.current);
      return;
    }

    let cancelled = false;

    async function init() {
      setStatus('loading');
      try {
        detectRef.current = await getMannequinDetector();
      } catch (e) {
        if (!cancelled) { setError(e.message); setStatus('error'); }
        return;
      }
      if (cancelled) return;
      setStatus('lost');
      runningRef.current = true;
      rafRef.current = requestAnimationFrame(loop);
    }

    async function loop(timestamp) {
      if (cancelled || !runningRef.current) return;

      const src      = sellerVideoRef?.current;
      const isVideo  = src instanceof HTMLVideoElement;
      const isCanvas = src instanceof HTMLCanvasElement;
      const ready    = isVideo  ? (src.readyState >= 2 && !src.paused)
                     : isCanvas ? true
                     : false;

      if (src && ready) {
        const raw  = await detectRef.current(src);
        const held = holdBuf.current.update(raw);

        if (held) {
          lmsRef.current = smoother.current.smooth(held, timestamp);
          if (timestamp - lastStateUpd.current > STATE_UPDATE_MS) {
            lastStateUpd.current = timestamp;
            setLandmarks(lmsRef.current);
            setStatus('tracking');
          }
        } else {
          lmsRef.current = null;
          if (timestamp - lastStateUpd.current > STATE_UPDATE_MS) {
            lastStateUpd.current = timestamp;
            setLandmarks(null);
            setStatus('lost');
          }
        }
      }

      rafRef.current = requestAnimationFrame(loop);
    }

    init();

    return () => {
      cancelled = true;
      runningRef.current = false;
      cancelAnimationFrame(rafRef.current);
      smoother.current.reset();
      holdBuf.current.reset();
      lmsRef.current = null;
    };
  }, [active]);

  const getLandmarks = useCallback(() => lmsRef.current, []);

  const reset = useCallback(() => {
    smoother.current.reset();
    holdBuf.current.reset();
    lmsRef.current = null;
    setLandmarks(null);
    setStatus('lost');
  }, []);

  return { landmarks, status, error, getLandmarks, reset };
}
