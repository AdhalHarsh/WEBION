/**
 * SellerHomePage.jsx
 * Landing page for sellers after login.
 * Quick-access hub for all seller tools.
 */
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import PageTransition from '../components/PageTransition';
import { useAuth } from '../context/AuthContext';

const SELLER_ACTIONS = [
  {
    icon: '🔴',
    label: 'Go Live',
    desc: 'Start a live shopping session and feature products to buyers in real time.',
    to: '/live',
    accent: 'from-red-500/20 to-red-600/10 border-red-500/30',
  },
  {
    icon: '📦',
    label: 'Manage Products',
    desc: 'Add, edit, or remove products from your store.',
    to: '/products',
    accent: 'from-violet-500/20 to-violet-600/10 border-violet-500/30',
  },
  {
    icon: '📊',
    label: 'Dashboard',
    desc: 'View sales analytics, live session stats, and engagement metrics.',
    to: '/dashboard',
    accent: 'from-cyan-500/20 to-cyan-600/10 border-cyan-500/30',
  },
  {
    icon: '🛒',
    label: 'Orders',
    desc: 'Track and manage all incoming buyer orders.',
    to: '/orders',
    accent: 'from-emerald-500/20 to-emerald-600/10 border-emerald-500/30',
  },
];

function SellerHomePage() {
  const { user } = useAuth();

  return (
    <PageTransition>
      <main className="mx-auto mt-8 max-w-5xl px-5 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-10 rounded-2xl border border-white/15 bg-white/5 px-7 py-8 backdrop-blur-sm"
        >
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-violet-300">Seller Hub</p>
          <h1 className="display-font mt-1 text-3xl font-semibold text-white">
            Welcome back, {user?.name || 'Seller'}
          </h1>
          <p className="mt-2 text-sm text-slate-400">
            Everything you need to run your live commerce store.
          </p>
          <div className="mt-4 flex items-center gap-2">
            <span className="rounded-full border border-emerald-500/35 bg-emerald-500/12 px-3 py-1 text-xs font-bold text-emerald-300">
              ● Store Active
            </span>
            <span className="rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs text-slate-400">
              Role: Seller
            </span>
          </div>
        </motion.div>

        {/* Action cards */}
        <div className="grid gap-5 sm:grid-cols-2">
          {SELLER_ACTIONS.map((action, i) => (
            <motion.div
              key={action.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.07 }}
            >
              <Link
                to={action.to}
                className={`group flex flex-col gap-3 rounded-2xl border bg-gradient-to-br p-6 transition hover:scale-[1.02] hover:shadow-xl ${action.accent}`}
              >
                <span className="text-3xl">{action.icon}</span>
                <div>
                  <h2 className="text-lg font-semibold text-white group-hover:text-white">
                    {action.label}
                  </h2>
                  <p className="mt-1 text-sm text-slate-400">{action.desc}</p>
                </div>
                <span className="mt-auto text-xs font-semibold text-slate-300 group-hover:text-white">
                  Open →
                </span>
              </Link>
            </motion.div>
          ))}
        </div>

        {/* Quick tip */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="mt-8 rounded-2xl border border-white/10 bg-white/5 px-5 py-4 text-sm text-slate-400"
        >
          💡 Tip: Go to <Link to="/live" className="text-violet-300 hover:text-white">Live</Link> and feature a product — buyers watching can instantly try it on in AR.
        </motion.div>
      </main>
    </PageTransition>
  );
}

export default SellerHomePage;
