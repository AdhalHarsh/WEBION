/**
 * FaceSourcePicker.jsx
 * UI for selecting buyer face source: webcam or selfie upload.
 * Renders a small preview of the buyer's face alongside controls.
 */

import { useRef } from 'react';

export default function FaceSourcePicker({
  mode,
  onModeChange,
  camReady,
  camError,
  selfieReady,
  videoRef,
  onSelfieUpload,
  onRecapture,
}) {
  const fileRef = useRef(null);

  return (
    <div className="flex flex-col gap-3">
      {/* Mode toggle */}
      <div className="flex gap-2">
        {[
          { id: 'live',   label: '📷 Webcam' },
          { id: 'selfie', label: '🖼 Selfie' },
        ].map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => onModeChange(m.id)}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-all ${
              mode === m.id
                ? 'bg-violet-600 text-white shadow-lg shadow-violet-500/30'
                : 'border border-white/15 bg-white/5 text-slate-300 hover:bg-white/10'
            }`}
          >
            {m.label}
          </button>
        ))}
      </div>

      {/* Webcam preview */}
      {mode === 'live' && (
        <div className="flex items-center gap-3">
          <div className="relative h-20 w-28 overflow-hidden rounded-xl border border-white/15 bg-slate-900 flex-shrink-0">
            {/* Hidden video element — actual rendering happens on output canvas */}
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="h-full w-full object-cover"
              style={{ transform: 'scaleX(-1)' }}
            />
            {!camReady && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/60">
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-violet-400 border-t-transparent" />
              </div>
            )}
          </div>
          <div className="flex flex-col gap-1.5">
            <span className={`text-xs ${camReady ? 'text-green-400' : 'text-yellow-400'}`}>
              {camReady ? '● Camera ready' : '● Starting camera...'}
            </span>
            <button
              type="button"
              onClick={onRecapture}
              className="rounded-lg border border-white/15 bg-white/5 px-3 py-1 text-xs text-slate-300 hover:bg-white/10 transition-colors"
            >
              ↺ Recapture
            </button>
          </div>
        </div>
      )}

      {/* Selfie upload */}
      {mode === 'selfie' && (
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="flex items-center gap-2 rounded-xl border border-dashed border-white/20 bg-white/5 px-4 py-2.5 text-xs text-slate-300 hover:bg-white/10 transition-colors"
          >
            <span>📁</span>
            <span>{selfieReady ? 'Change selfie' : 'Upload a clear selfie'}</span>
          </button>
          {selfieReady && (
            <span className="text-xs text-green-400">● Selfie loaded</span>
          )}
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => onSelfieUpload(e.target.files?.[0])}
          />
        </div>
      )}

      {/* Camera error */}
      {camError && (
        <p className="rounded-xl border border-red-400/30 bg-red-500/15 px-3 py-2 text-xs text-red-300">
          {camError}
        </p>
      )}
    </div>
  );
}
