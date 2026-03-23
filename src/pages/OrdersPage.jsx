import { useEffect, useState } from 'react';
import PageTransition from '../components/PageTransition';
import { api } from '../services/api';

function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadOrders() {
      try {
        setLoading(true);
        const data = await api.getOrders();
        setOrders(data);
        setError('');
      } catch (_err) {
        setError('Failed to load orders. Please try again.');
      } finally {
        setLoading(false);
      }
    }

    loadOrders();
  }, []);

  return (
    <PageTransition>
      <main className="mx-auto mt-8 max-w-5xl px-5 lg:px-8">
        <section className="soft-card p-6">
          <h1 className="display-font text-3xl font-semibold text-white">Order History</h1>
          <p className="mt-2 text-slate-300">Track all your recent orders.</p>

          {loading ? <p className="mt-5 text-slate-300">Loading orders...</p> : null}
          {error ? <p className="mt-5 text-sm text-rose-300">{error}</p> : null}
          {!loading && orders.length === 0 ? <p className="mt-5 text-slate-300">No orders yet.</p> : null}

          <div className="mt-6 space-y-4">
            {orders.map((order) => {
              const count = order.products?.length ?? order.items?.length ?? 0;
              return (
                <article key={order.id || order._id} className="rounded-xl border border-white/15 bg-white/5 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-semibold text-white">Order #{String(order.id || order._id).slice(-6)}</p>
                    <p className="text-sm text-slate-300">{new Date(order.date).toLocaleString()}</p>
                  </div>
                  <p className="mt-2 text-sm text-slate-200">Items: {count}</p>
                  <p className="text-sm text-slate-200">Total: ${Number(order.totalPrice).toFixed(2)}</p>
                </article>
              );
            })}
          </div>
        </section>
      </main>
    </PageTransition>
  );
}

export default OrdersPage;