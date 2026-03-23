/**
 * useFaceTracking.js
 * React hook that manages FaceMesh lifecycle for a given video/image source.
 * Returns latest landmarks and tracking status.
 */

import { useEffect, useRef, useState, useCallback } from 'react';
import { loadFaceMesh } from './FaceDetection.js';

/**
 * @param {React.RefObject} sourceRef - ref to HTMLVideoElement or HTMLCanvasElement
 * @param {boolean} active - whether tracking should be running
 */
export function useFaceTracking(sourceRef, active) {
  const faceMeshRef = useRef(null);
  const [landmarks, setLandmarks] = useState(null);
  const [status, setStatus]       = useState('idle'); // idle | loading | tracking | lost | error
  const [error, setError]         = useState('');

  // Load FaceMesh once
  useEffect(() => {
    if (!active) return;
    let cancelled = false;

    setStatus('loading');
    loadFaceMesh()
      .then((fm) => {
        if (cancelled) return;
        fm.onResults((results) => {
          if (cancelled) return;
          if (results.multiFaceLandmarks?.length) {
            setLandmarks(results.multiFaceLandmarks[0]);
            setStatus('tracking');
          } else {
            setLandmarks(null);
            setStatus('lost');
          }
        });
        faceMeshRef.current = fm;
        setStatus('lost'); // ready but no face yet
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err.message);
          setStatus('error');
        }
      });

    return () => {
      cancelled = true;
      // Don't close the shared instance — just detach
      faceMeshRef.current = null;
    };
  }, [active]);

  /**
   * Send a frame to FaceMesh for processing.
   * Call this inside your render loop.
   */
  const sendFrame = useCallback(async (imageSource) => {
    if (!faceMeshRef.current) return;
    const src = imageSource || sourceRef?.current;
    if (!src) return;
    // Only send if source has data
    if (src instanceof HTMLVideoElement && src.readyState < 2) return;
    await faceMeshRef.current.send({ image: src });
  }, [sourceRef]);

  return { landmarks, status, error, sendFrame };
}
