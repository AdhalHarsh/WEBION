/**
 * VideoProcessor.js
 * Manages the requestAnimationFrame render loop.
 * Decoupled from React so it can be started/stopped cleanly.
 */

export class VideoProcessor {
  constructor() {
    this._rafId = null;
    this._running = false;
    this._onFrame = null;
  }

  /**
   * Start the render loop.
   * @param {Function} onFrame - async (timestamp) => void, called each frame
   */
  start(onFrame) {
    if (this._running) return;
    this._running = true;
    this._onFrame = onFrame;
    this._loop();
  }

  _loop = async () => {
    if (!this._running) return;
    try {
      await this._onFrame?.();
    } catch (_) {
      // swallow per-frame errors to keep loop alive
    }
    this._rafId = requestAnimationFrame(this._loop);
  };

  stop() {
    this._running = false;
    if (this._rafId !== null) {
      cancelAnimationFrame(this._rafId);
      this._rafId = null;
    }
  }

  get isRunning() {
    return this._running;
  }
}
