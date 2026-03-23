import { useState } from 'react';
import { motion } from 'framer-motion';
import { PRODUCTS } from './dashboardData';

const SORT_KEYS = ['views', 'clicks', 'purchases', 'revenue'];

function Bar({ value, max, color }) {
  return (
    <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
      <motion.div
        initial={{ width: 0 }}
        animate={{ width: `${Math.round((value / max) * 100)}%` }}
        transition={{ duration: 0.8, ease: 'easeOut' }}
        className="h-full rounded-full"
        style={{ background: color }}
      />
    </div>
  );
}

function ProductTable() {
  const [sortKey, setSortKey] = useState('revenue');
  const [editItem, setEditItem] = useState(null);
  const [items, setItems] = useState(PRODUCTS);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ name: '', category: '', price: '' });

  const sorted = [...items].sort((a, b) => b[sortKey] - a[sortKey]);
  const maxRevenue = Math.max(...items.map((p) => p.revenue));

  function handleDelete(id) {
    setItems((prev) => prev.filter((p) => p.id !== id));
  }

  function handleSaveEdit() {
    setItems((prev) => prev.map((p) => p.id === editItem.id ? { ...p, ...editItem } : p));
    setEditItem(null);
  }

  function handleAdd() {
    if (!form.name) return;
    setItems((prev) => [...prev, {
      id: Date.now(), name: form.name, category: form.category || 'General',
      views: 0, clicks: 0, purchases: 0, revenue: 0, trend: 'flat', ar: false,
    }]);
    setForm({ name: '', category: '', price: '' });
    setShowAdd(false);
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.4 }}
      className="rounded-2xl border border-white/12 bg-white/5 p-5 backdrop-blur-sm"
    >
      {/* Header */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="display-font text-lg font-semibold text-white">Product Performance</h3>
          <p className="text-xs text-slate-400">Click column headers to sort</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex rounded-xl border border-white/12 bg-white/5 p-1">
            {SORT_KEYS.map((k) => (
              <button
                key={k}
                onClick={() => setSortKey(k)}
                className={`rounded-lg px-2.5 py-1 text-[11px] font-bold capitalize transition-all
                  ${sortKey === k ? 'bg-violet-600 text-white' : 'text-slate-400 hover:text-white'}`}
              >
                {k}
              </button>
            ))}
          </div>
          <button
            onClick={() => setShowAdd((v) => !v)}
            className="gradient-btn rounded-xl px-3 py-1.5 text-xs font-bold"
          >
            + Add
          </button>
        </div>
      </div>

      {/* Add form */}
      {showAdd && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          className="mb-4 grid grid-cols-3 gap-2 rounded-xl border border-violet-500/25 bg-violet-500/10 p-3"
        >
          {['name', 'category', 'price'].map((f) => (
            <input
              key={f}
              placeholder={f.charAt(0).toUpperCase() + f.slice(1)}
              value={form[f]}
              onChange={(e) => setForm((prev) => ({ ...prev, [f]: e.target.value }))}
              className="rounded-lg border border-white/12 bg-white/8 px-3 py-1.5 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-violet-500/50"
            />
          ))}
          <button onClick={handleAdd} className="col-span-3 rounded-lg bg-violet-600 py-1.5 text-xs font-bold text-white hover:bg-violet-500 transition">
            Save Product
          </button>
        </motion.div>
      )}

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-white/8">
              {['Product', 'Category', 'Views', 'Clicks', 'Sales', 'Revenue', 'Trend', ''].map((h) => (
                <th key={h} className="pb-3 text-left text-[10px] font-bold uppercase tracking-wider text-slate-500 first:pl-0 px-2">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {sorted.map((p, i) => {
              const isTop = i === 0;
              const isLow = p.trend === 'down' && i >= sorted.length - 2;
              return (
                <motion.tr
                  key={p.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.04 }}
                  className={`group border-b border-white/5 transition-colors hover:bg-white/5
                    ${isTop ? 'bg-emerald-500/5' : isLow ? 'bg-red-500/5' : ''}`}
                >
                  <td className="py-3 pl-0 pr-2">
                    <div className="flex items-center gap-2">
                      {isTop && <span className="text-xs">🏆</span>}
                      {isLow && <span className="text-xs">⚠️</span>}
                      <div>
                        <p className={`font-semibold text-white text-xs ${isTop ? 'text-emerald-300' : ''}`}>{p.name}</p>
                        {p.ar && <span className="text-[9px] font-bold text-violet-400">AR</span>}
                      </div>
                    </div>
                  </td>
                  <td className="px-2 py-3">
                    <span className="rounded-full border border-white/12 bg-white/8 px-2 py-0.5 text-[10px] font-semibold text-slate-300">
                      {p.category}
                    </span>
                  </td>
                  <td className="px-2 py-3">
                    <p className="text-xs font-semibold text-white">{p.views.toLocaleString()}</p>
                    <Bar value={p.views} max={10000} color="#7c3aed" />
                  </td>
                  <td className="px-2 py-3 text-xs text-slate-300">{p.clicks.toLocaleString()}</td>
                  <td className="px-2 py-3 text-xs font-semibold text-white">{p.purchases}</td>
                  <td className="px-2 py-3">
                    <p className="text-xs font-bold text-violet-300">₹{p.revenue.toLocaleString('en-IN')}</p>
                    <Bar value={p.revenue} max={maxRevenue} color="#2563eb" />
                  </td>
                  <td className="px-2 py-3">
                    <span className={`text-xs font-bold ${p.trend === 'up' ? 'text-emerald-400' : p.trend === 'down' ? 'text-red-400' : 'text-slate-400'}`}>
                      {p.trend === 'up' ? '↑' : p.trend === 'down' ? '↓' : '→'}
                    </span>
                  </td>
                  <td className="px-2 py-3">
                    <div className="flex gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                      <button
                        onClick={() => setEditItem({ ...p })}
                        className="rounded-lg border border-white/15 bg-white/8 px-2 py-1 text-[10px] font-bold text-slate-300 hover:text-white transition"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(p.id)}
                        className="rounded-lg border border-red-500/30 bg-red-500/10 px-2 py-1 text-[10px] font-bold text-red-400 hover:bg-red-500/20 transition"
                      >
                        Del
                      </button>
                    </div>
                  </td>
                </motion.tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Edit modal */}
      {editItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="w-full max-w-sm rounded-2xl border border-white/15 bg-slate-900 p-6 shadow-2xl"
          >
            <h4 className="mb-4 text-base font-bold text-white">Edit Product</h4>
            {['name', 'category'].map((f) => (
              <div key={f} className="mb-3">
                <label className="mb-1 block text-xs font-semibold capitalize text-slate-400">{f}</label>
                <input
                  value={editItem[f] || ''}
                  onChange={(e) => setEditItem((prev) => ({ ...prev, [f]: e.target.value }))}
                  className="w-full rounded-xl border border-white/12 bg-white/8 px-3 py-2 text-sm text-white focus:outline-none focus:border-violet-500/50"
                />
              </div>
            ))}
            <div className="flex gap-2 mt-4">
              <button onClick={handleSaveEdit} className="flex-1 gradient-btn rounded-xl py-2 text-sm font-bold">Save</button>
              <button onClick={() => setEditItem(null)} className="flex-1 rounded-xl border border-white/15 bg-white/5 py-2 text-sm font-semibold text-slate-300">Cancel</button>
            </div>
          </motion.div>
        </div>
      )}
    </motion.div>
  );
}

export default ProductTable;
