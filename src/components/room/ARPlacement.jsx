import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';

// Emoji representations for furniture (lightweight, no 3D assets needed)
const FURNITURE_EMOJI = {
  sofa: '🛋️', table: '🪑', 'tv unit': '📺', bed: '🛏️',
  chair: '💺', lamp: '💡', shelf: '📚', desk: '🖥️',
  wardrobe: '🚪', rug: '🟫', default: '🪑',
};

function getEmoji(name = '') {
  const key = Object.keys(FURNITURE_EMOJI).find((k) => name.toLowerCase().includes(k));
  return FURNITURE_EMOJI[key] || FURNITURE_EMOJI.default;
}

function ARPlacement({ imageUrl, placedItems, onClose }) {
  const canvasRef = useRef(null);
  const bitmapRef = useRef(null); // stores the loaded ImageBitmap
  const [ready, setReady] = useState(false);
  const [items, setItems] = useState(() =>
    placedItems.map((item, i) => ({
      ...item,
      x: 100 + i * 130,
      y: 180 + (i % 2) * 80,
      scale: 1,
      rotation: 0,
      id: i,
    }))
  );
  const [selected, setSelected] = useState(null);
  const [dragging, setDragging] = useState(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [captured, setCaptured] = useState(null);

  // Load image as ImageBitmap (works with blob URLs, no CORS issues)
  useEffect(() => {
    fetch(imageUrl)
      .then((r) => r.blob())
      .then((blob) => createImageBitmap(blob))
      .then((bitmap) => {
        bitmapRef.current = bitmap;
        setReady(true);
      })
      .catch((err) => console.error('Failed to load room image:', err));
  }, [imageUrl]);

  // Redraw canvas whenever items, selection, or image readiness changes
  useEffect(() => {
    const canvas = canvasRef.current;
    const bitmap = bitmapRef.current;
    if (!canvas || !bitmap || !ready) return;

    const ctx = canvas.getContext('2d');
    canvas.width = bitmap.width;
    canvas.height = bitmap.height;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(bitmap, 0, 0);

    // Draw each placed item
    items.forEach((item) => {
      const emoji = getEmoji(item.name);
      const size = 48 * item.scale;
      ctx.save();
      ctx.translate(item.x, item.y);
      ctx.rotate((item.rotation * Math.PI) / 180);
      ctx.font = `${size}px serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.shadowColor = 'rgba(124,58,237,0.8)';
      ctx.shadowBlur = selected === item.id ? 18 : 0;
      ctx.fillText(emoji, 0, 0);

      // Label
      ctx.shadowBlur = 0;
      ctx.font = 'bold 11px Inter, sans-serif';
      ctx.fillStyle = '#fff';
      ctx.strokeStyle = 'rgba(0,0,0,0.7)';
      ctx.lineWidth = 3;
      ctx.strokeText(item.name, 0, size / 2 + 14);
      ctx.fillText(item.name, 0, size / 2 + 14);
      ctx.restore();
    });
  }, [items, selected, ready]);

  function getCanvasPos(e) {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return {
      x: (clientX - rect.left) * scaleX,
      y: (clientY - rect.top) * scaleY,
    };
  }

  function hitTest(pos) {
    return items.findLast((item) => {
      const size = 48 * item.scale;
      return Math.abs(pos.x - item.x) < size && Math.abs(pos.y - item.y) < size;
    });
  }

  function onMouseDown(e) {
    const pos = getCanvasPos(e);
    const hit = hitTest(pos);
    if (hit) {
      setSelected(hit.id);
      setDragging(hit.id);
      setDragOffset({ x: pos.x - hit.x, y: pos.y - hit.y });
    } else {
      setSelected(null);
    }
  }

  function onMouseMove(e) {
    if (dragging === null) return;
    const pos = getCanvasPos(e);
    setItems((prev) =>
      prev.map((item) =>
        item.id === dragging
          ? { ...item, x: pos.x - dragOffset.x, y: pos.y - dragOffset.y }
          : item
      )
    );
  }

  function onMouseUp() { setDragging(null); }

  function rotate(id, deg) {
    setItems((prev) => prev.map((item) => item.id === id ? { ...item, rotation: item.rotation + deg } : item));
  }

  function resize(id, delta) {
    setItems((prev) => prev.map((item) =>
      item.id === id ? { ...item, scale: Math.max(0.4, Math.min(3, item.scale + delta)) } : item
    ));
  }

  function capture() {
    const canvas = canvasRef.current;
    setCaptured(canvas.toDataURL('image/png'));
  }

  function download() {
    const a = document.createElement('a');
    a.href = captured || canvasRef.current.toDataURL('image/png');
    a.download = 'room-design.png';
    a.click();
  }

  const selectedItem = items.find((i) => i.id === selected);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="fixed inset-0 z-50 flex flex-col bg-black"
    >
      {/* Top bar */}
      <div className="flex items-center justify-between bg-black/70 px-5 py-3 backdrop-blur">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-violet-300">AR Placement</p>
          <p className="text-sm text-slate-300">Drag furniture to position it in your room</p>
        </div>
        <button onClick={onClose} className="ar-close-btn">✕ Exit</button>
      </div>

      {/* Canvas */}
      <div className="relative flex-1 overflow-hidden">
        {!ready && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-black">
            <div className="h-10 w-10 animate-spin rounded-full border-4 border-violet-500 border-t-transparent" />
            <p className="text-sm text-violet-300">Loading room image...</p>
          </div>
        )}
        <canvas
          ref={canvasRef}
          className="h-full w-full cursor-grab object-contain active:cursor-grabbing"
          onMouseDown={onMouseDown}
          onMouseMove={onMouseMove}
          onMouseUp={onMouseUp}
          onMouseLeave={onMouseUp}
          onTouchStart={onMouseDown}
          onTouchMove={onMouseMove}
          onTouchEnd={onMouseUp}
        />

        {/* Captured preview */}
        {captured && (
          <div className="absolute bottom-4 right-4 rounded-xl border border-white/20 shadow-2xl">
            <img src={captured} alt="Captured" className="h-24 w-36 rounded-xl object-cover" />
          </div>
        )}
      </div>

      {/* Controls */}
      <div className="bg-black/80 px-5 py-4 backdrop-blur">
        {/* Selected item controls */}
        {selectedItem && (
          <div className="mb-3 flex items-center gap-3 rounded-xl border border-violet-500/30 bg-violet-500/10 px-4 py-2">
            <span className="text-sm font-semibold text-violet-300">{selectedItem.name}</span>
            <div className="ml-auto flex gap-2">
              <button onClick={() => rotate(selected, -15)} className="rounded-lg border border-white/15 bg-white/8 px-3 py-1.5 text-xs font-bold text-white hover:bg-white/15">↺ Rotate</button>
              <button onClick={() => rotate(selected, 15)} className="rounded-lg border border-white/15 bg-white/8 px-3 py-1.5 text-xs font-bold text-white hover:bg-white/15">↻ Rotate</button>
              <button onClick={() => resize(selected, 0.15)} className="rounded-lg border border-white/15 bg-white/8 px-3 py-1.5 text-xs font-bold text-white hover:bg-white/15">＋ Size</button>
              <button onClick={() => resize(selected, -0.15)} className="rounded-lg border border-white/15 bg-white/8 px-3 py-1.5 text-xs font-bold text-white hover:bg-white/15">－ Size</button>
            </div>
          </div>
        )}

        {/* Item list + capture */}
        <div className="flex items-center gap-3 overflow-x-auto">
          {items.map((item) => (
            <button
              key={item.id}
              onClick={() => setSelected(item.id)}
              className={`flex flex-shrink-0 items-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold transition
                ${selected === item.id ? 'border-violet-500 bg-violet-500/20 text-violet-200' : 'border-white/15 bg-white/5 text-slate-300'}`}
            >
              <span>{getEmoji(item.name)}</span>
              {item.name}
            </button>
          ))}
          <div className="ml-auto flex gap-2">
            <button onClick={capture} className="ar-action-btn capture whitespace-nowrap">📸 Capture</button>
            <button onClick={download} className="ar-action-btn download whitespace-nowrap">⬇ Save</button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

export default ARPlacement;
