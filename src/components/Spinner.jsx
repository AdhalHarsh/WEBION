function Spinner({ size = 'md', className = '' }) {
  const sizeClass = {
    sm: 'h-4 w-4 border-2',
    md: 'h-5 w-5 border-2',
    lg: 'h-8 w-8 border-[3px]'
  }[size];

  return (
    <span
      className={`inline-block animate-spin rounded-full border-white/30 border-t-white ${sizeClass} ${className}`}
      aria-hidden="true"
    />
  );
}

export default Spinner;