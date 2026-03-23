import { useEffect, useState } from 'react';
import PageTransition from '../components/PageTransition';
import AnimatedSection from '../components/AnimatedSection';
import ProductCard from '../components/ProductCard';
import ProductSkeletonGrid from '../components/ProductSkeletonGrid';
import { products as fallbackProducts } from '../data';
import { api } from '../services/api';
import StatusBanner from '../components/StatusBanner';
import LoadingOverlay from '../components/LoadingOverlay';

function ProductsPage() {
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
      setError('Failed to load products. Showing offline collection.');
    } finally {
      setTimeout(() => setLoading(false), 260);
    }
  };

  useEffect(() => {
    loadProducts();
  }, []);

  return (
    <PageTransition>
      <main className="mx-auto mt-8 max-w-7xl px-5 lg:px-8">
        <AnimatedSection className="mb-8">
          <p className="text-sm font-semibold uppercase tracking-[0.15em] text-indigo-200">Product Catalog</p>
          <h1 className="display-font text-4xl font-semibold text-white">Premium Collection</h1>
          <p className="mt-2 max-w-2xl text-slate-300">
            Discover products from our live showcases. Hover each card for instant actions and deeper product discovery.
          </p>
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
            <LoadingOverlay message="Fetching product catalog..." />
            <ProductSkeletonGrid count={6} />
          </div>
        ) : (
          <section className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {items.map((product, index) => (
              <ProductCard key={product._id || product.id} product={normalizeProduct(product)} index={index} />
            ))}
          </section>
        )}
      </main>
    </PageTransition>
  );
}

function normalizeProduct(product) {
  return {
    ...product,
    id: product.id || product._id
  };
}

export default ProductsPage;