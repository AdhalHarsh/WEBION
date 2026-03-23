import { useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import PageTransition from '../components/PageTransition';
import ColorPainter from '../components/interior/ColorPainter';
import ColorPalette, { STYLE_PALETTES } from '../components/interior/ColorPalette';
import DesignSidebar from '../components/interior/DesignSidebar';

const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY || '';

// ─── Fallback analysis when no API key ───────────────────────────────────────
const FALLBACK_ANALYSIS = {
  roomType: 'Living Room',
  style: 'Modern Minimal',
  lighting: 'Natural + Warm',
  mood: 'Calm & Airy',
  colorReasoning:
    'The room has neutral tones with good natural light. Warm whites and sage greens will enhance the airy feel, while a charcoal accent wall can add depth without overwhelming the space.',
  furniture: [
    { name: 'Sectional Sofa', price: '₹35,000', placement: 'Against the main wall, centered' },
    { name: 'Coffee Table', price: '₹8,500', placement: 'Center of the seating area' },
    { name: 'TV Unit', price: '₹18,000', placement: 'Opposite the sofa, eye level' },
    { name: 'Floor Lamp', price: '₹4,200', placement: 'Corner near the sofa' },
    { name: 'Center Rug', price: '₹7,000', placement: 'Under the coffee table' },
  ],
  palette: null, // use style-based palette
};

// ─── Gemini API call ──────────────────────────────────────────────────────────
async function analyzeWithGemini(imageFile, style) {
  if (!GEMINI_API_KEY) return null;

  const base64 = await new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result.split(',')[1]);
    reader.readAsDataURL(imageFile);
  });

  const prompt = `You are an expert interior designer AI. Analyze this room image and respond ONLY with valid JSON (no markdown, no code fences).

Return exactly this structure:
{
  "roomType": "type of room (e.g. Living Room, Bedroom, Kitchen)",
  "style": "current room style",
  "lighting": "lighting description",
  "mood": "current mood/atmosphere (2-3 words)",
  "colorReasoning": "1-2 sentences explaining the best color approach for this specific room",
  "furniture": [
    { "name": "item name", "price": "price in INR", "placement": "where to place it (1 sentence)" }
  ],
  "palette": {
    "wall": [
      { "hex": "#XXXXXX", "name": "color name", "reason": "why this color works here" }
    ],
    "furniture": [
      { "hex": "#XXXXXX", "name": "color name", "reason": "why this color works here" }
    ],
    "accent": [
      { "hex": "#XXXXXX", "name": "color name", "reason": "why this color works here" }
    ]
  }
}

Generate colors appropriate for a ${style} style. Provide 4-5 wall colors, 3 furniture colors, 3 accent colors. Provide 3-5 furniture suggestions. All hex codes must be valid 6-digit hex.`;

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${GEMINI_API_KEY}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }, { inline_data: { mime_type: imageFile.type, data: base64 } }] }],
        generationConfig: { temperature: 0.4, maxOutputTokens: 1200 },
      }),
    }
  );

  if (!res.ok) throw new Error('Gemini API error');
  const data = await res.json();
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
  return JSON.parse(text.replace(/```json|```/g, '').trim());
}

// ─── Upload zone ──────────────────────────────────────────────────────────────
function UploadZone({ onImage }) {
  const inputRef = useRef(null);
  const [dragging, setDragging] = useState(false);

  function handle(file) {
    if (!file?.type.startsWith('image/')) return;
    onImage({ file, url: URL.createObjectURL(file) });
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center justify-center gap-8 py-20"
    >
      <div className="text-center">
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-violet-300">AI Interior Designer</p>
        <h1 className="display-font mt-2 text-5xl font-semibold text-white">Color Your Room</h1>
        <p className="mt-3 max-w-md text-slate-400">
          Upload a room photo. AI analyzes the space and generates a custom color palette. Click any color to instantly paint your walls.
        </p>
      </div>

      <div
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => { e.preventDefault(); setDragging(false); handle(e.dataTransfer.files[0]); }}
        onClick={() => inputRef.current?.click()}
        className={`relative flex h-72 w-full max-w-2xl cursor-pointer flex-col items-center justify-center gap-5 rounded-3xl border-2 border-dashed transition-all duration-200
          ${dragging ? 'border-violet-400 bg-violet-500/10' : 'border-white/20 bg-white/4 hover:border-violet-500/50 hover:bg-white/6'}`}
      >
        <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-violet-500/30 to-blue-500/20 text-4xl">
          🎨
        </div>
        <div className="text-center">
          <p className="text-lg font-semibold text-white">Drop your room photo here</p>
          <p className="mt-1 text-sm text-slate-400">or click to browse — JPG, PNG, WEBP</p>
        </div>
        {dragging && (
          <div className="absolute inset-0 flex items-center justify-center rounded-3xl bg-violet-500/20">
            <p className="text-xl font-bold text-violet-300">Release to upload ✨</p>
          </div>
        )}
      </div>

      <input ref={inputRef} type="file" accept="image/*" className="hidden" onChange={(e) => handle(e.target.files[0])} />

      {/* Feature pills */}
      <div className="flex flex-wrap justify-center gap-3">
        {['🤖 AI Color Analysis', '🎨 4 Design Styles', '🖌️ Live Wall Painting', '🛋️ Furniture Suggestions', '💾 Save Design'].map((f) => (
          <span key={f} className="rounded-full border border-white/12 bg-white/5 px-4 py-1.5 text-xs font-semibold text-slate-300">{f}</span>
        ))}
      </div>
    </motion.div>
  );
}

