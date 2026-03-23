import { useRef, useState } from 'react';
import { motion } from 'framer-motion';

function UploadRoom({ onImageSelected }) {
  const inputRef = useRef(null);
  const [dragging, setDragging] = useState(false);

  function handleFile(file) {
    if (!file || !file.type.startsWith('image/')) return;
    const url = URL.createObjectURL(file);
    onImageSelected({ file, url });
  }

  function onDrop(e) {
    e.preventDefault();
    setDragging(false);
    handleFile(e.dataTransfer.files[0]);
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center justify-center gap-6 py-16"
    >
      <div className="text-center">
        <p className="text-sm font-semibold uppercase tracking-[0.15em] text-indigo-300">Phase 5</p>
        <h1 className="display-font mt-1 text-4xl font-semibold text-white">Room AI Designer</h1>
        <p className="mt-3 max-w-lg text-slate-400">
          Upload a photo of your room. Our AI will detect the space, suggest furniture, and let you preview placements.
        </p>
      </div>

      {/* Drop zone */}
      <div
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        onClick={() => inputRef.current?.click()}
        className={`relative flex h-64 w-full max-w-xl cursor-pointer flex-col items-center justify-center gap-4 rounded-2xl border-2 border-dashed transition-all duration-200
          ${dragging
            ? 'border-violet-400 bg-violet-500/10'
            : 'border-white/20 bg-white/5 hover:border-violet-500/50 hover:bg-white/8'
          }`}
      >
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-violet-500/20 text-3xl">🏠</div>
        <div className="text-center">
          <p className="font-semibold text-white">Drop your room photo here</p>
          <p className="mt-1 text-sm text-slate-400">or click to browse — JPG, PNG, WEBP</p>
        </div>
        {dragging && (
          <div className="absolute inset-0 flex items-center justify-center rounded-2xl bg-violet-500/20">
            <p className="text-lg font-bold text-violet-300">Release to upload</p>
          </div>
        )}
      </div>

      <input ref={inputRef} type="file" accept="image/*" className="hidden" onChange={(e) => handleFile(e.target.files[0])} />

      {/* Sample room types */}
      <div className="flex flex-wrap justify-center gap-3">
        {['Living Room', 'Bedroom', 'Dining Room', 'Home Office'].map((label) => (
          <span key={label} className="rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-xs font-semibold text-slate-300">
            {label}
          </span>
        ))}
      </div>
    </motion.div>
  );
}

export default UploadRoom;
