/**
 * smoothing.js
 * Two smoothing strategies:
 *
 * 1. OneEuroFilter — velocity-aware adaptive filter.
 *    At low speed: heavy smoothing (removes jitter).
 *    At high speed: light smoothing (follows motion quickly).
 *    Far superior to plain EMA for face tracking.
 *
 * 2. HoldBuffer — holds last known value for N frames when detection is lost.
 *
 * Reference: Casiez et al. "1€ Filter: A Simple Speed-based Low-pass Filter
 * for Noisy Input in Interactive Systems" CHI 2012.
 */

// ─── One-Euro Filter ──────────────────────────────────────────────────────────

function lowPassFilter(x, prev, alpha) {
  return alpha * x + (1 - alpha) * prev;
}

function computeAlpha(cutoff, dt) {
  const tau = 1 / (2 * Math.PI * cutoff);
  return 1 / (1 + tau / dt);
}

export class OneEuroFilter {
  /**
   * @param {number} minCutoff  - minimum cutoff frequency (lower = smoother at rest)
   * @param {number} beta       - speed coefficient (higher = faster response to motion)
   * @param {number} dCutoff    - derivative cutoff (usually 1.0)
   */
  constructor(minCutoff = 1.0, beta = 0.007, dCutoff = 1.0) {
    this.minCutoff = minCutoff;
    this.beta      = beta;
    this.dCutoff   = dCutoff;
    this._x        = null;
    this._dx       = 0;
    this._lastT    = null;
  }

  filter(x, timestamp = performance.now()) {
    if (this._x === null) {
      this._x    = x;
      this._lastT = timestamp;
      return x;
    }

    const dt = Math.max((timestamp - this._lastT) / 1000, 1e-6);
    this._lastT = timestamp;

    // Derivative (speed)
    const dAlpha = computeAlpha(this.dCutoff, dt);
    const dx     = (x - this._x) / dt;
    this._dx     = lowPassFilter(dx, this._dx, dAlpha);

    // Adaptive cutoff based on speed
    const cutoff = this.minCutoff + this.beta * Math.abs(this._dx);
    const alpha  = computeAlpha(cutoff, dt);
    this._x      = lowPassFilter(x, this._x, alpha);

    return this._x;
  }

  reset() { this._x = null; this._dx = 0; this._lastT = null; }
  get value() { return this._x; }
}

/**
 * 2D point filter using two independent OneEuroFilters.
 */
export class PointOneEuro {
  constructor(minCutoff = 1.0, beta = 0.007) {
    this.fx = new OneEuroFilter(minCutoff, beta);
    this.fy = new OneEuroFilter(minCutoff, beta);
  }
  filter(pt, t) {
    return { x: this.fx.filter(pt.x, t), y: this.fy.filter(pt.y, t) };
  }
  reset() { this.fx.reset(); this.fy.reset(); }
}

/**
 * Transform smoother using OneEuroFilter per parameter.
 * Rotation uses a tighter minCutoff to prevent spin artifacts.
 * Scale uses a very low beta so it doesn't jump on detection noise.
 */
export class TransformSmoother {
  constructor() {
    // tx, ty: moderate smoothing, responsive to real movement
    this.tx  = new OneEuroFilter(1.2, 0.01);
    this.ty  = new OneEuroFilter(1.2, 0.01);
    // scale: very smooth — scale jumps look terrible
    this.sc  = new OneEuroFilter(0.8, 0.003);
    // rotation: smooth but responsive
    this.rot = new OneEuroFilter(0.9, 0.005);
    this._prevRot = null;
  }

  update(t, timestamp = performance.now()) {
    // Rotation: unwrap angle to avoid ±π discontinuity
    let rot = t.rotation;
    if (this._prevRot !== null) {
      let diff = rot - this._prevRot;
      if (diff >  Math.PI) diff -= 2 * Math.PI;
      if (diff < -Math.PI) diff += 2 * Math.PI;
      rot = this._prevRot + diff;
    }
    this._prevRot = rot;

    return {
      scale:    this.sc.filter(t.scale,    timestamp),
      rotation: this.rot.filter(rot,       timestamp),
      tx:       this.tx.filter(t.tx,       timestamp),
      ty:       this.ty.filter(t.ty,       timestamp),
    };
  }

  reset() {
    this.tx.reset(); this.ty.reset();
    this.sc.reset(); this.rot.reset();
    this._prevRot = null;
  }
}

/**
 * Smooth a full 468-landmark array using per-landmark OneEuroFilters.
 * Lazily initialises filters on first call.
 */
export class LandmarkSmoother {
  constructor(minCutoff = 2.5, beta = 0.02) {
    this.minCutoff = minCutoff;
    this.beta      = beta;
    this._filters  = null; // array of PointOneEuro, one per landmark
  }

  smooth(landmarks, timestamp = performance.now()) {
    if (!this._filters || this._filters.length !== landmarks.length) {
      this._filters = landmarks.map(() => new PointOneEuro(this.minCutoff, this.beta));
    }
    return landmarks.map((lm, i) => ({
      x: this._filters[i].fx.filter(lm.x, timestamp),
      y: this._filters[i].fy.filter(lm.y, timestamp),
      z: lm.z ?? 0,
    }));
  }

  reset() {
    this._filters?.forEach(f => f.reset());
    this._filters = null;
  }
}

/**
 * Hold-last-frame buffer.
 * When detection is lost for up to `maxHoldFrames`, returns the last
 * known good value instead of null — prevents flickering on brief occlusion.
 */
export class HoldBuffer {
  constructor(maxHoldFrames = 12) {
    this.maxHold = maxHoldFrames;
    this._last   = null;
    this._held   = 0;
  }
  update(value) {
    if (value !== null && value !== undefined) {
      this._last = value;
      this._held = 0;
      return value;
    }
    if (this._last !== null && this._held < this.maxHold) {
      this._held++;
      return this._last;
    }
    return null;
  }
  get heldFrames() { return this._held; }
  reset() { this._last = null; this._held = 0; }
}
