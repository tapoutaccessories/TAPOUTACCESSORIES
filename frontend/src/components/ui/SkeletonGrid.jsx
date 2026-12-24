import React from 'react';

export function ProductSkeletonGrid({
  count = 6,
  columns = 'grid-cols-2 md:grid-cols-3 xl:grid-cols-4',
}) {
  return (
    <div className={`grid gap-4 sm:gap-6 ${columns}`} aria-busy="true">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="border border-steel/15 bg-charcoal animate-pulse"
        >
          <div className="aspect-square w-full bg-charcoal-light" />
          <div className="p-4 space-y-3">
            <div className="h-3 w-1/2 bg-charcoal-light" />
            <div className="h-4 w-3/4 bg-charcoal-light" />
            <div className="h-4 w-1/3 bg-charcoal-light" />
            <div className="h-11 w-full bg-charcoal-light" />
          </div>
        </div>
      ))}
    </div>
  );
}
