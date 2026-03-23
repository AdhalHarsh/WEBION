import { useState } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import PageTransition from '../components/PageTransition';
import Spinner from '../components/Spinner';
import StatusBanner from '../components/StatusBanner';

function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from?.pathname || '/';

  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      setError('');
      const user = await login(form);
      const dest = location.state?.from?.pathname || (user?.role === 'seller' ? '/seller' : '/');
      navigate(dest, { replace: true });
    } catch (err) {
      const raw = (err.message || '').toLowerCase();
      if (raw.includes('invalid credentials')) {
        setError('Invalid login credentials');
      } else {
        setError('Unable to login right now. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <PageTransition>
      <main className="mx-auto mt-10 max-w-md px-5">
        <section className="soft-card p-7">
          <h1 className="display-font text-3xl font-semibold text-white">Login</h1>
          <p className="mt-2 text-slate-300">Access your live commerce account.</p>

          <form className="mt-6 space-y-4" onSubmit={onSubmit}>
            <input
              className="w-full rounded-xl border border-white/20 bg-white/5 px-4 py-3 text-white outline-none focus:border-indigo-400 disabled:opacity-70"
              type="email"
              placeholder="Email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              disabled={loading}
              required
            />
            <input
              className="w-full rounded-xl border border-white/20 bg-white/5 px-4 py-3 text-white outline-none focus:border-indigo-400 disabled:opacity-70"
              type="password"
              placeholder="Password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              disabled={loading}
              required
            />

            <StatusBanner type="error" message={error} />

            <button
              className="gradient-btn inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-70"
              disabled={loading}
              aria-busy={loading}
            >
              {loading ? (
                <>
                  <Spinner size="sm" />
                  Signing in...
                </>
              ) : (
                'Login'
              )}
            </button>
          </form>

          <p className="mt-4 text-sm text-slate-300">
            No account? <Link className="text-indigo-200 hover:text-white" to="/signup">Create one</Link>
          </p>
        </section>
      </main>
    </PageTransition>
  );
}

export default LoginPage;