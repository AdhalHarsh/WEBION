import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import PageTransition from '../components/PageTransition';
import AnimatedSection from '../components/AnimatedSection';
import ProductCard from '../components/ProductCard';
import ProductSkeletonGrid from '../components/ProductSkeletonGrid';
import { products as fallbackProducts } from '../data';
import { api } from '../services/api';
import StatusBanner from '../components/StatusBanner';
import LoadingOverlay from '../components/LoadingOverlay';

function HomePage() {
  const [loading, setLoading] = useState(true);
  const [items, setItems] = useState([]);
  const [error, setError] = useState('');
  const [usingFallback, setUsingFallback] = useState(false);

  const loadProducts = async () => {
    try {
      setLoading(true);
      setError('');
      setUsingFallback(false);
      const data = await api.getProducts();
      setItems(data);
    } catch (_error) {
      setItems(fallbackProducts);
      setUsingFallback(true);
      setError('Failed to load products. Showing curated fallback items.');
    } finally {
      setTimeout(() => setLoading(false), 260);
    }
  };

  useEffect(() => {
    loadProducts();
  }, []);

  return (
    <PageTransition>
      <AnimatedSection className="hero-shell mx-auto mt-8 max-w-7xl rounded-[1.3rem] border border-white/15 px-6 py-14 lg:px-12">
        <div className="float-orb one"></div>
        <div className="float-orb two"></div>
        <div className="hero-content max-w-3xl">
          <p className="mb-4 inline-flex rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.15em] text-indigo-200">
            AR-Powered Live Commerce Platform
          </p>
          <h1 className="display-font text-4xl font-bold leading-tight text-white lg:text-6xl">Experience Products Before You Buy</h1>
          <p className="mt-4 max-w-2xl text-base text-slate-300 lg:text-lg">
            Live shopping, immersive product storytelling, and AR-ready confidence in one premium commerce experience.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/live" className="gradient-btn rounded-xl px-6 py-3 text-sm font-semibold">Join Live Shopping</Link>
            <Link to="/products" className="rounded-xl border border-white/20 bg-white/5 px-6 py-3 text-sm font-semibold text-slate-100 transition hover:bg-white/10">
              Browse Products
            </Link>
          </div>
        </div>
      </AnimatedSection>

      <section className="mx-auto mt-14 max-w-7xl px-5 lg:px-8">
        <AnimatedSection className="mb-6 flex items-end justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.15em] text-indigo-200">Curated Picks</p>
            <h2 className="display-font text-3xl font-semibold text-white">Featured Products</h2>
          </div>
          <Link to="/products" className="text-sm font-semibold text-indigo-200 transition hover:text-white">
            View all products -&gt;
          </Link>
        </AnimatedSection>

        <StatusBanner
          type={usingFallback ? 'warning' : 'error'}
          message={error}
          className="mb-4"
          action={
            <button onClick={loadProducts} className="rounded-lg border border-white/25 px-3 py-1 text-xs font-semibold text-white">
              Retry
            </button>
          }
        />

        {loading ? (
          <div className="space-y-3">
            <LoadingOverlay message="Fetching featured products..." />
            <ProductSkeletonGrid count={3} />
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {items.slice(0, 3).map((product, index) => (
              <ProductCard key={product._id || product.id} product={normalizeProduct(product)} index={index} />
            ))}
          </div>
        )}
      </section>
    </PageTransition>
  );
}

function normalizeProduct(product) {
  return {
    ...product,
    id: product.id || product._id
  };
}

export default HomePage;