import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PageTransition from '../components/PageTransition';
import { api } from '../services/api';
import Spinner from '../components/Spinner';
import StatusBanner from '../components/StatusBanner';
import LoadingOverlay from '../components/LoadingOverlay';

function CartPage() {
  const navigate = useNavigate();
  const [cart, setCart] = useState({ items: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [activeProductId, setActiveProductId] = useState('');

  async function loadCart() {
    try {
      setLoading(true);
      const data = await api.getCart();
      setCart(data);
      setError('');
    } catch (_err) {
      setError('Failed to load cart. Please refresh or try again.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadCart();
  }, []);

  const total = useMemo(
    () =>
      (cart.items || []).reduce((sum, item) => {
        const price = item.productId?.price || 0;
        return sum + price * item.quantity;
      }, 0),
    [cart.items]
  );

  const updateQuantity = async (productId, quantity) => {
    try {
      setActiveProductId(productId);
      setError('');
      setSuccess('');
      await api.updateCart({ productId, quantity });
      await loadCart();
    } catch (_err) {
      setError('Failed to update quantity. Please try again.');
    } finally {
      setActiveProductId('');
    }
  };

  const removeItem = async (productId) => {
    try {
      setActiveProductId(productId);
      setError('');
      setSuccess('');
      await api.removeFromCart({ productId });
      await loadCart();
      setSuccess('Item removed from cart.');
    } catch (_err) {
      setError('Failed to remove item. Please try again.');
    } finally {
      setActiveProductId('');
    }
  };

  const placeOrder = async () => {
    navigate('/checkout');
  };

  return (
    <PageTransition>
      <main className="mx-auto mt-8 max-w-5xl px-5 lg:px-8">
        <section className="soft-card p-6">
          <h1 className="display-font text-3xl font-semibold text-white">Your Cart</h1>
          <p className="mt-2 text-slate-300">Review, update quantity, and place order.</p>

          <StatusBanner type="error" message={error} className="mt-4" action={<button onClick={loadCart} className="rounded-lg border border-white/25 px-3 py-1 text-xs font-semibold text-white">Retry</button>} />
          <StatusBanner type="success" message={success} className="mt-4" />

          {loading ? <div className="mt-5"><LoadingOverlay message="Loading cart items..." /></div> : null}
          {!loading && (cart.items || []).length === 0 ? <p className="mt-5 text-slate-300">Cart is empty.</p> : null}

          <div className="mt-6 space-y-3">
            {(cart.items || []).map((item) => {
              const productId = item.productId?._id || item.productId;
              const isActive = activeProductId === productId;

              return (
                <div key={productId} className="flex flex-col gap-3 rounded-xl border border-white/15 bg-white/5 p-4 lg:flex-row lg:items-center lg:justify-between">
                  <div>
                    <p className="font-semibold text-white">{item.productId?.name || 'Product'}</p>
                    <p className="text-sm text-slate-300">${item.productId?.price || 0}</p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button className="rounded-lg border border-white/20 px-3 py-1 text-white disabled:opacity-60" disabled={isActive || placingOrder} onClick={() => updateQuantity(productId, item.quantity - 1)}>-</button>
                    <span className="w-8 text-center text-white">{item.quantity}</span>
                    <button className="rounded-lg border border-white/20 px-3 py-1 text-white disabled:opacity-60" disabled={isActive || placingOrder} onClick={() => updateQuantity(productId, item.quantity + 1)}>+</button>
                    <button className="ml-2 rounded-lg border border-rose-300/40 px-3 py-1 text-rose-200 disabled:opacity-60" disabled={isActive || placingOrder} onClick={() => removeItem(productId)}>
                      {isActive ? '...' : 'Remove'}
                    </button>
                    {isActive ? <Spinner size="sm" /> : null}
                  </div>
                </div>
              );
            })}
          </div>

          {(cart.items || []).length > 0 ? (
            <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
              <p className="text-lg font-semibold text-white">Total: ${total.toFixed(2)}</p>
              <button className="gradient-btn inline-flex items-center gap-2 rounded-xl px-5 py-2 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-70" onClick={placeOrder} disabled={Boolean(activeProductId)}>
                Proceed to Checkout →
              </button>
            </div>
          ) : null}
        </section>
      </main>
    </PageTransition>
  );
}

export default CartPage;