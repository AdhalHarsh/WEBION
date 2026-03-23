/**
 * ARPage.jsx
 * Fetches all products from the API, passes them to ARTryOn.
 * The selected product is identified from React Router location.state
 * (preferred) or query params (fallback).
 */
import { useEffect, useState } from 'react';
import { useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import ARTryOn from '../components/ARTryOn';
import { api } from '../services/api';

function ARPage() {
  const navigate   = useNavigate();
  const location   = useLocation();
  const [params]   = useSearchParams();

  const [products, setProducts]     = useState([]);
  const [loading, setLoading]       = useState(true);
  const [selectedId, setSelectedId] = useState(null);

  // Resolve initial product from router state or query params
  useEffect(() => {
    const stateProduct = location.state?.product;
    const qpId = params.get('productId');
    if (stateProduct?.id) setSelectedId(String(stateProduct.id));
    else if (qpId)        setSelectedId(qpId);
  }, []);

  // Fetch all products so the in-AR switcher shows real products
  useEffect(() => {
    api.getProducts()
      .then(data => {
        const normalized = (Array.isArray(data) ? data : []).map(p => ({
          ...p,
          id: String(p.id || p._id),
        }));
        setProducts(normalized);
        // If no selection yet, default to first product
        setSelectedId(prev => prev || (normalized[0]?.id ?? null));
      })
      .catch(() => {
        // If API fails, build a minimal product from query params
        const name  = params.get('productName')  ? decodeURIComponent(params.get('productName'))  : 'Product';
        const image = params.get('productImage') ? decodeURIComponent(params.get('productImage')) : '';
        const id    = params.get('productId') || '1';
        setProducts([{ id, name, image }]);
        setSelectedId(id);
      })
      .finally(() => setLoading(false));
  }, []);

  const from = params.get('from') || location.state?.from || '/products';
  const selectedProduct = products.find(p => p.id === selectedId) || products[0] || null;

  if (loading) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black">
        <div className="text-center">
          <div className="ar-status-dot waiting mx-auto mb-3" style={{ width: 14, height: 14 }} />
          <p className="text-sm text-slate-300">Loading products...</p>
        </div>
      </div>
    );
  }

  return (
    <ARTryOn
      products={products}
      selectedProduct={selectedProduct}
      onSelectProduct={p => setSelectedId(p.id)}
      onClose={() => navigate(from)}
      onCapture={() => {}}
    />
  );
}

export default ARPage;
