import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

const BUDGET_LABELS = { low: 'Low (₹5k–20k)', medium: 'Medium (₹20k–60k)', premium: 'Premium (₹60k+)' };

const ICONS = {
  sofa: '🛋️', table: '🪑', 'tv unit': '📺', bed: '🛏️',
  chair: '💺', lamp: '💡', shelf: '📚', desk: '🖥️',
  wardrobe: '🚪', rug: '🟫', default: '🪑',
};

function getIcon(name = '') {
  const key = Object.keys(ICONS).find((k) => name.toLowerCase().includes(k));
  return ICONS[key] || ICONS.default;
}

function FurnitureSuggestions({ suggestions, budget, onBudgetChange, onPlaceInRoom }) {
  const navigate = useNavigate();

  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col gap-6">
      {/* Budget selector */}
      <div className="flex flex-wrap items-center gap-3">
        <span className="text-sm font-semibold text-slate-300">Budget:</span>
        {Object.entries(BUDGET_LABELS).map(([key, label]) => (
          <button
            key={key}
            onClick={() => onBudgetChange(key)}
            className={`rounded-full border px-4 py-1.5 text-xs font-semibold transition-all duration-150
              ${budget === key
                ? 'border-violet-500 bg-violet-500/20 text-violet-200'
                : 'border-white/15 bg-white/5 text-slate-300 hover:border-white/30'
              }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Suggestion cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {suggestions.map((item, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.06 }}
            className="soft-card flex flex-col gap-3 p-5"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-3">
                <span className="text-3xl">{getIcon(item.name)}</span>
                <div>
                  <p className="font-semibold text-white">{item.name}</p>
                  <p className="text-xs text-slate-400">{item.size}</p>
                </div>
              </div>
              <span className="rounded-full bg-violet-500/20 px-2.5 py-0.5 text-xs font-bold text-violet-300">
                {item.price}
              </span>
            </div>

            <p className="text-sm text-slate-400">{item.reason}</p>

            <div className="flex items-center gap-2 rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-3 py-2">
              <span className="text-sm">📍</span>
              <p className="text-xs font-medium text-emerald-300">{item.placement}</p>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => onPlaceInRoom(item)}
                className="flex-1 rounded-xl border border-violet-500/40 bg-violet-500/15 py-2 text-xs font-bold text-violet-300 transition hover:bg-violet-500/25"
              >
                🪄 Place in Room
              </button>
              <button
                onClick={() => navigate('/products')}
                className="flex-1 rounded-xl border border-white/15 bg-white/5 py-2 text-xs font-bold text-slate-300 transition hover:bg-white/10"
              >
                🛒 Buy Now
              </button>
            </div>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}

export default FurnitureSuggestions;
