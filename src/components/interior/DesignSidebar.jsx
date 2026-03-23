import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

const ICONS = {
  sofa: '🛋️', table: '🪑', 'tv unit': '📺', bed: '🛏️',
  chair: '💺', lamp: '💡', shelf: '📚', desk: '🖥️',
  wardrobe: '🚪', rug: '🟫', curtain: '🪟', plant: '🪴', default: '🪑',
};

function getIcon(name = '') {
  const key = Object.keys(ICONS).find((k) => name.toLowerCase().includes(k));
  return ICONS[key] || ICONS.default;
}

function DesignSidebar({ analysis, loading, onSaveDesign }) {
  const navigate = useNavigate();

  if (loading) {
    return (
      <div className="flex flex-col gap-4">
        {[1, 2, 3].map((i) => (
          <div key={i} className="skeleton h-20 rounded-2xl" />
        ))}
      </div>
    );
  }

  if (!analysis) return null;

  return (
    <div className="flex flex-col gap-5">
      {/* Room stats */}
      <div className="grid grid-cols-2 gap-2">
        {[
          { icon: '🏠', label: 'Room Type', value: analysis.roomType },
          { icon: '🎨', label: 'Style', value: analysis.style },
          { icon: '💡', label: 'Lighting', value: analysis.lighting },
          { icon: '🎭', label: 'Mood', value: analysis.mood },
        ].map((stat) => (
          <div key={stat.label} className="rounded-xl border border-white/10 bg-white/5 p-3">
            <span className="text-base">{stat.icon}</span>
            <p className="mt-1 text-[10px] font-semibold uppercase tracking-wider text-slate-500">{stat.label}</p>
            <p className="text-xs font-semibold text-white">{stat.value || '—'}</p>
          </div>
        ))}
      </div>

      {/* AI Color Reasoning */}
      {analysis.colorReasoning && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-xl border border-violet-500/25 bg-violet-500/10 p-4"
        >
          <p className="mb-1 text-xs font-bold uppercase tracking-wider text-violet-400">AI Color Insight</p>
          <p className="text-xs leading-relaxed text-slate-300">{analysis.colorReasoning}</p>
        </motion.div>
      )}

      {/* Furniture suggestions */}
      {analysis.furniture && analysis.furniture.length > 0 && (
        <div className="flex flex-col gap-2">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Suggested Furniture</p>
          {analysis.furniture.map((item, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05 }}
              className="flex items-start gap-3 rounded-xl border border-white/10 bg-white/5 p-3"
            >
              <span className="mt-0.5 text-xl">{getIcon(item.name)}</span>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-semibold text-white">{item.name}</p>
                  <span className="flex-shrink-0 rounded-full bg-violet-500/20 px-2 py-0.5 text-[10px] font-bold text-violet-300">
                    {item.price}
                  </span>
                </div>
                <p className="mt-0.5 text-[11px] text-slate-400">{item.placement}</p>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Action buttons */}
      <div className="flex flex-col gap-2">
        <button
          onClick={onSaveDesign}
          className="gradient-btn w-full rounded-xl py-2.5 text-sm font-semibold"
        >
          💾 Save Design
        </button>
        <button
          onClick={() => navigate('/products')}
          className="w-full rounded-xl border border-white/15 bg-white/5 py-2.5 text-sm font-semibold text-slate-300 hover:bg-white/10 transition"
        >
          🛒 Shop Furniture
        </button>
      </div>
    </div>
  );
}

export default DesignSidebar;
