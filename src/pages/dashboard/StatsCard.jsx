import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';

function useCountUp(target, duration = 1800) {
  const [count, setCount] = useState(0);
  const raf = useRef(null);

  useEffect(() => {
    const start = performance.now();
    function tick(now) {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      // ease-out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.round(eased * target));
      if (progress < 1) raf.current = requestAnimationFrame(tick);
    }
    raf.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf.current);
  }, [target, duration]);

  return count;
}

function StatsCard({ stat, index }) {
  const count = useCountUp(stat.value, 1600 + index * 200);

  const formatted =
    stat.value >= 100000
      ? `${stat.prefix}${(count / 100000).toFixed(2)}L`
      : stat.value >= 1000
      ? `${stat.prefix}${(count / 1000).toFixed(1)}k`
      : `${stat.prefix}${count}${stat.suffix}`;

  return (
    <motion.div
      initial={{ opacity: 0, y: 28 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      whileHover={{ y: -4, scale: 1.02 }}
      className="group relative overflow-hidden rounded-2xl border border-white/12 bg-white/5 p-5 backdrop-blur-sm transition-all duration-300"
      style={{ boxShadow: `0 0 0 0 ${stat.color}` }}
      onMouseEnter={(e) => { e.currentTarget.style.boxShadow = `0 0 28px -8px ${stat.color}88`; e.currentTarget.style.borderColor = `${stat.color}55`; }}
      onMouseLeave={(e) => { e.currentTarget.style.boxShadow = ''; e.currentTarget.style.borderColor = ''; }}
    >
      {/* Background glow blob */}
      <div
        className="absolute -right-6 -top-6 h-24 w-24 rounded-full opacity-15 blur-2xl transition-opacity duration-300 group-hover:opacity-30"
        style={{ background: stat.color }}
      />

      <div className="relative flex items-start justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">{stat.label}</p>
          <p className="display-font mt-2 text-3xl font-bold text-white">{formatted}</p>
          <div className={`mt-2 flex items-center gap-1 text-xs font-semibold ${stat.deltaUp ? 'text-emerald-400' : 'text-red-400'}`}>
            <span>{stat.deltaUp ? '↑' : '↓'}</span>
            <span>{stat.delta} vs last month</span>
          </div>
        </div>
        <div
          className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-2xl text-2xl"
          style={{ background: `${stat.color}22`, border: `1px solid ${stat.color}44` }}
        >
          {stat.icon}
        </div>
      </div>
    </motion.div>
  );
}

export default StatsCard;
