import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import PageTransition from '../components/PageTransition';
import UploadRoom from '../components/room/UploadRoom';
import RoomAnalysis from '../components/room/RoomAnalysis';
import FurnitureSuggestions from '../components/room/FurnitureSuggestions';
import ARPlacement from '../components/room/ARPlacement';

const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY || '';

// Fallback suggestions when Gemini key is not set
const FALLBACK = {
  style: 'Modern Minimal',
  size: 'Medium (~200 sq ft)',
  lighting: 'Natural + Warm',
  budget: 'Medium',
  suggestions: {
    low: [
      { name: 'Sofa', size: '3-seater, 180cm', price: '₹12,000', reason: 'Compact sofa fits the available wall space perfectly.', placement: 'Place against the main wall, centered.' },
      { name: 'Coffee Table', size: '90×50cm', price: '₹4,500', reason: 'Low table keeps the room open and airy.', placement: 'Center of the seating area.' },
      { name: 'Floor Lamp', size: 'H: 160cm', price: '₹2,800', reason: 'Adds warm ambient light to the corner.', placement: 'Right corner near the sofa.' },
    ],
    medium: [
      { name: 'Sectional Sofa', size: 'L-shape, 240cm', price: '₹35,000', reason: 'L-shape maximizes seating and defines the living zone.', placement: 'Corner placement, facing the TV wall.' },
      { name: 'TV Unit', size: '150×45cm', price: '₹18,000', reason: 'Floating unit keeps floor space clear.', placement: 'Opposite the sofa on the main wall.' },
      { name: 'Bookshelf', size: '80×180cm', price: '₹9,500', reason: 'Vertical storage adds character without taking floor space.', placement: 'Side wall near the entrance.' },
      { name: 'Center Rug', size: '160×230cm', price: '₹7,000', reason: 'Anchors the seating area and adds warmth.', placement: 'Under the coffee table.' },
    ],
    premium: [
      { name: 'Designer Sofa', size: '3+2 set, 280cm', price: '₹85,000', reason: 'Premium fabric with ergonomic design for long-term comfort.', placement: 'Centered on the feature wall.' },
      { name: 'Smart TV Unit', size: '200×50cm', price: '₹45,000', reason: 'Built-in cable management and ambient lighting.', placement: 'Main wall, eye-level mount.' },
      { name: 'Accent Chair', size: '75×80cm', price: '₹22,000', reason: 'Creates a reading nook and adds visual interest.', placement: 'Near the window with a side table.' },
      { name: 'Statement Lamp', size: 'Arc, H: 190cm', price: '₹15,000', reason: 'Arc lamp over the sofa creates a cozy reading zone.', placement: 'Behind the sofa, arching over.' },
      { name: 'Wardrobe', size: '180×60×210cm', price: '₹55,000', reason: 'Full-height wardrobe maximizes vertical storage.', placement: 'Along the side wall.' },
    ],
  },
};

async function analyzeRoomWithGemini(imageFile, budget) {
  if (!GEMINI_API_KEY) return null;

  // Convert image to base64
  const base64 = await new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result.split(',')[1]);
    reader.readAsDataURL(imageFile);
  });

  const prompt = `You are an expert interior designer AI. Analyze this room image and respond ONLY with valid JSON (no markdown, no explanation).

Return this exact structure:
{
  "style": "detected room style (e.g. Modern, Minimal, Traditional, Bohemian)",
  "size": "estimated room size (e.g. Small ~120 sq ft, Medium ~200 sq ft)",
  "lighting": "lighting description (e.g. Natural + Warm, Dim, Bright)",
  "budget": "${budget}",
  "suggestions": [
    {
      "name": "furniture name",
      "size": "dimensions",
      "price": "price in INR for ${budget} budget",
      "reason": "why this furniture suits this room (1 sentence)",
      "placement": "where exactly to place it (1 sentence)"
    }
  ]
}

Provide 3-5 furniture suggestions appropriate for a ${budget} budget. Focus on the detected room type and available empty spaces.`;

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${GEMINI_API_KEY}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{
          parts: [
            { text: prompt },
            { inline_data: { mime_type: imageFile.type, data: base64 } },
          ],
        }],
        generationConfig: { temperature: 0.4, maxOutputTokens: 1024 },
      }),
    }
  );

  if (!response.ok) throw new Error('Gemini API error');
  const data = await response.json();
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text || '';

  // Strip markdown code fences if present
  const clean = text.replace(/```json|```/g, '').trim();
  return JSON.parse(clean);
}

const STEPS = ['upload', 'analysis', 'suggestions', 'ar'];

