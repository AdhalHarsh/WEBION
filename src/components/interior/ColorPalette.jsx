import { motion } from 'framer-motion';

const STYLE_PALETTES = {
  modern: {
    label: 'Modern',
    icon: '🏙️',
    wall: [
      { hex: '#F5F0E8', name: 'Warm White', reason: 'Opens up space, reflects natural light' },
      { hex: '#D4C5B0', name: 'Greige', reason: 'Warm neutral, pairs with any furniture' },
      { hex: '#8B9EB7', name: 'Steel Blue', reason: 'Calm, sophisticated accent wall' },
      { hex: '#4A4A4A', name: 'Charcoal', reason: 'Bold feature wall, adds depth' },
      { hex: '#C8D5C0', name: 'Sage Green', reason: 'Biophilic, trending in modern interiors' },
    ],
    furniture: [
      { hex: '#2C2C2C', name: 'Matte Black', reason: 'Sleek frames and legs' },
      { hex: '#8B7355', name: 'Walnut', reason: 'Warm wood tones' },
      { hex: '#E8E0D5', name: 'Off White', reason: 'Clean upholstery' },
    ],
    accent: [
      { hex: '#D4AF37', name: 'Gold', reason: 'Metallic accents, handles' },
      { hex: '#1A3A4A', name: 'Navy', reason: 'Throw pillows, rugs' },
      { hex: '#8B4513', name: 'Terracotta', reason: 'Pots, decorative pieces' },
    ],
  },
  luxury: {
    label: 'Luxury',
    icon: '👑',
    wall: [
      { hex: '#1C1C2E', name: 'Deep Navy', reason: 'Dramatic, high-end feel' },
      { hex: '#2D1B33', name: 'Plum', reason: 'Rich, opulent atmosphere' },
      { hex: '#0D2137', name: 'Midnight Blue', reason: 'Classic luxury backdrop' },
      { hex: '#1A1A1A', name: 'Onyx', reason: 'Ultra-premium dark aesthetic' },
      { hex: '#3D2B1F', name: 'Dark Espresso', reason: 'Warm luxury, pairs with gold' },
    ],
    furniture: [
      { hex: '#D4AF37', name: 'Gold', reason: 'Gilded frames and accents' },
      { hex: '#F5F5DC', name: 'Cream Velvet', reason: 'Plush upholstery' },
      { hex: '#8B0000', name: 'Deep Red', reason: 'Statement pieces' },
    ],
    accent: [
      { hex: '#FFD700', name: 'Pure Gold', reason: 'Chandeliers, mirrors' },
      { hex: '#C0C0C0', name: 'Silver', reason: 'Hardware and fixtures' },
      { hex: '#800020', name: 'Burgundy', reason: 'Curtains and rugs' },
    ],
  },
  minimal: {
    label: 'Minimal',
    icon: '◻️',
    wall: [
      { hex: '#FFFFFF', name: 'Pure White', reason: 'Maximum light, clean canvas' },
      { hex: '#F8F8F6', name: 'Snow', reason: 'Soft white, easy on eyes' },
      { hex: '#EBEBEB', name: 'Light Grey', reason: 'Subtle depth without clutter' },
      { hex: '#E8E4DF', name: 'Linen', reason: 'Warm minimal, Japandi style' },
      { hex: '#D6D0C8', name: 'Pebble', reason: 'Grounded neutral tone' },
    ],
    furniture: [
      { hex: '#F5F5F5', name: 'White', reason: 'Clean, seamless look' },
      { hex: '#C8B89A', name: 'Light Oak', reason: 'Natural wood warmth' },
      { hex: '#9E9E9E', name: 'Grey', reason: 'Understated elegance' },
    ],
    accent: [
      { hex: '#2D2D2D', name: 'Near Black', reason: 'Minimal contrast accents' },
      { hex: '#8FBC8F', name: 'Soft Green', reason: 'Plants and natural elements' },
      { hex: '#D2B48C', name: 'Tan', reason: 'Woven textures, baskets' },
    ],
  },
  bohemian: {
    label: 'Bohemian',
    icon: '🌿',
    wall: [
      { hex: '#E8C99A', name: 'Warm Sand', reason: 'Earthy, free-spirited base' },
      { hex: '#C17F5A', name: 'Terracotta', reason: 'Iconic boho warm tone' },
      { hex: '#7B9E6B', name: 'Olive Green', reason: 'Nature-inspired, lush feel' },
      { hex: '#D4956A', name: 'Burnt Sienna', reason: 'Sunset warmth, artistic' },
      { hex: '#9B7FA6', name: 'Dusty Mauve', reason: 'Soft, eclectic charm' },
    ],
    furniture: [
      { hex: '#8B4513', name: 'Rattan Brown', reason: 'Wicker and rattan pieces' },
      { hex: '#DEB887', name: 'Burlywood', reason: 'Raw wood furniture' },
      { hex: '#CD853F', name: 'Peru', reason: 'Warm wood tones' },
    ],
    accent: [
      { hex: '#FF6B35', name: 'Burnt Orange', reason: 'Throw pillows, tapestries' },
      { hex: '#4A7C59', name: 'Forest Green', reason: 'Plants and macramé' },
      { hex: '#9B2335', name: 'Crimson', reason: 'Patterned rugs' },
    ],
  },
};