// ─── Main page ────────────────────────────────────────────────────────────────
function InteriorAIPage() {
  const [image, setImage] = useState(null);
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [selectedColor, setSelectedColor] = useState(null);
  const [opacity, setOpacity] = useState(0.25);
  const [activeStyle, setActiveStyle] = useState('modern');
  const [aiPalette, setAiPalette] = useState(null);
  const [saved, setSaved] = useState(false);

  async function handleImage(img) {
    setImage(img);
    setLoading(true);
    setError('');
    setSelectedColor(null);
    setAiPalette(null);

    try {
      const result = await analyzeWithGemini(img.file, activeStyle);
      if (result) {
        setAnalysis(result);
        if (result.palette) setAiPalette(result.palette);
      } else {
        setAnalysis(FALLBACK_ANALYSIS);
      }
    } catch (err) {
      console.error(err);
      setError('AI analysis failed — using smart defaults.');
      setAnalysis(FALLBACK_ANALYSIS);
    } finally {
      setLoading(false);
    }
  }

  async function handleStyleChange(style) {
    setActiveStyle(style);
    setAiPalette(null); // clear AI palette, use style palette
    // Re-analyze with new style if image exists and key is set
    if (image && GEMINI_API_KEY) {
      setLoading(true);
      try {
        const result = await analyzeWithGemini(image.file, style);
        if (result) {
          setAnalysis(result);
          if (result.palette) setAiPalette(result.palette);
        }
      } catch (_) {}
      finally { setLoading(false); }
    }
  }

  function handleSaveDesign() {
    // Grab the canvas that ColorPainter already rendered
    const canvas = document.querySelector('canvas');
    if (!canvas) return;
    const a = document.createElement('a');
    a.href = canvas.toDataURL('image/png');
    a.download = 'interior-design.png';
    a.click();
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  }

  return (
    <PageTransition>
      <main className="mx-auto max-w-7xl px-5 pb-16 lg:px-8">
        {/* Header */}
        <div className="flex items-center justify-between py-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-violet-300">Phase 5B</p>
            <h1 className="display-font text-3xl font-semibold text-white">AI Interior Designer</h1>
          </div>
          {image && (
            <button
              onClick={() => { setImage(null); setAnalysis(null); setSelectedColor(null); setAiPalette(null); }}
              className="rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-sm font-semibold text-slate-300 hover:bg-white/10 transition"
            >
              ← New Photo
            </button>
          )}
        </div>

        {/* Banners */}
        {error && (
          <div className="mb-4 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-300">⚠ {error}</div>
        )}
        {!GEMINI_API_KEY && image && (
          <div className="mb-4 rounded-xl border border-blue-500/30 bg-blue-500/10 px-4 py-3 text-sm text-blue-300">
            💡 Add <code className="rounded bg-white/10 px-1">VITE_GEMINI_API_KEY</code> to <code className="rounded bg-white/10 px-1">.env</code> for real AI color analysis.
          </div>
        )}
        {saved && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="mb-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300"
          >
            ✅ Design saved successfully!
          </motion.div>
        )}

        <AnimatePresence mode="wait">
          {!image ? (
            <motion.div key="upload" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <UploadZone onImage={handleImage} />
            </motion.div>
          ) : (
            <motion.div
              key="designer"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="grid gap-6 lg:grid-cols-[1fr_340px]"
            >
              {/* Left — image + palette */}
              <div className="flex flex-col gap-6">
                {/* Loading overlay on image */}
                {loading ? (
                  <div className="flex h-64 items-center justify-center rounded-2xl border border-white/15 bg-white/5">
                    <div className="flex flex-col items-center gap-3">
                      <div className="h-10 w-10 animate-spin rounded-full border-4 border-violet-500 border-t-transparent" />
                      <p className="text-sm font-semibold text-violet-300">AI analyzing your room...</p>
                    </div>
                  </div>
                ) : (
                  <ColorPainter
                    imageUrl={image.url}
                    selectedColor={selectedColor}
                    opacity={opacity}
                    onOpacityChange={setOpacity}
                  />
                )}

                {/* Color palette */}
                {!loading && (
                  <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
                    <div className="mb-3 flex items-center gap-2">
                      <h2 className="display-font text-xl font-semibold text-white">Color Palette</h2>
                      {aiPalette && (
                        <span className="rounded-full border border-emerald-500/40 bg-emerald-500/10 px-2.5 py-0.5 text-xs font-bold text-emerald-300">
                          ✨ AI Generated for your room
                        </span>
                      )}
                    </div>
                    <ColorPalette
                      selectedColor={selectedColor}
                      onColorSelect={setSelectedColor}
                      activeStyle={activeStyle}
                      onStyleChange={handleStyleChange}
                      aiPalette={aiPalette}
                    />
                  </motion.div>
                )}
              </div>

              {/* Right — sidebar */}
              <div className="flex flex-col gap-4">
                <h2 className="display-font text-xl font-semibold text-white">Room Analysis</h2>
                <DesignSidebar
                  analysis={analysis}
                  loading={loading}
                  onSaveDesign={handleSaveDesign}
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </PageTransition>
  );
}

export default InteriorAIPage;
