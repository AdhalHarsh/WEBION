import { useEffect, useRef, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import MessageBubble from './MessageBubble';
import QuickButtons from './QuickButtons';
import { api } from '../../services/api';

const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY || '';

const WELCOME = {
  id: 'welcome',
  role: 'ai',
  text: "Hi! I'm your AI shopping assistant 🛍️\n\nI can help you find products, suggest room setups, and answer questions. Use the quick buttons below or just type what you're looking for!",
  time: now(),
};

function now() {
  return new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
}

function uid() {
  return Math.random().toString(36).slice(2);
}

// ─── Filter products locally ──────────────────────────────────────────────────
function filterProducts(products, filters) {
  return products.filter((p) => {
    const price = Number(p.price) || 0;
    const budgetOk = !filters.budget || price <= filters.budget;
    const catOk =
      !filters.category ||
      (p.category || p.name || '').toLowerCase().includes(filters.category.toLowerCase());
    return budgetOk && catOk;
  });
}

// ─── Gemini call ──────────────────────────────────────────────────────────────
async function askGemini(userMessage, products, filters, history) {
  if (!GEMINI_API_KEY) return null;

  const productList = products
    .slice(0, 20)
    .map((p) => `- ${p.name} | ₹${p.price} | category: ${p.category || 'general'} | id: ${p.id}`)
    .join('\n');

  const activeFilters = [
    filters.budget ? `budget ≤ ₹${filters.budget}` : '',
    filters.category ? `category: ${filters.category}` : '',
  ]
    .filter(Boolean)
    .join(', ');

  const systemPrompt = `You are a smart AI shopping assistant for "Webion" — an AR-powered live commerce platform.

Available products:
${productList}

${activeFilters ? `Active filters: ${activeFilters}` : ''}

Rules:
- Be concise and friendly (2-3 sentences max for explanation)
- Recommend 1-3 specific products from the list above when relevant
- Always respond in JSON format like this:
{
  "text": "your response text here",
  "productIds": [1, 2, 3],
  "followUp": "optional follow-up question"
}
- If no products match, say so and suggest adjusting filters
- productIds must be actual IDs from the product list above`;

  const recentHistory = history.slice(-6).map((m) => ({
    role: m.role === 'user' ? 'user' : 'model',
    parts: [{ text: m.text || '' }],
  }));

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${GEMINI_API_KEY}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        system_instruction: { parts: [{ text: systemPrompt }] },
        contents: [
          ...recentHistory,
          { role: 'user', parts: [{ text: userMessage }] },
        ],
        generationConfig: { temperature: 0.5, maxOutputTokens: 512 },
      }),
    }
  );

  if (!res.ok) throw new Error('Gemini error');
  const data = await res.json();
  const raw = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
  return JSON.parse(raw.replace(/```json|```/g, '').trim());
}

// ─── Fallback smart reply (no API key) ───────────────────────────────────────
function smartFallback(userMessage, products, filters) {
  const msg = userMessage.toLowerCase();
  let matched = filterProducts(products, filters);

  // keyword matching
  const keywords = ['sofa', 'chair', 'lamp', 'table', 'mirror', 'glasses', 'eyewear', 'bed', 'desk'];
  const kw = keywords.find((k) => msg.includes(k));
  if (kw) matched = matched.filter((p) => (p.name + (p.category || '')).toLowerCase().includes(kw));

  // budget from message
  const budgetMatch = msg.match(/₹?\s*(\d+)\s*k/);
  if (budgetMatch) {
    const cap = parseInt(budgetMatch[1]) * 1000;
    matched = matched.filter((p) => Number(p.price) <= cap);
  }

  const top = matched.slice(0, 3);
  const text = top.length
    ? `Here are ${top.length} product${top.length > 1 ? 's' : ''} that match your request:`
    : "I couldn't find exact matches. Try adjusting your budget or category filters below, or browse all products.";

  return { text, productIds: top.map((p) => p.id), followUp: top.length ? 'Would you like to see more options or refine your search?' : null };
}

