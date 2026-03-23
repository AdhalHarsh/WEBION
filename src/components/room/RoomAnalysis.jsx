import { motion } from 'framer-motion';

const DETECTED_ZONES = [
  { label: 'Floor', color: 'rgba(99,102,241,0.35)', border: 'rgba(99,102,241,0.7)', top: '60%', left: '10%', w: '80%', h: '35%' },
  { label: 'Wall', color: 'rgba(37,99,235,0.2)', border: 'rgba(37,99,235,0.55)', top: '5%', left: '5%', w: '90%', h: '55%' },
  { label: 'Empty Space', color: 'rgba(16,185,129,0.18)', border: 'rgba(16,185,129,0.55)', top: '30%', left: '20%', w: '55%', h: '30%' },
];

function RoomAnalysis({ imageUrl, analysis, loading }) {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col gap-6">
      {/* Image with overlay zones */}
      <div className="relative w-full overflow-hidden rounded-2xl border border-white/15">
        <img src={imageUrl} alt="Room" className="w-full object-cover" style={{ maxHeight: 420 }} />

        {/* Detected zone overlays */}
        {!loading && analysis && DETECTED_ZONES.map((zone) => (
          <div
            key={zone.label}
            className="absolute flex items-start p-1.5"
            style={{
              top: zone.top, left: zone.left,
              width: zone.w, height: zone.h,
              background: zone.color,
              border: `1.5px dashed ${zone.border}`,
              borderRadius: 10,
            }}
          >
            <span className="rounded-md px-2 py-0.5 text-[10px] font-bold text-white" style={{ background: zone.border }}>
              {zone.label}
            </span>
          </div>
        ))}

        {loading && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-black/60 backdrop-blur-sm">
            <div className="h-10 w-10 animate-spin rounded-full border-4 border-violet-500 border-t-transparent" />
            <p className="text-sm font-semibold text-violet-300">Analyzing room with AI...</p>
          </div>
        )}
      </div>

      {/* Analysis stats */}
      {!loading && analysis && (
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            { icon: '🎨', label: 'Style', value: analysis.style },
            { icon: '📐', label: 'Est. Size', value: analysis.size },
            { icon: '💡', label: 'Lighting', value: analysis.lighting },
            { icon: '🏷️', label: 'Budget Fit', value: analysis.budget },
          ].map((stat) => (
            <div key={stat.label} className="soft-card flex flex-col gap-1 p-4">
              <span className="text-xl">{stat.icon}</span>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">{stat.label}</p>
              <p className="font-semibold text-white">{stat.value || '—'}</p>
            </div>
          ))}
        </motion.div>
      )}
    </motion.div>
  );
}

export default RoomAnalysis;
