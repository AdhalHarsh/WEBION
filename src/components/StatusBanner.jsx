function StatusBanner({ type = 'info', message, className = '', action }) {
  if (!message) return null;

  const variants = {
    info: 'border-indigo-300/40 bg-indigo-400/10 text-indigo-100',
    success: 'border-emerald-300/40 bg-emerald-400/10 text-emerald-100',
    error: 'border-rose-300/40 bg-rose-400/10 text-rose-100',
    warning: 'border-amber-300/40 bg-amber-400/10 text-amber-100'
  };

  return (
    <div className={`rounded-xl border px-4 py-3 text-sm transition-all duration-300 ${variants[type]} ${className}`}>
      <div className="flex items-center justify-between gap-3">
        <p>{message}</p>
        {action ? action : null}
      </div>
    </div>
  );
}

export default StatusBanner;