function SwatchGroup({ title, colors, selectedColor, onSelect }) {
  return (
    <div className="flex flex-col gap-2">
      <p className="text-xs font-bold uppercase tracking-wider text-slate-500">{title}</p>
      <div className="flex flex-wrap gap-2">
        {colors.map((color) => {
          const isSelected = selectedColor === color.hex;
          return (
            <motion.button
              key={color.hex}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => onSelect(color.hex)}
              title={`${color.name} — ${color.reason}`}
              className="group relative"
            >
              <div
                className={`h-9 w-9 rounded-xl border-2 transition-all duration-200 ${
                  isSelected
                    ? 'border-violet-400 shadow-lg shadow-violet-500/40 scale-110'
                    : 'border-white/20 hover:border-white/50'
                }`}
                style={{ background: color.hex }}
              />
              {isSelected && (
                <div className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-violet-500 text-[9px] text-white">
                  ✓
                </div>
              )}
              {/* Tooltip */}
              <div className="pointer-events-none absolute bottom-full left-1/2 mb-2 hidden -translate-x-1/2 group-hover:block z-10">
                <div className="rounded-lg border border-white/15 bg-slate-900/95 px-2.5 py-1.5 text-center shadow-xl backdrop-blur">
                  <p className="whitespace-nowrap text-xs font-semibold text-white">{color.name}</p>
                  <p className="font-mono text-[10px] text-slate-400">{color.hex}</p>
                </div>
              </div>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}

function ColorPalette({ selectedColor, onColorSelect, activeStyle, onStyleChange, aiPalette }) {
  const palette = aiPalette || STYLE_PALETTES[activeStyle] || STYLE_PALETTES.modern;

  return (
    <div className="flex flex-col gap-5">
      {/* Style switcher */}
      <div className="flex flex-wrap gap-2">
        {Object.entries(STYLE_PALETTES).map(([key, s]) => (
          <button
            key={key}
            onClick={() => onStyleChange(key)}
            className={`flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition-all duration-150
              ${activeStyle === key
                ? 'border-violet-500 bg-violet-500/20 text-violet-200'
                : 'border-white/15 bg-white/5 text-slate-400 hover:border-white/30 hover:text-white'}`}
          >
            <span>{s.icon}</span> {s.label}
          </button>
        ))}
        {aiPalette && (
          <span className="flex items-center gap-1 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3 py-1.5 text-xs font-bold text-emerald-300">
            ✨ AI Generated
          </span>
        )}
      </div>

      {/* Color groups */}
      <div className="flex flex-col gap-4 rounded-2xl border border-white/10 bg-white/5 p-4">
        <SwatchGroup title="Wall Colors" colors={palette.wall} selectedColor={selectedColor} onSelect={onColorSelect} />
        <SwatchGroup title="Furniture Colors" colors={palette.furniture} selectedColor={selectedColor} onSelect={onColorSelect} />
        <SwatchGroup title="Accent Colors" colors={palette.accent} selectedColor={selectedColor} onSelect={onColorSelect} />
      </div>

      {/* Selected color detail */}
      {selectedColor && (
        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 px-4 py-3"
        >
          <div className="h-10 w-10 flex-shrink-0 rounded-xl border border-white/20 shadow-lg" style={{ background: selectedColor }} />
          <div>
            <p className="text-sm font-semibold text-white">
              {[...palette.wall, ...palette.furniture, ...palette.accent].find(c => c.hex === selectedColor)?.name || 'Custom Color'}
            </p>
            <p className="font-mono text-xs text-slate-400">{selectedColor}</p>
            <p className="text-xs text-slate-500">
              {[...palette.wall, ...palette.furniture, ...palette.accent].find(c => c.hex === selectedColor)?.reason || ''}
            </p>
          </div>
          <button
            onClick={() => onColorSelect(null)}
            className="ml-auto rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-semibold text-slate-400 hover:text-white"
          >
            Reset
          </button>
        </motion.div>
      )}
    </div>
  );
}

export { STYLE_PALETTES };
export default ColorPalette;
