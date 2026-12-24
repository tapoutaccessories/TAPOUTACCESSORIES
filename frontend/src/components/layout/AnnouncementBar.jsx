import React from 'react';
import { STORE_CONFIG } from '../../config/store';
import { formatCurrency } from '../../utils/formatCurrency';

export default function AnnouncementBar() {
  return (
    <div
      role="region"
      aria-label="Store announcement"
      className="border-b border-steel/20 bg-charcoal px-3 py-2 text-center text-[11px] sm:text-xs font-medium uppercase tracking-[0.12em] sm:tracking-[0.2em] text-bone/90 leading-relaxed"
    >
      Free shipping on orders{' '}
      <span className="text-white font-semibold">
        {formatCurrency(STORE_CONFIG.freeShippingThreshold)}+
      </span>{' '}
      <span className="mx-1.5 sm:mx-2 text-steel/50">|</span> Easy 7-day returns
    </div>
  );
}
