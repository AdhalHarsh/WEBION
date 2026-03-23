import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';

function ProductCard({ product, index = 0 }) {
  const navigate = useNavigate();
  return (
    <motion.article
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.4, delay: index * 0.06 }}
      whileHover={{ y: -6, scale: 1.02 }}
      className="product-card group soft-card overflow-hidden"
    >
      <div className="relative aspect-[4/3] overflow-hidden">
        <img src={product.image} alt={product.name} className="product-image h-full w-full object-cover" />

        {/* AR badge on image */}
        <div className="absolute left-3 top-3 rounded-full border border-violet-400/50 bg-violet-500/25 px-2 py-1 text-[10px] font-bold uppercase tracking-widest text-violet-200 backdrop-blur-sm">
          AR Ready
        </div>

        {/* Hover overlay with View button */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          whileHover={{ opacity: 1, y: 0 }}
          className="quick-actions absolute inset-x-3 bottom-3"
        >
          <Link
            to={`/product/${product.id}`}
            className="gradient-btn block w-full rounded-xl px-3 py-2 text-center text-xs font-semibold"
          >
            View Details
          </Link>
        </motion.div>
      </div>

      <div className="p-5">
        <h3 className="text-lg font-semibold text-white">{product.name}</h3>
        <p className="mt-1 text-sm text-slate-300">${product.price}</p>

        {/* Always-visible AR button */}
        <button
          type="button"
          onClick={() => navigate('/ar', { state: { product: { id: String(product.id), name: product.name, image: product.image, price: product.price, category: product.category || '' }, from: '/products' } })}
          className="ar-card-btn mt-4 w-full"
        >
          <span className="ar-card-btn-icon">✦</span>
          Try On with AR
        </button>
      </div>
    </motion.article>
  );
}

export default ProductCard;
