/**
 * ProcessedCanvas.jsx
 * Displays the AR output canvas with status overlays.
 * The actual drawing is done by useFaceSwapRenderer into the canvas ref.
 */

export default function ProcessedCanvas({
  canvasRef,
  mannStatus,
  renderStatus,
  isReady,
}) {
  const statusColor = {
    running: 'text-green-400',
    ready:   'text-yellow-400',
    loading: 'text-slate-400',
    error:   'text-red-400',
    idle:    'text-slate-500',
  }[renderStatus] || 'text-slate-400';

  return (
    <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-slate-900">
      <canvas
        ref={canvasRef}
        width={640}
        height={480}
        className="w-full block"
      />

      {/* Loading overlay */}
      {!isReady && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-black/70">
          <div className="h-7 w-7 animate-spin rounded-full border-2 border-violet-400 border-t-transparent" />
          <p className="text-xs text-slate-300">Loading face detection...</p>
        </div>
      )}

      {/* Status pill */}
      <div className="absolute bottom-2 left-2 flex items-center gap-1.5 rounded-full border border-white/10 bg-black/50 px-2.5 py-1 backdrop-blur-sm">
        <span className={`text-[10px] font-semibold ${statusColor}`}>
          {renderStatus === 'running' ? '● AR Active' :
           renderStatus === 'loading' ? '● Loading...' :
           renderStatus === 'error'   ? '● Error' :
           '● Waiting'}
        </span>
      </div>

      {/* Mannequin status pill */}
      <div className="absolute bottom-2 right-2 flex items-center gap-1.5 rounded-full border border-white/10 bg-black/50 px-2.5 py-1 backdrop-blur-sm">
        <span className={`text-[10px] ${mannStatus === 'tracking' ? 'text-green-400' : 'text-yellow-400'}`}>
          {mannStatus === 'tracking' ? '● Mannequin tracked' : '● Finding mannequin...'}
        </span>
      </div>
    </div>
  );
}
