import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';
import PageTransition from '../../components/PageTransition';
import StatsCard from './StatsCard';
import SalesChart from './SalesChart';
import ProductTable from './ProductTable';
import OrdersTable from './OrdersTable';
import { STATS, ENGAGEMENT, CATEGORIES } from './dashboardData';

// ─── Live session simulator ───────────────────────────────────────────────────
function useLiveCounter(initial, interval = 3000, delta = () => Math.floor(Math.random() * 5) - 1) {
  const [value, setValue] = useState(initial);
  useEffect(() => {
    const id = setInterval(() => setValue((v) => Math.max(0, v + delta())), interval);
    return () => clearInterval(id);
  }, []);
  return value;
}

// ─── Engagement progress bar ──────────────────────────────────────────────────
function EngagementCard({ item, index }) {
  const pct = Math.min(100, Math.round((item.value / item.max) * 100));
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2 + index * 0.08 }}
      className="rounded-2xl border border-white/12 bg-white/5 p-4 backdrop-blur-sm"
    >
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-xl">{item.icon}</span>
          <p className="text-xs font-semibold text-slate-300">{item.label}</p>
        </div>
        <p className="display-font text-lg font-bold text-white">
          {item.suffix
            ? `${item.value}${item.suffix}`
            : item.value >= 1000
            ? `${(item.value / 1000).toFixed(1)}k`
            : item.value}
        </p>
      </div>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 1, delay: 0.4 + index * 0.1, ease: 'easeOut' }}
          className="h-full rounded-full"
          style={{ background: `linear-gradient(90deg, ${item.color}, ${item.color}99)` }}
        />
      </div>
      <p className="mt-1 text-right text-[10px] text-slate-500">{pct}% of target</p>
    </motion.div>
  );
}

// ─── Live session panel ───────────────────────────────────────────────────────
function LivePanel() {
  const viewers  = useLiveCounter(3842, 2800, () => Math.floor(Math.random() * 7) - 2);
  const messages = useLiveCounter(18420, 1800, () => Math.floor(Math.random() * 3));
  const reactions = useLiveCounter(9340, 2200, () => Math.floor(Math.random() * 4));

  const metrics = [
    { label: 'Live Viewers',  value: viewers,   icon: '👁️', color: '#d97706' },
    { label: 'Chat Messages', value: messages,  icon: '💬', color: '#2563eb' },
    { label: 'Reactions',     value: reactions, icon: '❤️', color: '#dc2626' },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.35 }}
      className="rounded-2xl border border-white/12 bg-white/5 p-5 backdrop-blur-sm"
    >
      <div className="mb-4 flex items-center gap-3">
        <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-red-500/20">
          <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-red-500" />
        </div>
        <div>
          <h3 className="display-font text-lg font-semibold text-white">Live Session</h3>
          <p className="text-xs text-slate-400">Real-time activity</p>
        </div>
        <span className="ml-auto rounded-full border border-red-500/40 bg-red-500/15 px-2.5 py-0.5 text-[10px] font-bold text-red-300 animate-pulse">
          LIVE
        </span>
      </div>

      <div className="grid grid-cols-3 gap-3">
        {metrics.map((m) => (
          <div key={m.label} className="rounded-xl border border-white/10 bg-white/5 p-3 text-center">
            <p className="text-xl">{m.icon}</p>
            <motion.p
              key={m.value}
              initial={{ scale: 1.15, color: m.color }}
              animate={{ scale: 1, color: '#ffffff' }}
              transition={{ duration: 0.4 }}
              className="display-font mt-1 text-lg font-bold"
            >
              {m.value >= 1000 ? `${(m.value / 1000).toFixed(1)}k` : m.value}
            </motion.p>
            <p className="text-[10px] text-slate-500">{m.label}</p>
          </div>
        ))}
      </div>

      {/* Reaction bar */}
      <div className="mt-4 flex items-center justify-around rounded-xl border border-white/8 bg-white/5 py-3">
        {[['❤️', '42%'], ['🔥', '35%'], ['👍', '23%']].map(([emoji, pct]) => (
          <div key={emoji} className="flex flex-col items-center gap-1">
            <span className="text-xl">{emoji}</span>
            <span className="text-xs font-bold text-white">{pct}</span>
          </div>
        ))}
      </div>
    </motion.div>
  );
}

// ─── Category donut ───────────────────────────────────────────────────────────
function CategoryDonut() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.4 }}
      className="rounded-2xl border border-white/12 bg-white/5 p-5 backdrop-blur-sm"
    >
      <h3 className="display-font mb-4 text-lg font-semibold text-white">Sales by Category</h3>
      <div className="flex items-center gap-4">
        <ResponsiveContainer width={130} height={130}>
          <PieChart>
            <Pie data={CATEGORIES} cx="50%" cy="50%" innerRadius={38} outerRadius={58}
              dataKey="value" animationBegin={300} animationDuration={1000}>
              {CATEGORIES.map((c) => <Cell key={c.name} fill={c.color} />)}
            </Pie>
            <Tooltip
              contentStyle={{ background: '#0f0f13', border: '1px solid rgba(255,255,255,0.12)', borderRadius: 10, fontSize: 11 }}
              formatter={(v) => [`${v}%`, '']}
            />
          </PieChart>
        </ResponsiveContainer>
        <div className="flex flex-col gap-2">
          {CATEGORIES.map((c) => (
            <div key={c.name} className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 flex-shrink-0 rounded-full" style={{ background: c.color }} />
              <span className="text-xs text-slate-300">{c.name}</span>
              <span className="ml-auto text-xs font-bold text-white">{c.value}%</span>
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}

// ─── Main dashboard ───────────────────────────────────────────────────────────
function DashboardPage() {
  return (
    <PageTransition>
      <main className="mx-auto max-w-7xl px-5 pb-16 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-wrap items-center justify-between gap-4 py-6"
        >
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-violet-300">Seller Dashboard</p>
            <h1 className="display-font text-3xl font-semibold text-white">Analytics Overview</h1>
            <p className="mt-1 text-sm text-slate-400">Welcome back — here's how your store is performing.</p>
          </div>
          <div className="flex items-center gap-3">
            <span className="rounded-full border border-emerald-500/35 bg-emerald-500/12 px-3 py-1.5 text-xs font-bold text-emerald-300">
              ● Store Active
            </span>
            <span className="rounded-xl border border-white/12 bg-white/5 px-3 py-1.5 text-xs font-semibold text-slate-300">
              Apr 2026
            </span>
          </div>
        </motion.div>

        {/* Stats row */}
        <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {STATS.map((stat, i) => <StatsCard key={stat.id} stat={stat} index={i} />)}
        </div>

        {/* Main grid */}
        <div className="grid gap-6 xl:grid-cols-[1fr_340px]">
          {/* Left column */}
          <div className="flex flex-col gap-6">
            <SalesChart />
            <ProductTable />
            <OrdersTable />
          </div>

          {/* Right column */}
          <div className="flex flex-col gap-6">
            <LivePanel />
            <CategoryDonut />
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-1">
              {ENGAGEMENT.map((item, i) => <EngagementCard key={item.label} item={item} index={i} />)}
            </div>
          </div>
        </div>
      </main>
    </PageTransition>
  );
}

export default DashboardPage;
