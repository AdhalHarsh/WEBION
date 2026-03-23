import Spinner from './Spinner';

function LoadingOverlay({ message = 'Loading...' }) {
  return (
    <div className="flex items-center justify-center gap-3 rounded-xl border border-white/15 bg-white/5 px-4 py-4 text-slate-200">
      <Spinner size="md" />
      <span className="text-sm">{message}</span>
    </div>
  );
}

export default LoadingOverlay;