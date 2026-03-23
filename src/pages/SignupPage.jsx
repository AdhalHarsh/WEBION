import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import PageTransition from '../components/PageTransition';

function SignupPage() {
  const { signup } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'customer' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      setError('');
      const user = await signup(form);
      navigate(user?.role === 'seller' ? '/seller' : '/', { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <PageTransition>
      <main className="mx-auto mt-10 max-w-md px-5">
        <section className="soft-card p-7">
          <h1 className="display-font text-3xl font-semibold text-white">Sign Up</h1>
          <p className="mt-2 text-slate-300">Create your account in seconds.</p>

          <form className="mt-6 space-y-4" onSubmit={onSubmit}>
            <input
              className="w-full rounded-xl border border-white/20 bg-white/5 px-4 py-3 text-white outline-none focus:border-indigo-400"
              type="text"
              placeholder="Name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
            />
            <input
              className="w-full rounded-xl border border-white/20 bg-white/5 px-4 py-3 text-white outline-none focus:border-indigo-400"
              type="email"
              placeholder="Email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              required
            />
            <input
              className="w-full rounded-xl border border-white/20 bg-white/5 px-4 py-3 text-white outline-none focus:border-indigo-400"
              type="password"
              placeholder="Password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              required
            />

            <select
              className="w-full rounded-xl border border-white/20 bg-white/5 px-4 py-3 text-white outline-none focus:border-indigo-400"
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value })}
            >
              <option className="bg-slate-900" value="customer">Customer</option>
              <option className="bg-slate-900" value="seller">Seller</option>
            </select>

            {error ? <p className="text-sm text-rose-300">{error}</p> : null}
            <button className="gradient-btn w-full rounded-xl px-4 py-3 text-sm font-semibold" disabled={loading}>
              {loading ? 'Creating account...' : 'Create Account'}
            </button>
          </form>

          <p className="mt-4 text-sm text-slate-300">
            Have an account? <Link className="text-indigo-200 hover:text-white" to="/login">Login</Link>
          </p>
        </section>
      </main>
    </PageTransition>
  );
}

export default SignupPage;