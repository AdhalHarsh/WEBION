import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import PageTransition from '../components/PageTransition';
import VideoContainer from '../components/VideoContainer';
import LiveChatBox from '../components/LiveChatBox';
import ReactionButtons from '../components/ReactionButtons';
import { products as fallbackProducts, staticChat } from '../data';
import { motion } from 'framer-motion';
import { api } from '../services/api';

function LivePage() {
  const [featured, setFeatured] = useState(fallbackProducts[0]);

  useEffect(() => {
    async function loadProducts() {
      try {
        const data = await api.getProducts();
        if (data.length) {
          const first = data[0];
          setFeatured({ ...first, id: first.id || first._id });
        }
      } catch (_error) {
        // Keep fallback data if API is unavailable.
      }
    }

    loadProducts();
  }, []);

  return (
    <PageTransition>
      <main className="mx-auto mt-8 grid max-w-7xl gap-6 px-5 lg:grid-cols-3 lg:px-8">
        <section className="lg:col-span-2">
          <VideoContainer />
          <ReactionButtons />

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="soft-card mt-5 overflow-hidden"
          >
            <img src={featured.image} alt={featured.name} className="h-44 w-full object-cover" />
            <div className="space-y-3 p-4">
              <div>
                <p className="text-xs uppercase tracking-[0.12em] text-indigo-200">Current Spotlight</p>
                <h3 className="text-xl font-semibold text-white">{featured.name}</h3>
                <p className="text-sm text-slate-300">${featured.price}</p>
              </div>
              <Link to={`/product/${featured.id}`} className="gradient-btn inline-flex w-full items-center justify-center rounded-xl px-4 py-2 text-sm font-semibold">
                Buy Now
              </Link>
            </div>
          </motion.div>
        </section>

        <aside className="lg:col-span-1">
          <LiveChatBox messages={staticChat} />
        </aside>
      </main>
    </PageTransition>
  );
}

export default LivePage;