import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

function ProductMiniCard({ product }) {
  const navigate = useNavigate();
  const price = product.price
    ? (typeof product.price === 'number' && product.price < 10000
        ? `$${product.price}`
        : `₹${Number(product.price).toLocaleString('en-IN')}`)
    : '';

  return (
    <div className="flex items-center gap-3 rounded-xl border border-white/12 bg-white/6 p-2.5">
      {product.image && (
        <img
          src={product.image}
          alt={product.name}
          className="h-14 w-14 flex-shrink-0 rounded-lg object-cover"
        />
      )}
      <div className="min-w-0 flex-1">
        <p className="truncate text-xs font-semibold text-white">{product.name}</p>
        {price && <p className="text-xs font-bold text-violet-300">{price}</p>}
        {product.reason && (
          <p className="mt-0.5 line-clamp-2 text-[10px] text-slate-400">{product.reason}</p>
        )}
      </div>
      <div className="flex flex-col gap-1">
        <button
          onClick={() => navigate(`/product/${product.id}`)}
          className="rounded-lg bg-violet-600 px-2.5 py-1 text-[10px] font-bold text-white hover:bg-violet-500 transition"
        >
          Buy
        </button>
        <button
          onClick={() =>
            navigate('/ar', {
              state: {
                product: { id: String(product.id), name: product.name, image: product.image, price: product.price, category: product.category || '' },
                from: '/chat',
              },
            })
          }
          className="rounded-lg border border-violet-500/40 bg-violet-500/15 px-2.5 py-1 text-[10px] font-bold text-violet-300 hover:bg-violet-500/25 transition"
        >
          AR
        </button>
      </div>
    </div>
  );
}

function TypingDots() {
  return (
    <div className="flex items-center gap-1 px-1 py-1">
      {[0, 1, 2].map((i) => (
        <motion.div
          key={i}
          className="h-2 w-2 rounded-full bg-violet-400"
          animate={{ opacity: [0.3, 1, 0.3], y: [0, -4, 0] }}
          transition={{ duration: 0.8, repeat: Infinity, delay: i * 0.18 }}
        />
      ))}
    </div>
  );
}

function MessageBubble({ msg }) {
  const isUser = msg.role === 'user';
  const isTyping = msg.type === 'typing';

  if (isTyping) {
    return (
      <div className="flex items-end gap-2">
        <div className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full bg-violet-600/40 text-xs">
          🤖
        </div>
        <div className="rounded-2xl rounded-bl-sm border border-white/10 bg-white/8 px-3 py-2">
          <TypingDots />
        </div>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className={`flex items-end gap-2 ${isUser ? 'flex-row-reverse' : ''}`}
    >
      {/* Avatar */}
      <div
        className={`flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full text-xs font-bold
          ${isUser ? 'bg-blue-600/50 text-blue-200' : 'bg-violet-600/40 text-violet-200'}`}
      >
        {isUser ? '👤' : '🤖'}
      </div>

      {/* Bubble */}
      <div
        className={`max-w-[85%] rounded-2xl border px-3 py-2.5
          ${isUser
            ? 'rounded-br-sm border-blue-500/25 bg-blue-600/20 text-right'
            : 'rounded-bl-sm border-white/12 bg-white/8'}`}
      >
        {/* Text */}
        {msg.text && (
          <p className="whitespace-pre-wrap text-sm leading-relaxed text-slate-100">{msg.text}</p>
        )}

        {/* Product cards */}
        {msg.products && msg.products.length > 0 && (
          <div className="mt-2 flex flex-col gap-2">
            {msg.products.map((p) => (
              <ProductMiniCard key={p.id} product={p} />
            ))}
          </div>
        )}

        {/* Timestamp */}
        <p className={`mt-1 text-[10px] text-slate-500 ${isUser ? 'text-right' : ''}`}>
          {msg.time}
        </p>
      </div>
    </motion.div>
  );
}

export default MessageBubble;
