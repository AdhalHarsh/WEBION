/**
 * useBuyerFaceCapture.js
 * Manages the buyer's face source:
 *  - webcam stream (live mode)
 *  - uploaded selfie image (selfie mode)
 *
 * Returns refs and state needed by the render pipeline.
 */

import { useEffect, useRef, useState, useCallback } from 'react';

export function useBuyerFaceCapture(mode) {
  const videoRef    = useRef(null);   // <video> element for webcam
  const selfieRef   = useRef(null);   // HTMLImageElement for selfie
  const streamRef   = useRef(null);

  const [camError,    setCamError]    = useState('');
  const [selfieReady, setSelfieReady] = useState(false);
  const [camReady,    setCamReady]    = useState(false);

  // ── Start / stop webcam based on mode ─────────────────────────────────────
  useEffect(() => {
    if (mode !== 'live') {
      // Stop any running stream when switching to selfie
      streamRef.current?.getTracks().forEach(t => t.stop());
      streamRef.current = null;
      setCamReady(false);
      return;
    }

    let cancelled = false;
    setCamError('');
    setCamReady(false);

    navigator.mediaDevices.getUserMedia({
      video: {
        width:      { ideal: 640 },
        height:     { ideal: 480 },
        facingMode: 'user',
        frameRate:  { ideal: 30 },
      },
      audio: false,
    })
    .then((stream) => {
      if (cancelled) { stream.getTracks().forEach(t => t.stop()); return; }
      streamRef.current = stream;
      const video = videoRef.current;
      if (!video) return;
      video.srcObject = stream;
      video.play().then(() => { if (!cancelled) setCamReady(true); }).catch(() => {});
    })
    .catch(() => {
      if (!cancelled) setCamError('Camera access denied. Please allow camera access and try again.');
    });

    return () => {
      cancelled = true;
      streamRef.current?.getTracks().forEach(t => t.stop());
      streamRef.current = null;
      setCamReady(false);
    };
  }, [mode]);

  // ── Handle selfie file upload ──────────────────────────────────────────────
  const handleSelfieUpload = useCallback((file) => {
    if (!file) return;
    setSelfieReady(false);
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      selfieRef.current = img;
      setSelfieReady(true);
      URL.revokeObjectURL(url);
    };
    img.onerror = () => setSelfieReady(false);
    img.src = url;
  }, []);

  // ── Recapture: stop and restart webcam ────────────────────────────────────
  const recapture = useCallback(() => {
    if (mode !== 'live') return;
    streamRef.current?.getTracks().forEach(t => t.stop());
    streamRef.current = null;
    setCamReady(false);
    // Re-trigger by toggling — parent should handle mode reset or we force re-mount
    // Simplest: just re-request
    navigator.mediaDevices.getUserMedia({
      video: { width: { ideal: 640 }, height: { ideal: 480 }, facingMode: 'user' },
      audio: false,
    }).then((stream) => {
      streamRef.current = stream;
      const video = videoRef.current;
      if (!video) return;
      video.srcObject = stream;
      video.play().then(() => setCamReady(true)).catch(() => {});
    }).catch(() => setCamError('Camera access denied.'));
  }, [mode]);

  /** Returns the current buyer image source and its dimensions */
  function getBuyerSource() {
    if (mode === 'live') {
      const v = videoRef.current;
      if (!v || v.readyState < 2 || !camReady) return null;
      return { src: v, w: v.videoWidth, h: v.videoHeight };
    } else {
      const img = selfieRef.current;
      if (!img || !selfieReady) return null;
      return { src: img, w: img.naturalWidth, h: img.naturalHeight };
    }
  }

  return {
    videoRef,
    selfieRef,
    camError,
    camReady,
    selfieReady,
    getBuyerSource,
    handleSelfieUpload,
    recapture,
  };
}
