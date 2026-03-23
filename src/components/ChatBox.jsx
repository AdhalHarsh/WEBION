import { useEffect, useRef, useState } from 'react';

function ChatBox({ socket, userName, role }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const listRef = useRef(null);

  useEffect(() => {
    if (!socket) return undefined;

    function onMessage(payload) {
      setMessages((prev) => [...prev, payload]);
    }

    socket.on('chat-message', onMessage);

    return () => {
      socket.off('chat-message', onMessage);
    };
  }, [socket]);

  useEffect(() => {
    if (!listRef.current) return;
    listRef.current.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages]);

  const sendMessage = (event) => {
    event.preventDefault();
    const message = input.trim();
    if (!message || !socket) return;

    socket.emit('chat-message', { message });
    setInput('');
  };

  return (
    <section className="h-[520px] rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-xl">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-sm font-semibold text-white">Live Chat</h3>
        <span className="rounded-full border border-emerald-300/40 bg-emerald-400/20 px-2 py-1 text-xs font-semibold text-emerald-200">
          LIVE
        </span>
      </div>

      <div ref={listRef} className="chat-scroll h-[392px] space-y-2 overflow-y-auto pr-1">
        {messages.length === 0 ? (
          <p className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs text-slate-300">
            No messages yet. Start the conversation.
          </p>
        ) : null}

        {messages.map((message) => {
          const isSystem = message.type === 'system';
          return (
            <article
              key={message.id}
              className={`rounded-xl border px-3 py-2 ${
                isSystem
                  ? 'border-cyan-300/30 bg-cyan-500/10'
                  : 'border-white/15 bg-black/20'
              }`}
            >
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-indigo-200">
                {message.userName || 'Guest'}
                {!isSystem ? ` • ${(message.role || 'audience').toUpperCase()}` : ''}
              </p>
              <p className="mt-1 text-sm text-slate-100">{message.message}</p>
            </article>
          );
        })}
      </div>

      <form className="mt-3 space-y-2" onSubmit={sendMessage}>
        <input
          value={input}
          onChange={(event) => setInput(event.target.value)}
          className="w-full rounded-xl border border-white/15 bg-black/20 px-3 py-2 text-sm text-white placeholder:text-slate-400 focus:border-cyan-300/70 focus:outline-none"
          placeholder={`Chat as ${userName} (${role})`}
          maxLength={180}
        />
        <button className="gradient-btn w-full rounded-xl px-4 py-2 text-sm font-semibold" type="submit">
          Send Message
        </button>
      </form>
    </section>
  );
}

export default ChatBox;

