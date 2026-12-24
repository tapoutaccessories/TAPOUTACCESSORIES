import React from 'react';
import { RotateCcw } from 'lucide-react';
import { formatCurrency } from '../../utils/formatCurrency';

const CATEGORY_OPTIONS = [
  { label: 'All Hardware', value: 'all' },
  { label: 'Rings', value: 'rings' },
  { label: 'Bracelets', value: 'bracelets' },
  { label: 'Keychains', value: 'keychains' },
  { label: 'Chains', value: 'chains' },
  { label: 'Pendants & Lockets', value: 'lockets' },
  { label: 'Tattoos', value: 'tattoos', comingSoon: true },
];

const MATERIAL_OPTIONS = [
  { label: '316L Stainless Steel', keyword: '316L' },
  { label: 'Stainless Steel', keyword: 'Stainless Steel' },
  { label: '18K Gold Plated', keyword: '18K Gold' },
  { label: 'Black PVD Coating', keyword: 'PVD' },
  { label: 'Black Onyx Inlay', keyword: 'Black Onyx' },
];

export default function FilterSidebar({
  filters,
  onChange,
  onReset,
  maxCatalogPrice = 3000,
}) {
  const toggleListValue = (field, val) => {
    const current = filters[field] || [];
    const next = current.includes(val)
      ? current.filter((v) => v !== val)
      : [...current, val];
    onChange({ ...filters, [field]: next });
  };

  return (
    <div className="space-y-7">
      <div className="flex items-center justify-between border-b border-steel/20 pb-3">
        <h2 className="font-heading text-lg uppercase tracking-wider text-bone">
          Filters
        </h2>
        <button
          type="button"
          onClick={onReset}
          className="inline-flex min-h-[44px] items-center gap-1.5 px-2 text-[11px] uppercase tracking-widest text-steel hover:text-bone transition-colors"
        >
          <RotateCcw size={12} /> Reset
        </button>
      </div>

      <div className="space-y-3">
        <h3 className="text-xs font-semibold uppercase tracking-widest text-bone">
          Category
        </h3>
        <div className="space-y-2">
          {CATEGORY_OPTIONS.map((option) => {
            const active = filters.category === option.value;
            return (
              <button
                key={option.value}
                type="button"
                onClick={() => onChange({ ...filters, category: option.value })}
                className={`flex min-h-[44px] w-full items-center justify-between border px-3 py-2 text-left text-xs uppercase tracking-wider transition-all ${
                  active
                    ? 'border-bone bg-charcoal-light text-bone font-semibold'
                    : 'border-steel/15 bg-ink text-steel hover:border-steel/45 hover:text-bone'
                }`}
              >
                <span>{option.label}</span>
                {option.comingSoon ? (
                  <span className="border border-red-400/50 bg-[#9B0000] px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-widest text-bone">
                    Soon
                  </span>
                ) : (
                  active && <span className="h-1.5 w-1.5 bg-bone" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-3 border-t border-steel/15 pt-6">
        <div className="flex items-center justify-between">
          <label
            htmlFor="price-range-slider"
            className="text-xs font-semibold uppercase tracking-widest text-bone"
          >
            Max Price
          </label>
          <span className="text-xs font-semibold text-bone">
            {formatCurrency(filters.maxPrice)}
          </span>
        </div>
        <input
          id="price-range-slider"
          type="range"
          min={100}
          max={maxCatalogPrice}
          step={50}
          value={filters.maxPrice}
          onChange={(e) => onChange({ ...filters, maxPrice: Number(e.target.value) })}
          className="h-1.5 w-full cursor-pointer appearance-none bg-charcoal-light accent-bone"
        />
        <div className="flex justify-between text-[11px] text-steel/65">
          <span>₹100</span>
          <span>{formatCurrency(maxCatalogPrice)}</span>
        </div>
      </div>

      <div className="space-y-3 border-t border-steel/15 pt-6">
        <h3 className="text-xs font-semibold uppercase tracking-widest text-bone">
          Material
        </h3>
        <div className="space-y-2.5">
          {MATERIAL_OPTIONS.map((mat) => {
            const checked = filters.materials.includes(mat.keyword);
            return (
              <label
                key={mat.keyword}
                className="flex min-h-[36px] cursor-pointer items-center gap-3 text-xs text-steel hover:text-bone"
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggleListValue('materials', mat.keyword)}
                  className="h-4 w-4 rounded-none border-steel/40 bg-ink accent-bone"
                />
                <span>{mat.label}</span>
              </label>
            );
          })}
        </div>
      </div>

      <div className="border-t border-steel/15 pt-6">
        <label className="flex min-h-[44px] cursor-pointer items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-widest text-bone">
            In Stock Only
          </span>
          <input
            type="checkbox"
            checked={filters.inStockOnly}
            onChange={(e) => onChange({ ...filters, inStockOnly: e.target.checked })}
            className="h-4 w-4 rounded-none border-steel/40 bg-ink accent-bone"
          />
        </label>
      </div>
    </div>
  );
}