// ─── Main widget ──────────────────────────────────────────────────────────────
function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([WELCOME]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [products, setProducts] = useState([]);
  const [filters, setFilters] = useState({ budget: null, category: null });
  const scrollRef = useRef(null);
  const inputRef = useRef(null);
  const navigate = useNavigate();

  // Load products once
  useEffect(() => {
    api.getProducts().catch(() => []).then((data) => {
      if (Array.isArray(data)) setProducts(data);
    });
  }, []);

  // Auto-scroll
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
    }
  }, [messages]);

  // Focus input when opened
  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 200);
  }, [open]);

  const addMessage = useCallback((msg) => {
    setMessages((prev) => [...prev, { id: uid(), time: now(), ...msg }]);
  }, []);

  async function handleSend(text) {
    const userText = (text || input).trim();
    if (!userText || loading) return;
    setInput('');

    addMessage({ role: 'user', text: userText });
    setLoading(true);

    // Show typing indicator
    const typingId = uid();
    setMessages((prev) => [...prev, { id: typingId, type: 'typing', role: 'ai', time: now() }]);

    try {
      let reply;
      try {
        reply = await askGemini(userText, products, filters, messages);
      } catch (_) {
        reply = null;
      }

      if (!reply) reply = smartFallback(userText, products, filters);

      // Remove typing indicator
      setMessages((prev) => prev.filter((m) => m.id !== typingId));

      // Resolve product IDs to full objects
      const matchedProducts = (reply.productIds || [])
        .map((id) => products.find((p) => String(p.id) === String(id)))
        .filter(Boolean);

      addMessage({
        role: 'ai',
        text: reply.text,
        products: matchedProducts,
      });

      // Follow-up question
      if (reply.followUp) {
        setTimeout(() => {
          addMessage({ role: 'ai', text: reply.followUp });
        }, 800);
      }
    } finally {
      setLoading(false);
    }
  }

  function handleBudget(value) {
    const next = filters.budget === value ? null : value;
    const newFilters = { ...filters, budget: next };
    setFilters(newFilters);

    const label = next ? `₹${(next / 1000).toFixed(0)}k` : 'any budget';
    const msg = next
      ? `Show me products under ${label}${filters.category ? ` in ${filters.category}` : ''}`
      : 'Show me all products regardless of budget';
    handleSend(msg);
  }

  function handleCategory(value) {
    const next = filters.category === value ? null : value;
    const newFilters = { ...filters, category: next };
    setFilters(newFilters);

    const msg = next
      ? `Show me ${next} products${filters.budget ? ` under ₹${(filters.budget / 1000).toFixed(0)}k` : ''}`
      : 'Show me products from all categories';
    handleSend(msg);
  }

  function handleReset() {
    setFilters({ budget: null, category: null });
    addMessage({ role: 'ai', text: 'Filters cleared! What are you looking for?' });
  }

  function handleQuickPrompt(prompt) {
    handleSend(prompt);
  }

  return (
    <>
      {/* Floating button */}
      <motion.button
        onClick={() => setOpen((v) => !v)}
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.94 }}
        className="fixed bottom-6 right-6 z-50 flex h-14 w-14 items-center justify-center rounded-full shadow-2xl shadow-violet-500/40"
        style={{ background: 'linear-gradient(135deg, #7c3aed, #2563eb)' }}
        aria-label="Open AI Chat"
      >
        <AnimatePresence mode="wait">
          {open ? (
            <motion.span key="close" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }} className="text-xl text-white">
              ✕
            </motion.span>
          ) : (
            <motion.span key="open" initial={{ rotate: 90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: -90, opacity: 0 }} className="text-2xl">
              🤖
            </motion.span>
          )}
        </AnimatePresence>

        {/* Unread dot */}
        {!open && (
          <span className="absolute -right-0.5 -top-0.5 h-3.5 w-3.5 rounded-full border-2 border-slate-900 bg-emerald-400" />
        )}
      </motion.button>

      {/* Chat window */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 320, damping: 28 }}
            className="fixed bottom-24 right-6 z-50 flex w-[360px] max-w-[calc(100vw-24px)] flex-col overflow-hidden rounded-2xl border border-white/15 shadow-2xl shadow-black/60"
            style={{ background: 'rgba(10,12,20,0.92)', backdropFilter: 'blur(20px)', height: 540 }}
          >
            {/* Header */}
            <div className="flex items-center gap-3 border-b border-white/10 px-4 py-3"
              style={{ background: 'linear-gradient(135deg, rgba(124,58,237,0.25), rgba(37,99,235,0.15))' }}
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-600/40 text-lg">🤖</div>
              <div>
                <p className="text-sm font-bold text-white">Webion AI Assistant</p>
                <div className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-sm shadow-emerald-400/60" />
                  <span className="text-[11px] text-emerald-300">Online · Smart Shopping</span>
                </div>
              </div>
              <button
                onClick={() => navigate('/products')}
                className="ml-auto rounded-xl border border-white/15 bg-white/5 px-3 py-1.5 text-[11px] font-semibold text-slate-300 hover:bg-white/10 transition"
              >
                All Products
              </button>
            </div>

            {/* Messages */}
            <div ref={scrollRef} className="chat-scroll flex-1 space-y-3 overflow-y-auto px-3 py-3">
              {messages.map((msg) => (
                <MessageBubble key={msg.id} msg={msg} />
              ))}
            </div>

            {/* Quick buttons */}
            <QuickButtons
              filters={filters}
              onBudget={handleBudget}
              onCategory={handleCategory}
              onPrompt={handleQuickPrompt}
              onReset={handleReset}
            />

            {/* Input */}
            <form
              onSubmit={(e) => { e.preventDefault(); handleSend(); }}
              className="flex items-center gap-2 border-t border-white/10 px-3 py-3"
            >
              <input
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask anything about products..."
                maxLength={200}
                disabled={loading}
                className="flex-1 rounded-xl border border-white/12 bg-white/6 px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-violet-500/50 focus:outline-none disabled:opacity-50"
              />
              <motion.button
                type="submit"
                disabled={!input.trim() || loading}
                whileTap={{ scale: 0.92 }}
                className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl disabled:opacity-40 transition"
                style={{ background: 'linear-gradient(135deg, #7c3aed, #2563eb)' }}
              >
                {loading ? (
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                ) : (
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="white" className="h-4 w-4">
                    <path d="M3.105 2.289a.75.75 0 00-.826.95l1.414 4.925A1.5 1.5 0 005.135 9.25h6.115a.75.75 0 010 1.5H5.135a1.5 1.5 0 00-1.442 1.086l-1.414 4.926a.75.75 0 00.826.95 28.896 28.896 0 0015.293-7.154.75.75 0 000-1.115A28.897 28.897 0 003.105 2.289z" />
                  </svg>
                )}
              </motion.button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

export default ChatWidget;
