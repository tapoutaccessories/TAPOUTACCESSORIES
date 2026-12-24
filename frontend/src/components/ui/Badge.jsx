import React from 'react';

const VARIANTS = {
  'Best Seller': 'bg-chrome text-ink border-bone/70 font-semibold',
  New: 'bg-accent text-bone border-accent/80 font-medium',
  'Coming Soon': 'bg-[#9B0000] text-bone border-red-400/60 font-semibold',
  Sale: 'bg-ink/90 text-bone border-steel/70 font-medium',
  'Sold Out': 'bg-ink/95 text-steel/80 border-steel/30 font-medium',
  default: 'bg-charcoal-light text-steel border-steel/40',
};

export default function Badge({ children, variant, className = '' }) {
  const style = VARIANTS[variant || children] || VARIANTS.default;
  return (
    <span
      className={`inline-block rounded-none border px-2.5 py-1 text-[10px] uppercase tracking-widest leading-none ${style} ${className}`}
    >
      {children}
    </span>
  );
}
