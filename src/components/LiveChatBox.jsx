import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';

function LiveChatBox({ messages }) {
  const listRef = useRef(null);

  useEffect(() => {
    if (!listRef.current) return;
    listRef.current.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' });
  }, []);

  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="soft-card flex h-[470px] flex-col p-4"
    >
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-sm font-semibold text-white">Live Chat</h3>
        <span className="rounded-full border border-emerald-300/40 bg-emerald-400/20 px-2 py-1 text-xs font-semibold text-emerald-200">LIVE</span>
      </div>

      <div ref={listRef} className="chat-scroll flex-1 space-y-3 overflow-y-auto pr-1">
        {messages.map((entry, index) => (
          <div key={`${entry.user}-${index}`} className={`chat-bubble p-3 ${index % 2 ? 'ml-4' : ''}`}>
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-indigo-200">{entry.user}</p>
            <p className="mt-1 text-sm text-slate-100">{entry.message}</p>
          </div>
        ))}
      </div>

      <div className="mt-3 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-sm text-slate-400">Message input (coming soon)</div>
    </motion.section>
  );
}

export default LiveChatBox;