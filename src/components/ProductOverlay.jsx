import { Link } from 'react-router-dom';

function ProductOverlay({
  featuredProduct,
  products,
  isHost,
  selectedProductId,
  onSelectedProductId,
  onFeatureProduct,
  onTryInAR,
}) {
  return (
    <section className="soft-card mt-4 overflow-hidden">
      {featuredProduct ? (
        <img
          src={featuredProduct.image}
          alt={featuredProduct.name}
          className="h-48 w-full object-cover"
        />
      ) : (
        <div className="flex h-48 w-full items-center justify-center bg-slate-900 text-slate-300">
          Host has not featured a product yet.
        </div>
      )}

      <div className="space-y-3 p-4">
        <div>
          <p className="text-xs uppercase tracking-[0.12em] text-cyan-200">Featured During Live</p>
          <h3 className="text-xl font-semibold text-white">{featuredProduct?.name || 'Waiting for product'}</h3>
          <p className="text-sm text-slate-300">
            {featuredProduct ? `$${featuredProduct.price}` : 'Product spotlight will appear here'}
          </p>
        </div>

        {featuredProduct ? (
          <div className="flex flex-col gap-2">
            <Link
              to={`/product/${featuredProduct.id}`}
              className="gradient-btn inline-flex w-full items-center justify-center rounded-xl px-4 py-2 text-sm font-semibold"
            >
              Buy Now
            </Link>
            {!isHost && (
              <button
                type="button"
                onClick={() => onTryInAR?.(featuredProduct)}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-violet-400/40 bg-violet-500/20 px-4 py-2 text-sm font-semibold text-violet-200 transition hover:bg-violet-500/30"
              >
                <span>✦</span> Try in AR
              </button>
            )}
          </div>
        ) : null}

        {isHost ? (
          <div className="space-y-2 rounded-xl border border-white/15 bg-white/5 p-3">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-indigo-200">Host Controls</p>
            <select
              value={selectedProductId}
              onChange={(event) => onSelectedProductId(event.target.value)}
              className="w-full rounded-lg border border-white/15 bg-black/30 px-2 py-2 text-sm text-white"
            >
              <option value="">Select product</option>
              {products.map((product) => (
                <option key={product.id} value={String(product.id)}>
                  {product.name}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={onFeatureProduct}
              className="rounded-lg border border-cyan-300/40 bg-cyan-500/20 px-3 py-2 text-sm font-semibold text-cyan-100 transition hover:bg-cyan-500/30"
            >
              Feature Product For Audience
            </button>
          </div>
        ) : null}
      </div>
    </section>
  );
}

export default ProductOverlay;

