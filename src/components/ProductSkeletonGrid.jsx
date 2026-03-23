function ProductSkeletonGrid({ count = 3 }) {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }).map((_, idx) => (
        <article key={idx} className="skeleton p-4">
          <div className="h-48 rounded-xl bg-white/10"></div>
          <div className="mt-4 h-5 w-2/3 rounded bg-white/10"></div>
          <div className="mt-2 h-4 w-1/3 rounded bg-white/10"></div>
          <div className="mt-4 h-9 w-24 rounded-xl bg-white/10"></div>
        </article>
      ))}
    </div>
  );
}

export default ProductSkeletonGrid;