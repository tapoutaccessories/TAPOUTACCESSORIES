import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Edit3,
  Loader2,
  Plus,
  RefreshCw,
  Search,
  Trash2,
} from 'lucide-react';
import Button from '../ui/Button';
import Modal from '../ui/Modal';
import Badge from '../ui/Badge';
import ProductFormModal from './ProductFormModal';
import { apiFetch } from '../../utils/api';
import { formatCurrency, getDiscountPercent } from '../../utils/formatCurrency';
import { useToast } from '../../context/ToastContext';
import { useProducts } from '../../context/ProductsContext';

const CATEGORY_FILTERS = [
  { value: 'all', label: 'All' },
  { value: 'rings', label: 'Rings' },
  { value: 'bracelets', label: 'Bracelets' },
  { value: 'keychains', label: 'Keychains' },
  { value: 'chains', label: 'Chains' },
  { value: 'lockets', label: 'Pendants & Lockets' },
];

export default function ProductsTab({ onUnauthorized }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [togglingId, setTogglingId] = useState(null);
  const [formModal, setFormModal] = useState({ open: false, product: null });
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const { addToast } = useToast();
  const { refreshProducts } = useProducts();

  const loadProducts = useCallback(async () => {
    setLoading(true);
    try {
      const data = await apiFetch('/api/admin/products');
      setProducts(data.products || []);
    } catch (err) {
      if (err.status === 401) {
        onUnauthorized?.();
        return;
      }
      addToast(err.message || 'Failed to load products', 'error');
    } finally {
      setLoading(false);
    }
  }, [addToast, onUnauthorized]);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (category !== 'all' && p.category !== category) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.slug.toLowerCase().includes(q) ||
        p.material.toLowerCase().includes(q)
      );
    });
  }, [products, search, category]);

  const handleToggleStock = async (item) => {
    const nextValue = !item.in_stock;
    setTogglingId(item.id);
    try {
      const data = await apiFetch(`/api/admin/products/${item.id}/stock`, {
        method: 'PATCH',
        body: { in_stock: nextValue },
      });
      setProducts((prev) =>
        prev.map((p) => (p.id === item.id ? data.product : p))
      );
      refreshProducts();
      addToast(
        `${item.name} marked ${nextValue ? 'In Stock' : 'Out of Stock'}`,
        'info'
      );
    } catch (err) {
      if (err.status === 401) {
        onUnauthorized?.();
        return;
      }
      addToast(err.message || 'Failed to update stock status', 'error');
    } finally {
      setTogglingId(null);
    }
  };

  const handleSaved = (savedProduct, wasEdit) => {
    setProducts((prev) =>
      wasEdit
        ? prev.map((p) => (p.id === savedProduct.id ? savedProduct : p))
        : [savedProduct, ...prev]
    );
    refreshProducts();
    addToast(
      wasEdit
        ? `Updated "${savedProduct.name}"`
        : `Created "${savedProduct.name}"`
    );
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await apiFetch(`/api/admin/products/${deleteTarget.id}`, {
        method: 'DELETE',
      });
      setProducts((prev) => prev.filter((p) => p.id !== deleteTarget.id));
      refreshProducts();
      addToast(`Deleted "${deleteTarget.name}"`, 'info');
      setDeleteTarget(null);
    } catch (err) {
      if (err.status === 401) {
        onUnauthorized?.();
        return;
      }
      addToast(err.message || 'Failed to delete product', 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-1 flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[220px] max-w-md">
            <Search
              size={16}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-steel/60"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search products by name, slug, material..."
              className="min-h-[44px] w-full rounded-none border border-steel/35 bg-charcoal pl-10 pr-4 text-xs text-bone placeholder:text-steel/45 focus:border-bone focus:outline-none"
            />
          </div>
          <Button
            type="button"
            variant="dark"
            size="sm"
            onClick={loadProducts}
            disabled={loading}
          >
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
            Refresh
          </Button>
        </div>

        <Button
          type="button"
          variant="chrome"
          size="md"
          onClick={() => setFormModal({ open: true, product: null })}
        >
          <Plus size={15} /> Add Product
        </Button>
      </div>

      {/* Category Filter Pills */}
      <div className="flex flex-wrap gap-2">
        {CATEGORY_FILTERS.map((cat) => (
          <button
            key={cat.value}
            type="button"
            onClick={() => setCategory(cat.value)}
            className={`min-h-[40px] border px-3.5 py-2 text-[11px] uppercase tracking-widest transition-all ${
              category === cat.value
                ? 'border-bone bg-bone text-ink font-semibold'
                : 'border-steel/25 bg-charcoal text-steel hover:border-steel/60 hover:text-bone'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex items-center justify-center border border-steel/20 bg-charcoal py-16">
          <Loader2 size={22} className="animate-spin text-steel" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="border border-steel/20 bg-charcoal p-12 text-center">
          <p className="font-heading text-2xl uppercase tracking-wider text-bone">
            No Products Found
          </p>
          <p className="mt-1 text-xs text-steel/80">
            Adjust your search or category filter, or add a new piece to the catalog.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto border border-steel/20 bg-charcoal">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-steel/25 bg-ink text-[11px] uppercase tracking-widest text-steel">
                <th className="p-3.5">Product</th>
                <th className="p-3.5">Category</th>
                <th className="p-3.5">Price</th>
                <th className="p-3.5">In Stock</th>
                <th className="p-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-steel/15">
              {filtered.map((item) => {
                const discount =
                  item.discount_percentage ??
                  getDiscountPercent(item.price, item.original_price);
                return (
                  <tr
                    key={item.id}
                    className="transition-colors hover:bg-ink/60"
                  >
                    <td className="p-3.5">
                      <div className="flex items-center gap-3 min-w-[220px]">
                        <img
                          src={item.images?.[0]}
                          alt={item.name}
                          width="48"
                          height="48"
                          className="h-12 w-12 shrink-0 border border-steel/25 bg-ink object-cover"
                        />
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="font-medium text-bone">{item.name}</span>
                            {item.badge && <Badge>{item.badge}</Badge>}
                          </div>
                          <p className="mt-0.5 truncate font-mono text-[11px] text-steel/70">
                            /product/{item.slug}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="p-3.5 uppercase tracking-wider text-steel">
                      {item.category}
                    </td>
                    <td className="p-3.5 whitespace-nowrap">
                      <div className="font-semibold text-bone">
                        {formatCurrency(item.price)}
                      </div>
                      {item.original_price && (
                        <div className="text-[11px] text-steel/60">
                          <span className="line-through">
                            {formatCurrency(item.original_price)}
                          </span>
                          {discount > 0 && (
                            <span className="ml-1.5 text-bone/90">{discount}% OFF</span>
                          )}
                        </div>
                      )}
                    </td>
                    <td className="p-3.5">
                      <button
                        type="button"
                        role="switch"
                        aria-checked={item.in_stock}
                        disabled={togglingId === item.id}
                        onClick={() => handleToggleStock(item)}
                        className={`inline-flex min-h-[36px] items-center gap-2 border px-3 py-1 text-[10px] font-semibold uppercase tracking-widest transition-all ${
                          item.in_stock
                            ? 'border-bone/60 bg-ink text-bone hover:border-white'
                            : 'border-red-400/40 bg-[#9B0000]/20 text-red-300 hover:border-red-400'
                        }`}
                      >
                        {togglingId === item.id ? (
                          <Loader2 size={12} className="animate-spin" />
                        ) : (
                          <span
                            className={`h-2 w-2 rounded-full ${
                              item.in_stock ? 'bg-bone' : 'bg-red-400'
                            }`}
                          />
                        )}
                        {item.in_stock ? 'In Stock' : 'Sold Out'}
                      </button>
                    </td>
                    <td className="p-3.5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setFormModal({ open: true, product: item })}
                          aria-label={`Edit ${item.name}`}
                          className="inline-flex h-10 items-center gap-1.5 border border-steel/35 bg-ink px-3 text-[11px] uppercase tracking-wider text-bone hover:border-bone"
                        >
                          <Edit3 size={13} /> Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(item)}
                          aria-label={`Delete ${item.name}`}
                          className="inline-flex h-10 w-10 items-center justify-center border border-red-400/40 bg-ink text-red-400 hover:bg-[#9B0000] hover:text-bone"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <ProductFormModal
        isOpen={formModal.open}
        product={formModal.product}
        onClose={() => setFormModal({ open: false, product: null })}
        onSaved={handleSaved}
        onUnauthorized={onUnauthorized}
      />

      <Modal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Confirm Product Deletion"
        maxWidth="max-w-md"
      >
        {deleteTarget && (
          <div className="space-y-4">
            <p className="text-sm leading-relaxed text-steel">
              Permanently remove{' '}
              <strong className="text-bone">{deleteTarget.name}</strong> from Supabase?
              This immediately removes it from the storefront catalog.
            </p>
            <div className="flex justify-end gap-3 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setDeleteTarget(null)}
              >
                Cancel
              </Button>
              <Button
                type="button"
                variant="danger"
                disabled={deleting}
                onClick={handleDeleteConfirm}
              >
                {deleting ? (
                  <>
                    <Loader2 size={14} className="animate-spin" /> Deleting...
                  </>
                ) : (
                  'Delete Product'
                )}
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
