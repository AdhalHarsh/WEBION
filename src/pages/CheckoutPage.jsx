import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import PageTransition from '../components/PageTransition';
import Spinner from '../components/Spinner';
import StatusBanner from '../components/StatusBanner';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';

const FIELDS = [
  { name: 'fullName',  label: 'Full Name',       type: 'text',  placeholder: 'John Doe',          half: false },
  { name: 'phone',     label: 'Phone Number',     type: 'tel',   placeholder: '+91 98765 43210',   half: true  },
  { name: 'pincode',   label: 'PIN / ZIP Code',   type: 'text',  placeholder: '400001',            half: true  },
  { name: 'address',   label: 'Street Address',   type: 'text',  placeholder: '123, Main Street',  half: false },
  { name: 'city',      label: 'City',             type: 'text',  placeholder: 'Mumbai',            half: true  },
  { name: 'state',     label: 'State',            type: 'text',  placeholder: 'Maharashtra',       half: true  },
];

const PAYMENT_METHODS = [
  { id: 'cod',   label: 'Cash on Delivery', icon: '💵', desc: 'Pay when your order arrives' },
  { id: 'upi',   label: 'UPI',              icon: '📱', desc: 'GPay, PhonePe, Paytm, etc.' },
  { id: 'card',  label: 'Credit / Debit Card', icon: '💳', desc: 'Visa, Mastercard, RuPay' },
];

