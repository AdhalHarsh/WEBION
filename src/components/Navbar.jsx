import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';

function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { isAuthenticated, user, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const isSeller = user?.role === 'seller';

  const links = isSeller
    ? [
        { label: 'Home',     to: '/seller' },
        { label: 'Go Live',  to: '/live' },
        { label: 'Products', to: '/products' },
        { label: 'Orders',   to: '/orders' },
        { label: 'Dashboard',to: '/dashboard' },
      ]
    : [
        { label: 'Home',        to: '/' },
        { label: 'Live',        to: '/live' },
        { label: 'Products',    to: '/products' },
        { label: 'Room AI',     to: '/room-ai' },
        { label: 'Interior AI', to: '/interior-ai' },
        ...(isAuthenticated
          ? [{ label: 'Cart', to: '/cart' }, { label: 'Orders', to: '/orders' }]
          : []),
      ];

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <header className={`premium-nav sticky top-0 z-50 ${scrolled ? 'scrolled' : ''}`}>
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 lg:px-8">
        <Link to="/" className="group flex items-center gap-3 transition hover:opacity-90">
          <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-white/10 text-sm font-bold text-white">AR</span>
          <div>
            <p className="text-[11px] font-semibold tracking-[0.18em] text-indigo-200">LIVE COMMERCE</p>
            <p className="display-font text-xl font-semibold text-white">Webion</p>
          </div>
        </Link>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="rounded-xl border border-white/20 bg-white/5 p-2 text-slate-200 lg:hidden"
          aria-label="Open menu"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M3 5a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 5a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm1 4a1 1 0 100 2h12a1 1 0 100-2H4z" clipRule="evenodd" /></svg>
        </button>

        <ul className="hidden items-center gap-1 lg:flex">
          {links.map((link) => (
            <li key={link.label}>
              <NavLink to={link.to} end={link.to === '/'} className={({ isActive }) => `nav-link rounded-xl px-4 py-2 text-sm font-medium transition ${isActive ? 'active text-white' : 'text-slate-300 hover:text-white'}`}>
                {link.label}
              </NavLink>
            </li>
          ))}
          {!isAuthenticated ? (
            <li>
              <Link to="/login" className="gradient-btn rounded-xl px-4 py-2 text-sm font-semibold">Login</Link>
            </li>
          ) : (
            <li className="flex items-center gap-2 pl-3">
              <span className="text-xs text-slate-300">Hi, {user?.name || 'User'}</span>
              <button type="button" onClick={handleLogout} className="rounded-xl border border-white/20 bg-white/5 px-3 py-2 text-xs font-semibold text-slate-100 transition hover:bg-white/10">Logout</button>
            </li>
          )}
        </ul>
      </nav>

      <motion.div initial={false} animate={{ height: open ? 'auto' : 0, opacity: open ? 1 : 0 }} className="mx-auto max-w-7xl overflow-hidden px-5 lg:hidden">
        <ul className="mb-4 space-y-2 rounded-2xl border border-white/15 bg-slate-900/90 p-3 backdrop-blur">
          {links.map((link) => (
            <li key={link.label}>
              <NavLink
                to={link.to}
                end={link.to === '/'}
                onClick={() => setOpen(false)}
                className={({ isActive }) => `block rounded-xl px-3 py-2 text-sm font-medium transition ${isActive ? 'bg-white/15 text-white' : 'text-slate-300 hover:bg-white/10'}`}
              >
                {link.label}
              </NavLink>
            </li>
          ))}
          {!isAuthenticated ? (
            <li>
              <Link to="/login" onClick={() => setOpen(false)} className="gradient-btn block rounded-xl px-3 py-2 text-center text-sm font-semibold">Login</Link>
            </li>
          ) : (
            <li>
              <button
                type="button"
                onClick={async () => {
                  setOpen(false);
                  await handleLogout();
                }}
                className="block w-full rounded-xl border border-white/20 bg-white/5 px-3 py-2 text-sm font-semibold text-white"
              >
                Logout
              </button>
            </li>
          )}
        </ul>
      </motion.div>
    </header>
  );
}

export default Navbar;