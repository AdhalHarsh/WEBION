import { useState } from 'react';
import { motion } from 'framer-motion';
import { ORDERS } from './dashboardData';

const STATUS_STYLES = {
  Delivered: 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300',
  Pending:   'border-amber-500/40 bg-amber-500/15 text-amber-300',
  Cancelled: 'border-red-500/40 bg-red-500/15 text-red-300',
};

function OrdersTable() {
  const [orders, setOrders] = useState(ORDERS);
  const [filter, setFilter] = useState('All');

  const filtered = filter === 'All' ? orders : orders.filter((o) => o.status === filter);

  function toggleStatus(id) {
    setOrders((prev) =>
      prev.map((o) =>
        o.id === id
          ? { ...o, status: o.status === 'Pending' ? 'Delivered' : 'Pending' }
          : o
      )
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.5 }}
      className="rounded-2xl border border-white/12 bg-white/5 p-5 backdrop-blur-sm"
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="display-font text-lg font-semibold text-white">Recent Orders</h3>
          <p className="text-xs text-slate-400">{orders.length} total orders</p>
        </div>
        <div className="flex rounded-xl border border-white/12 bg-white/5 p-1">
          {['All', 'Delivered', 'Pending'].map((s) => (
            <button
              key={s}
              onClick={() => setFilter(s)}
              className={`rounded-lg px-3 py-1 text-xs font-bold transition-all
                ${filter === s ? 'bg-violet-600 text-white' : 'text-slate-400 hover:text-white'}`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-white/8">
              {['Order ID', 'Customer', 'Product', 'Amount', 'Date', 'Status', ''].map((h) => (
                <th key={h} className="pb-3 text-left text-[10px] font-bold uppercase tracking-wider text-slate-500 px-2 first:pl-0">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map((order, i) => (
              <motion.tr
                key={order.id}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.04 }}
                className="group border-b border-white/5 transition-colors hover:bg-white/5"
              >
                <td className="py-3 pl-0 pr-2">
                  <span className="font-mono text-xs font-bold text-violet-300">{order.id}</span>
                </td>
                <td className="px-2 py-3 text-xs font-semibold text-white">{order.user}</td>
                <td className="px-2 py-3 text-xs text-slate-300 max-w-[140px] truncate">{order.product}</td>
                <td className="px-2 py-3 text-xs font-bold text-white">
                  ₹{order.price.toLocaleString('en-IN')}
                </td>
                <td className="px-2 py-3 text-xs text-slate-400">{order.date}</td>
                <td className="px-2 py-3">
                  <span className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${STATUS_STYLES[order.status]}`}>
                    {order.status}
                  </span>
                </td>
                <td className="px-2 py-3">
                  <button
                    onClick={() => toggleStatus(order.id)}
                    className="rounded-lg border border-white/12 bg-white/5 px-2 py-1 text-[10px] font-semibold text-slate-400 opacity-0 transition hover:text-white group-hover:opacity-100"
                  >
                    Toggle
                  </button>
                </td>
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>
    </motion.div>
  );
}

export default OrdersTable;