export default function CheckoutPage() {
  const navigate  = useNavigate();
  const location  = useLocation();
  const { user }  = useAuth();

  // location.state can carry { product, quantity } for buy-now
  // or nothing for cart checkout
  const buyNow    = location.state?.product  || null;
  const qty       = location.state?.quantity || 1;
  const fromCart  = !buyNow;

  const [form, setForm] = useState({
    fullName: user?.name || '',
    phone: '', address: '', city: '', state: '', pincode: '',
    paymentMethod: 'cod',
  });
  const [loading,  setLoading]  = useState(false);
  const [error,    setError]    = useState('');
  const [success,  setSuccess]  = useState(null); // holds placed order

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const validate = () => {
    for (const f of FIELDS) {
      if (!form[f.name]?.trim()) return `${f.label} is required.`;
    }
    if (!/^\d{6,10}$/.test(form.phone.replace(/\D/g, '')))
      return 'Enter a valid phone number.';
    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const err = validate();
    if (err) { setError(err); return; }
    setError('');
    setLoading(true);
    try {
      const payload = { ...form };
      if (buyNow) {
        payload.buyNowProductId = buyNow.id;
        payload.buyNowQuantity  = qty;
      }
      const order = await api.placeOrder(payload);
      setSuccess(order);
    } catch (e) {
      setError(e.message || 'Could not place order. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // ── Order success screen ───────────────────────────────────────────────────
  if (success) {
    return (
      <PageTransition>
        <main className="mx-auto mt-16 max-w-lg px-5 text-center">
          <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="soft-card p-10">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/20 text-3xl">✓</div>
            <h1 className="display-font text-3xl font-bold text-white">Order Confirmed!</h1>
            <p className="mt-2 text-slate-300">Order #{String(success.id).padStart(6, '0')}</p>
            <p className="mt-1 text-slate-400 text-sm">
              A confirmation will be sent to your registered email.
            </p>

            <div className="mt-6 rounded-xl border border-white/10 bg-white/5 p-4 text-left space-y-1">
              <p className="text-sm text-slate-300">Delivering to: <span className="text-white font-medium">{success.fullName}</span></p>
              <p className="text-sm text-slate-300">{success.address}, {success.city}, {success.state} — {success.pincode}</p>
              <p className="text-sm text-slate-300">Payment: <span className="text-white font-medium capitalize">{success.paymentMethod === 'cod' ? 'Cash on Delivery' : success.paymentMethod.toUpperCase()}</span></p>
              <p className="mt-2 text-lg font-bold text-white">Total: ${Number(success.totalPrice).toFixed(2)}</p>
            </div>

            <div className="mt-6 flex gap-3 justify-center">
              <button onClick={() => navigate('/orders')} className="gradient-btn rounded-xl px-5 py-2 text-sm font-semibold">
                View Orders
              </button>
              <button onClick={() => navigate('/products')} className="rounded-xl border border-white/20 bg-white/5 px-5 py-2 text-sm font-semibold text-slate-100 hover:bg-white/10 transition">
                Continue Shopping
              </button>
            </div>
          </motion.div>
        </main>
      </PageTransition>
    );
  }

  // ── Checkout form ──────────────────────────────────────────────────────────
  return (
    <PageTransition>
      <main className="mx-auto mt-8 max-w-4xl px-5 lg:px-8 pb-16">
        <h1 className="display-font text-3xl font-bold text-white mb-1">Checkout</h1>
        <p className="text-slate-400 text-sm mb-8">
          {fromCart ? 'Completing your cart order' : `Buying: ${buyNow?.name}`}
        </p>

        <form onSubmit={handleSubmit} className="grid gap-6 lg:grid-cols-3">

          {/* ── Left: form fields ── */}
          <div className="lg:col-span-2 space-y-6">

            {/* Shipping */}
            <section className="soft-card p-6">
              <h2 className="text-lg font-semibold text-white mb-4">Shipping Information</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                {FIELDS.map(f => (
                  <div key={f.name} className={f.half ? '' : 'sm:col-span-2'}>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">
                      {f.label}
                    </label>
                    <input
                      type={f.type}
                      value={form[f.name]}
                      onChange={e => set(f.name, e.target.value)}
                      placeholder={f.placeholder}
                      className="checkout-input"
                      required
                    />
                  </div>
                ))}
              </div>
            </section>

            {/* Payment */}
            <section className="soft-card p-6">
              <h2 className="text-lg font-semibold text-white mb-4">Payment Method</h2>
              <div className="grid gap-3 sm:grid-cols-3">
                {PAYMENT_METHODS.map(pm => (
                  <button
                    key={pm.id}
                    type="button"
                    onClick={() => set('paymentMethod', pm.id)}
                    className={`checkout-payment-btn ${form.paymentMethod === pm.id ? 'active' : ''}`}
                  >
                    <span className="text-2xl">{pm.icon}</span>
                    <span className="font-semibold text-white text-sm">{pm.label}</span>
                    <span className="text-[11px] text-slate-400">{pm.desc}</span>
                  </button>
                ))}
              </div>

              {/* Card fields (shown only when card selected) */}
              {form.paymentMethod === 'card' && (
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">Card Number</label>
                    <input type="text" placeholder="1234 5678 9012 3456" maxLength={19} className="checkout-input" readOnly />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">Expiry</label>
                    <input type="text" placeholder="MM / YY" className="checkout-input" readOnly />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">CVV</label>
                    <input type="password" placeholder="•••" maxLength={4} className="checkout-input" readOnly />
                  </div>
                  <p className="sm:col-span-2 text-xs text-yellow-300/80">
                    ⚠ Card payment is for demo only. No real transaction will occur.
                  </p>
                </div>
              )}

              {form.paymentMethod === 'upi' && (
                <div className="mt-4">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">UPI ID</label>
                  <input type="text" placeholder="yourname@upi" className="checkout-input" readOnly />
                  <p className="mt-1 text-xs text-yellow-300/80">⚠ UPI payment is for demo only.</p>
                </div>
              )}
            </section>

            <StatusBanner type="error" message={error} />
          </div>

          {/* ── Right: order summary ── */}
          <aside className="lg:col-span-1">
            <div className="soft-card p-5 sticky top-24">
              <h2 className="text-base font-semibold text-white mb-4">Order Summary</h2>

              {buyNow ? (
                <div className="flex gap-3 mb-4">
                  <img src={buyNow.image} alt={buyNow.name} className="h-16 w-16 rounded-xl object-cover flex-shrink-0" />
                  <div>
                    <p className="text-sm font-semibold text-white">{buyNow.name}</p>
                    <p className="text-xs text-slate-400">Qty: {qty}</p>
                    <p className="text-sm font-bold text-white mt-1">${(buyNow.price * qty).toFixed(2)}</p>
                  </div>
                </div>
              ) : (
                <p className="text-sm text-slate-400 mb-4">Items from your cart</p>
              )}

              <div className="border-t border-white/10 pt-3 space-y-2">
                <div className="flex justify-between text-sm text-slate-300">
                  <span>Subtotal</span>
                  <span>${buyNow ? (buyNow.price * qty).toFixed(2) : '—'}</span>
                </div>
                <div className="flex justify-between text-sm text-slate-300">
                  <span>Shipping</span>
                  <span className="text-emerald-400">Free</span>
                </div>
                {buyNow && (
                  <div className="flex justify-between text-base font-bold text-white pt-2 border-t border-white/10">
                    <span>Total</span>
                    <span>${(buyNow.price * qty).toFixed(2)}</span>
                  </div>
                )}
              </div>

              <button
                type="submit"
                form="checkout-form"
                disabled={loading}
                onClick={handleSubmit}
                className="gradient-btn mt-5 w-full rounded-xl py-3 text-sm font-bold inline-flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {loading ? <><Spinner size="sm" /> Placing Order...</> : '✓ Place Order'}
              </button>

              <p className="mt-3 text-center text-[11px] text-slate-500">
                By placing order you agree to our terms of service.
              </p>
            </div>
          </aside>

        </form>
      </main>
    </PageTransition>
  );
}
