export function AnimeCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-xl border border-border bg-surface motion-safe:animate-pulse" aria-hidden="true">
      <div className="aspect-[2/3] bg-white/5" />
      <div className="space-y-2 p-3 sm:p-4">
        <div className="h-4 bg-white/5 rounded w-full" />
        <div className="h-4 bg-white/5 rounded w-3/4" />
        <div className="h-3 bg-white/5 rounded w-1/2 mt-3" />
        <div className="h-3 bg-white/5 rounded w-2/3" />
      </div>
    </div>
  );
}

export function AnimeGridSkeleton({ count = 20 }: { count?: number }) {
  return (
    <div className="catalog-grid">
      {Array.from({ length: count }, (_, i) => (
        <AnimeCardSkeleton key={i} />
      ))}
    </div>
  );
}