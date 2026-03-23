import { useEffect, useRef, useState } from 'react';
import { io } from 'socket.io-client';
import PageTransition from '../components/PageTransition';
import VideoContainer from '../components/VideoContainer';
import ChatBox from '../components/ChatBox';
import ReactionOverlay from '../components/ReactionOverlay';
import ProductOverlay from '../components/ProductOverlay';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import ARTryOnModal from '../features/ar-tryon/ARTryOnModal';

const FALLBACK_CHANNEL = 'ar-live-commerce-demo';

function normalizeProduct(product) {
  return {
    ...product,
    id: product.id || product._id
  };
}

function LiveStreamPage() {
  const { user, isAuthenticated } = useAuth();

  const role = user?.role === 'seller' ? 'host' : 'audience';
  const userName = user?.name || (isAuthenticated ? 'User' : 'Guest');

  const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';
  const serverBaseUrl = import.meta.env.VITE_SOCKET_URL || apiBaseUrl.replace(/\/api\/?$/, '');
  const channelName = import.meta.env.VITE_LIVE_CHANNEL || FALLBACK_CHANNEL;

  const [socket, setSocket] = useState(null);
  const [status, setStatus] = useState('preparing');
  const [statusMessage, setStatusMessage] = useState('Preparing live stream...');

  const [products, setProducts] = useState([]);
  const [selectedProductId, setSelectedProductId] = useState('');
  const [featuredProduct, setFeaturedProduct] = useState(null);
  const [audienceCount, setAudienceCount] = useState(0);
  const [arProduct, setArProduct] = useState(null);
  const sellerVideoRef = useRef(null); // ref to seller's remote video, for AR

  useEffect(() => {
    const nextSocket = io(serverBaseUrl, {
      transports: ['websocket', 'polling']
    });

    nextSocket.on('connect', () => {
      nextSocket.emit('join-live', {
        channelName,
        userName,
        role
      });
    });

    nextSocket.on('live-state', (payload) => {
      if (payload?.featuredProduct) {
        setFeaturedProduct(normalizeProduct(payload.featuredProduct));
      }
    });

    nextSocket.on('featured-product', (payload) => {
      if (!payload?.featuredProduct) {
        setFeaturedProduct(null);
        return;
      }
      setFeaturedProduct(normalizeProduct(payload.featuredProduct));
    });

    nextSocket.on('live-audience-count', (payload) => {
      if (payload?.channelName !== channelName) return;
      setAudienceCount(payload.count || 0);
    });

    setSocket(nextSocket);

    return () => {
      nextSocket.disconnect();
      setSocket(null);
    };
  }, [serverBaseUrl, channelName, role, userName]);

  useEffect(() => {
    async function loadProducts() {
      try {
        const data = await api.getProducts();
        const normalized = Array.isArray(data) ? data.map(normalizeProduct) : [];
        setProducts(normalized);

        if (normalized.length && !featuredProduct) {
          setSelectedProductId(String(normalized[0].id));
        }
      } catch (_error) {
        setProducts([]);
      }
    }

    loadProducts();
  }, []);

  const handleFeatureProduct = () => {
    if (!socket || !selectedProductId) return;
    const selected = products.find((entry) => String(entry.id) === String(selectedProductId));
    if (!selected) return;

    socket.emit('feature-product', { featuredProduct: selected });
    setFeaturedProduct(selected);
  };

  return (
    <PageTransition>
      <main className="mx-auto mt-8 grid max-w-7xl gap-6 px-5 lg:grid-cols-3 lg:px-8">
        <section className="lg:col-span-2">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/15 bg-white/5 px-4 py-3 backdrop-blur-sm">
            <div>
              <p className="text-[11px] uppercase tracking-[0.12em] text-cyan-200">Phase 3: Live Commerce</p>
              <p className="text-sm text-slate-200">
                Channel: <span className="font-semibold text-white">{channelName}</span>
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs text-slate-100">
                Role: <span className="font-semibold capitalize text-white">{role}</span>
              </span>
              <span className="rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs text-slate-100">
                Viewers: <span className="font-semibold text-white">{audienceCount}</span>
              </span>
            </div>
          </div>

          {status === 'error' ? (
            <div className="mb-4 rounded-xl border border-red-300/40 bg-red-500/10 px-4 py-3 text-sm text-red-100">
              {statusMessage}
            </div>
          ) : (
            <div className="mb-4 rounded-xl border border-cyan-300/30 bg-cyan-500/10 px-4 py-3 text-sm text-cyan-100">
              {statusMessage}
            </div>
          )}

          <VideoContainer
            socket={socket}
            channelName={channelName}
            role={role}
            sellerVideoExternalRef={role === 'audience' ? sellerVideoRef : null}
            onStatusChange={(nextStatus, message) => {
              if (nextStatus === 'connected') {
                setStatus('connected');
                setStatusMessage('Camera ready. Waiting for other participant...');
              }
              if (nextStatus === 'error') {
                setStatus('error');
                setStatusMessage(message || 'Connection failed');
              }
            }}
          />

          <ReactionOverlay socket={socket} />

          <ProductOverlay
            featuredProduct={featuredProduct}
            products={products}
            isHost={role === 'host'}
            selectedProductId={selectedProductId}
            onSelectedProductId={setSelectedProductId}
            onFeatureProduct={handleFeatureProduct}
            onTryInAR={(product) => setArProduct(product)}
          />
        </section>

        <aside className="lg:col-span-1">
          <ChatBox socket={socket} userName={userName} role={role} />
        </aside>
      </main>

      {arProduct && (
        <ARTryOnModal
          sellerVideoRef={sellerVideoRef.current ? sellerVideoRef : null}
          mannequinImageSrc={arProduct.image}
          productName={arProduct.name}
          onClose={() => setArProduct(null)}
        />
      )}
    </PageTransition>
  );
}

export default LiveStreamPage;

