import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

const emojiByType = {
  heart: '??',
  fire: '??',
  like: '??'
};

function ReactionOverlay({ socket }) {
  const [bursts, setBursts] = useState([]);

  useEffect(() => {
    if (!socket) return undefined;

    function onReaction(payload) {
      const reaction = payload.reaction;
      if (!emojiByType[reaction]) return;
      const id = payload.id || `${Date.now()}-${Math.random()}`;

      const item = {
        id,
        reaction,
        left: Math.random() * 72 + 10
      };

      setBursts((prev) => [...prev, item]);
      setTimeout(() => {
        setBursts((prev) => prev.filter((entry) => entry.id !== id));
      }, 1400);
    }

    socket.on('reaction', onReaction);

    return () => {
      socket.off('reaction', onReaction);
    };
  }, [socket]);

  const sendReaction = (reaction) => {
    if (!socket) return;
    socket.emit('reaction', { reaction });
  };

  return (
    <section className="soft-card relative mt-4 overflow-hidden p-4">
      <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/10 via-transparent to-indigo-500/10" />
      <div className="relative z-10">
        <p className="text-sm font-semibold text-white">Live Reactions</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => sendReaction('heart')}
            className="rounded-xl border border-white/20 bg-white/10 px-3 py-1.5 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-white/20"
          >
            ?? Love
          </button>
          <button
            type="button"
            onClick={() => sendReaction('fire')}
            className="rounded-xl border border-white/20 bg-white/10 px-3 py-1.5 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-white/20"
          >
            ?? Fire
          </button>
          <button
            type="button"
            onClick={() => sendReaction('like')}
            className="rounded-xl border border-white/20 bg-white/10 px-3 py-1.5 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-white/20"
          >
            ?? Like
          </button>
        </div>
      </div>

      <AnimatePresence>
        {bursts.map((item) => (
          <motion.span
            key={item.id}
            initial={{ opacity: 0, y: 22, scale: 0.9 }}
            animate={{ opacity: [0, 1, 0], y: -120, scale: 1.2 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.3, ease: 'easeOut' }}
            className="pointer-events-none absolute bottom-4 text-2xl"
            style={{ left: `${item.left}%` }}
          >
            {emojiByType[item.reaction]}
          </motion.span>
        ))}
      </AnimatePresence>
    </section>
  );
}

export default ReactionOverlay;

