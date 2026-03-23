import { motion } from 'framer-motion';

const BUDGETS = [
  { label: '₹10k', value: 10000 },
  { label: '₹25k', value: 25000 },
  { label: '₹50k', value: 50000 },
  { label: '₹1L', value: 100000 },
];

const CATEGORIES = [
  { label: '🛋️ Furniture', value: 'furniture' },
  { label: '👓 Eyewear', value: 'eyewear' },
  { label: '💡 Lighting', value: 'lighting' },
  { label: '🖥️ Electronics', value: 'electronics' },
  { label: '🪴 Decor', value: 'decor' },
];

const QUICK_PROMPTS = [
  { label: '🔥 Best sellers', prompt: 'Show me your best selling products' },
  { label: '🆕 New arrivals', prompt: 'What are the newest products?' },
  { label: '🎁 Gift ideas', prompt: 'Suggest gift ideas under ₹5000' },
  { label: '🏠 Room setup', prompt: 'Help me set up a complete living room' },
];

function QuickButtons({ filters, onBudget, onCategory, onPrompt, onReset }) {
  const hasFilters = filters.budget || filters.category;

  return (
    <div className="flex flex-col gap-2 border-t border-white/10 px-3 pt-2 pb-1">
      {/* Active filters */}
      {hasFilters && (
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">Active:</span>
          {filters.budget && (
            <span className="rounded-full border border-violet-500/50 bg-violet-500/20 px-2 py-0.5 text-[10px] font-bold text-violet-300">
              ≤ ₹{(filters.budget / 1000).toFixed(0)}k
            </span>
          )}
          {filters.category && (
            <span className="rounded-full border border-blue-500/50 bg-blue-500/20 px-2 py-0.5 text-[10px] font-bold text-blue-300">
              {filters.category}
            </span>
          )}
          <button
            onClick={onReset}
            className="rounded-full border border-white/15 bg-white/5 px-2 py-0.5 text-[10px] font-semibold text-slate-400 hover:text-white transition"
          >
            ✕ Reset
          </button>
        </div>
      )}

      {/* Budget row */}
      <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none">
        <span className="flex-shrink-0 text-[10px] font-semibold uppercase tracking-wider text-slate-500">Budget:</span>
        {BUDGETS.map((b) => (
          <motion.button
            key={b.value}
            whileTap={{ scale: 0.92 }}
            onClick={() => onBudget(b.value)}
            className={`flex-shrink-0 rounded-full border px-2.5 py-1 text-[11px] font-bold transition-all duration-150
              ${filters.budget === b.value
                ? 'border-violet-400 bg-violet-500/30 text-violet-200 shadow-sm shadow-violet-500/30'
                : 'border-white/15 bg-white/5 text-slate-300 hover:border-violet-400/50 hover:text-white'}`}
          >
            {b.label}
          </motion.button>
        ))}
      </div>

      {/* Category row */}
      <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none">
        <span className="flex-shrink-0 text-[10px] font-semibold uppercase tracking-wider text-slate-500">Category:</span>
        {CATEGORIES.map((c) => (
          <motion.button
            key={c.value}
            whileTap={{ scale: 0.92 }}
            onClick={() => onCategory(c.value)}
            className={`flex-shrink-0 rounded-full border px-2.5 py-1 text-[11px] font-bold transition-all duration-150
              ${filters.category === c.value
                ? 'border-blue-400 bg-blue-500/30 text-blue-200 shadow-sm shadow-blue-500/30'
                : 'border-white/15 bg-white/5 text-slate-300 hover:border-blue-400/50 hover:text-white'}`}
          >
            {c.label}
          </motion.button>
        ))}
      </div>

      {/* Quick prompts */}
      <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none pb-0.5">
        {QUICK_PROMPTS.map((q) => (
          <motion.button
            key={q.label}
            whileTap={{ scale: 0.92 }}
            onClick={() => onPrompt(q.prompt)}
            className="flex-shrink-0 rounded-full border border-white/12 bg-white/5 px-2.5 py-1 text-[11px] font-semibold text-slate-300 hover:border-white/30 hover:text-white transition"
          >
            {q.label}
          </motion.button>
        ))}
      </div>
    </div>
  );
}

export default QuickButtons;
