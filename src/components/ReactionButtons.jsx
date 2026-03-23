import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const map = {
  heart: '❤',
  fire: '🔥',
  like: '👍'
};

function ReactionButtons() {
  const [floats, setFloats] = useState([]);

  const spawn = (type) => {
    const item = {
      id: `${type}-${Date.now()}-${Math.random()}`,
      type,
      left: Math.random() * 70 + 10
    };
    setFloats((prev) => [...prev, item]);
    setTimeout(() => {
      setFloats((prev) => prev.filter((entry) => entry.id !== item.id));
    }, 900);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="soft-card relative mt-5 p-4"
    >
      <p className="text-sm font-semibold text-white">Live Reactions</p>
      <div className="mt-3 flex gap-3">
        <button onClick={() => spawn('heart')} className="rounded-xl border border-white/20 bg-white/10 px-4 py-2 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-white/20">Heart</button>
        <button onClick={() => spawn('fire')} className="rounded-xl border border-white/20 bg-white/10 px-4 py-2 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-white/20">Fire</button>
        <button onClick={() => spawn('like')} className="rounded-xl border border-white/20 bg-white/10 px-4 py-2 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-white/20">Like</button>
      </div>

      <AnimatePresence>
        {floats.map((item) => (
          <motion.span
            key={item.id}
            initial={{ y: 0, opacity: 0, scale: 0.8 }}
            animate={{ y: -80, opacity: [0, 1, 0], scale: 1.15 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.9, ease: 'easeOut' }}
            className="absolute bottom-3 text-lg"
            style={{ left: `${item.left}%` }}
          >
            {map[item.type]}
          </motion.span>
        ))}
      </AnimatePresence>
    </motion.div>
  );
}

export default ReactionButtons;