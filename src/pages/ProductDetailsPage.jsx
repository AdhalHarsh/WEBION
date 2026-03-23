import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import PageTransition from '../components/PageTransition';
import { products as fallbackProducts } from '../data';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import Spinner from '../components/Spinner';
import StatusBanner from '../components/StatusBanner';
import ARTryOnModal from '../features/ar-tryon/ARTryOnModal';

function ProductDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  const [product, setProduct] = useState(
    fallbackProducts.find((item) => String(item.id) === String(id)) || fallbackProducts[0]
  );
  const [message, setMessage] = useState({ type: '', text: '' });
  const [productLoading, setProductLoading] = useState(true);
  const [addLoading, setAddLoading] = useState(false);
  const [showARModal, setShowARModal] = useState(false);

  useEffect(() => {
    async function loadProduct() {
      try {
        setProductLoading(true);
        setMessage({ type: '', text: '' });
        const data = await api.getProductById(id);
        setProduct({ ...data, id: data.id || data._id });
      } catch (_error) {
        setMessage({ type: 'warning', text: 'Failed to load product details. Showing fallback details.' });
      } finally {
        setProductLoading(false);
      }
    }

    loadProduct();
  }, [id]);

  const addToCart = async () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: { pathname: `/product/${id}` } } });
      return;
    }

    try {
      setAddLoading(true);
      setMessage({ type: '', text: '' });
      await api.addToCart({ productId: product.id || product._id, quantity: 1 });
      setMessage({ type: 'success', text: 'Added to cart successfully' });
    } catch (_err) {
      setMessage({ type: 'error', text: 'Unable to add this product to cart. Please try again.' });
    } finally {
      setAddLoading(false);
    }
  };

  return (
    <PageTransition>
      <main className="mx-auto mt-8 max-w-7xl px-5 lg:px-8">
        <section className="grid gap-6 lg:grid-cols-2">
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="soft-card overflow-hidden p-3">
            <img src={product.image} alt={product.name} className="h-full max-h-[560px] w-full rounded-2xl object-cover" />
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }} className="soft-card p-7 lg:p-9">
            <p className="text-sm font-semibold uppercase tracking-[0.15em] text-indigo-200">Product Details</p>
            <h1 className="mt-2 text-3xl font-semibold text-white">{product.name}</h1>
            <p className="mt-3 text-2xl font-bold text-slate-100">${product.price}</p>
            <p className="mt-4 leading-relaxed text-slate-300">{product.description}</p>

            <div className="mt-8 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={addToCart}
                disabled={addLoading || productLoading}
                className="gradient-btn inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-70"
              >
                {addLoading ? (
                  <>
                    <Spinner size="sm" />
                    Adding...
                  </>
                ) : (
                  'Add to Cart'
                )}
              </button>
              <button
                type="button"
                onClick={() => {
                  if (!isAuthenticated) { navigate('/login', { state: { from: { pathname: `/product/${id}` } } }); return; }
                  navigate('/checkout', { state: { product: { id: product.id, name: product.name, image: product.image, price: product.price }, quantity: 1 } });
                }}
                className="gradient-btn inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold"
              >
                Buy Now
              </button>
              <button type="button" className="ar-try-btn" onClick={() => setShowARModal(true)}>
                ✦ Try in AR
              </button>
            </div>

            {productLoading ? (
              <div className="mt-4 inline-flex items-center gap-2 text-sm text-slate-200">
                <Spinner size="sm" />
                Loading product details...
              </div>
            ) : null}
            <StatusBanner type={message.type || 'info'} message={message.text} className="mt-4" />
          </motion.div>
        </section>
      </main>

      {showARModal && (
        <ARTryOnModal
          mannequinImageSrc={product.image}
          productName={product.name}
          onClose={() => setShowARModal(false)}
        />
      )}
    </PageTransition>
  );
}

export default ProductDetailsPage;