function StepIndicator({ current }) {
  const labels = ['Upload', 'Analysis', 'Suggestions', 'AR Preview'];
  return (
    <div className="flex items-center justify-center gap-2 py-4">
      {labels.map((label, i) => {
        const step = STEPS[i];
        const idx = STEPS.indexOf(current);
        const done = i < idx;
        const active = i === idx;
        return (
          <div key={step} className="flex items-center gap-2">
            <div className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold transition-all
              ${active ? 'bg-violet-600 text-white shadow-lg shadow-violet-500/40'
                : done ? 'bg-violet-900 text-violet-300'
                : 'bg-white/8 text-slate-500'}`}
            >
              {done ? '✓' : i + 1}
            </div>
            <span className={`hidden text-xs font-semibold sm:block ${active ? 'text-violet-300' : done ? 'text-slate-400' : 'text-slate-600'}`}>
              {label}
            </span>
            {i < labels.length - 1 && <div className={`h-px w-8 ${done ? 'bg-violet-700' : 'bg-white/10'}`} />}
          </div>
        );
      })}
    </div>
  );
}

function RoomAIPage() {
  const [step, setStep] = useState('upload');
  const [image, setImage] = useState(null); // { file, url }
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [budget, setBudget] = useState('medium');
  const [placedItems, setPlacedItems] = useState([]);
  const [showAR, setShowAR] = useState(false);

  async function handleImageSelected(img) {
    setImage(img);
    setStep('analysis');
    setLoading(true);
    setError('');

    try {
      const result = await analyzeRoomWithGemini(img.file, budget);
      if (result) {
        setAnalysis({
          style: result.style,
          size: result.size,
          lighting: result.lighting,
          budget: result.budget,
          suggestions: result.suggestions,
        });
      } else {
        // No API key — use fallback
        setAnalysis({
          style: FALLBACK.style,
          size: FALLBACK.size,
          lighting: FALLBACK.lighting,
          budget: FALLBACK.budget,
          suggestions: null, // will use FALLBACK.suggestions[budget]
        });
      }
    } catch (err) {
      console.error('Gemini error:', err);
      setError('AI analysis failed. Showing smart suggestions based on room type.');
      setAnalysis({
        style: FALLBACK.style,
        size: FALLBACK.size,
        lighting: FALLBACK.lighting,
        budget: FALLBACK.budget,
        suggestions: null,
      });
    } finally {
      setLoading(false);
    }
  }

  function getSuggestions() {
    if (analysis?.suggestions && Array.isArray(analysis.suggestions)) {
      return analysis.suggestions;
    }
    return FALLBACK.suggestions[budget] || FALLBACK.suggestions.medium;
  }

  function handlePlaceInRoom(item) {
    setPlacedItems((prev) => {
      const exists = prev.find((p) => p.name === item.name);
      if (exists) return prev;
      return [...prev, item];
    });
    setShowAR(true);
  }

  function handleBudgetChange(newBudget) {
    setBudget(newBudget);
    // Re-analyze with new budget if we have an image
    if (image) {
      setLoading(true);
      analyzeRoomWithGemini(image.file, newBudget)
        .then((result) => {
          if (result) {
            setAnalysis((prev) => ({ ...prev, suggestions: result.suggestions }));
          }
        })
        .catch(() => {})
        .finally(() => setLoading(false));
    }
  }

  return (
    <PageTransition>
      <main className="mx-auto max-w-5xl px-5 pb-16 lg:px-8">
        <StepIndicator current={step} />

        {/* Error banner */}
        {error && (
          <div className="mb-4 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-300">
            ⚠ {error}
          </div>
        )}

        {/* No API key notice */}
        {!GEMINI_API_KEY && step !== 'upload' && (
          <div className="mb-4 rounded-xl border border-blue-500/30 bg-blue-500/10 px-4 py-3 text-sm text-blue-300">
            💡 Add <code className="rounded bg-white/10 px-1">VITE_GEMINI_API_KEY</code> to your <code className="rounded bg-white/10 px-1">.env</code> for real AI analysis. Showing smart demo suggestions.
          </div>
        )}

        <AnimatePresence mode="wait">
          {step === 'upload' && (
            <motion.div key="upload" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <UploadRoom onImageSelected={handleImageSelected} />
            </motion.div>
          )}

          {(step === 'analysis' || step === 'suggestions') && image && (
            <motion.div key="analysis" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex flex-col gap-8">
              <RoomAnalysis imageUrl={image.url} analysis={analysis} loading={loading} />

              {!loading && analysis && (
                <>
                  {/* Step nav */}
                  <div className="flex gap-3">
                    <button
                      onClick={() => { setImage(null); setAnalysis(null); setStep('upload'); }}
                      className="rounded-xl border border-white/15 bg-white/5 px-5 py-2.5 text-sm font-semibold text-slate-300 hover:bg-white/10"
                    >
                      ← New Photo
                    </button>
                    <button
                      onClick={() => setStep('suggestions')}
                      className="gradient-btn rounded-xl px-6 py-2.5 text-sm font-semibold"
                    >
                      View Suggestions →
                    </button>
                  </div>

                  {step === 'suggestions' && (
                    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
                      <div className="mb-4 flex items-center justify-between">
                        <h2 className="display-font text-2xl font-semibold text-white">Furniture Suggestions</h2>
                        {placedItems.length > 0 && (
                          <button
                            onClick={() => setShowAR(true)}
                            className="gradient-btn rounded-xl px-5 py-2 text-sm font-semibold"
                          >
                            🪄 Open AR Preview ({placedItems.length})
                          </button>
                        )}
                      </div>
                      <FurnitureSuggestions
                        suggestions={getSuggestions()}
                        budget={budget}
                        onBudgetChange={handleBudgetChange}
                        onPlaceInRoom={handlePlaceInRoom}
                      />
                    </motion.div>
                  )}
                </>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* AR Placement overlay */}
        {showAR && image && placedItems.length > 0 && (
          <ARPlacement
            imageUrl={image.url}
            placedItems={placedItems}
            onClose={() => setShowAR(false)}
          />
        )}
      </main>
    </PageTransition>
  );
}

export default RoomAIPage;
