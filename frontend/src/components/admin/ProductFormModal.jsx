import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  ImagePlus,
  Loader2,
  Plus,
  Trash2,
  Upload,
} from 'lucide-react';
import Modal from '../ui/Modal';
import Button from '../ui/Button';
import { apiFetch, slugifyText } from '../../utils/api';
import { getDiscountPercent } from '../../utils/formatCurrency';

const CATEGORY_CHOICES = [
  { value: 'rings', label: 'Rings' },
  { value: 'bracelets', label: 'Bracelets' },
  { value: 'keychains', label: 'Keychains' },
  { value: 'chains', label: 'Chains' },
  { value: 'lockets', label: 'Pendants & Lockets' },
];

const FINISH_CHOICES = [
  { value: 'silver', label: 'Silver' },
  { value: 'gold', label: 'Gold' },
  { value: 'black', label: 'Black' },
];

const BADGE_CHOICES = [
  { value: '', label: 'None' },
  { value: 'New', label: 'New' },
  { value: 'Best Seller', label: 'Best Seller' },
  { value: 'Sale', label: 'Sale' },
];

const EMPTY_FORM = {
  name: '',
  slug: '',
  category: 'rings',
  price: '',
  original_price: '',
  option_label: 'Size',
  sizesText: '7, 8, 9, 10, 11, 12',
  finish: 'silver',
  material: '316L Stainless Steel',
  badge: 'New',
  rating: '4.8',
  rating_count: '0',
  in_stock: true,
  is_new: true,
  description: '',
  featuresText: '',
  images: [],
};

export default function ProductFormModal({
  isOpen,
  onClose,
  product,
  onSaved,
  onUnauthorized,
}) {
  const isEditing = Boolean(product?.id);
  const [form, setForm] = useState(EMPTY_FORM);
  const [slugTouched, setSlugTouched] = useState(false);
  const [manualImageUrl, setManualImageUrl] = useState('');
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    setManualImageUrl('');
    if (product) {
      setForm({
        name: product.name || '',
        slug: product.slug || '',
        category: product.category || 'rings',
        price: String(product.price ?? ''),
        original_price:
          product.original_price !== null && product.original_price !== undefined
            ? String(product.original_price)
            : '',
        option_label: product.option_label || 'Size',
        sizesText: (product.sizes || []).join(', '),
        finish: product.finish || 'silver',
        material: product.material || '316L Stainless Steel',
        badge: product.badge || '',
        rating: String(product.rating ?? 4.8),
        rating_count: String(product.rating_count ?? 0),
        in_stock: Boolean(product.in_stock),
        is_new: Boolean(product.is_new),
        description: product.description || '',
        featuresText: (product.features || []).join('\n'),
        images: Array.isArray(product.images) ? [...product.images] : [],
      });
      setSlugTouched(true);
    } else {
      setForm(EMPTY_FORM);
      setSlugTouched(false);
    }
  }, [isOpen, product]);

  const liveDiscount = useMemo(
    () => getDiscountPercent(Number(form.price), Number(form.original_price)),
    [form.price, form.original_price]
  );

  const handleNameChange = (val) => {
    setForm((prev) => ({
      ...prev,
      name: val,
      slug: !slugTouched && !isEditing ? slugifyText(val) : prev.slug,
    }));
  };

  const handleFileUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    setUploading(true);
    setError('');
    try {
      const fd = new FormData();
      files.forEach((file) => fd.append('images', file));
      const data = await apiFetch('/api/admin/upload', {
        method: 'POST',
        body: fd,
      });
      const uploadedUrls = data.urls || [];
      setForm((prev) => ({
        ...prev,
        images: [...prev.images, ...uploadedUrls].slice(0, 10),
      }));
    } catch (err) {
      if (err.status === 401) {
        onUnauthorized?.();
        return;
      }
      setError(err.message || 'Image upload failed.');
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleAddManualUrl = () => {
    const trimmed = manualImageUrl.trim();
    if (!trimmed) return;
    if (
      !trimmed.startsWith('https://') &&
      !trimmed.startsWith('http://') &&
      !trimmed.startsWith('/images/')
    ) {
      setError('Image URL must start with https:// or /images/.');
      return;
    }
    setForm((prev) => ({
      ...prev,
      images: [...prev.images, trimmed].slice(0, 10),
    }));
    setManualImageUrl('');
    setError('');
  };

  const moveImage = (index, direction) => {
    const target = index + direction;
    if (target < 0 || target >= form.images.length) return;
    setForm((prev) => {
      const next = [...prev.images];
      const [moved] = next.splice(index, 1);
      next.splice(target, 0, moved);
      return { ...prev, images: next };
    });
  };

  const removeImage = (index) => {
    setForm((prev) => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const sizes = form.sizesText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const features = form.featuresText
      .split('\n')
      .map((f) => f.trim())
      .filter(Boolean);

    if (sizes.length === 0) {
      setError('Enter at least one size or option value (comma-separated).');
      return;
    }
    if (form.images.length === 0) {
      setError('Upload at least one product image.');
      return;
    }

    const payload = {
      name: form.name.trim(),
      slug: slugifyText(form.slug),
      category: form.category,
      price: Number(form.price),
      original_price: form.original_price === '' ? null : Number(form.original_price),
      option_label: form.option_label.trim() || 'Size',
      sizes,
      finish: form.finish,
      material: form.material.trim() || '316L Stainless Steel',
      badge: form.badge || null,
      rating: Number(form.rating || 4.8),
      rating_count: Number(form.rating_count || 0),
      in_stock: Boolean(form.in_stock),
      is_new: Boolean(form.is_new),
      description: form.description.trim(),
      features,
      images: form.images,
    };

    setSaving(true);
    try {
      const data = isEditing
        ? await apiFetch(`/api/admin/products/${product.id}`, {
            method: 'PUT',
            body: payload,
          })
        : await apiFetch('/api/admin/products', {
            method: 'POST',
            body: payload,
          });
      onSaved(data.product, isEditing);
      onClose();
    } catch (err) {
      if (err.status === 401) {
        onUnauthorized?.();
        return;
      }
      setError(err.message || 'Could not save product.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? `Edit Product — ${product.name}` : 'Add New Product'}
      maxWidth="max-w-3xl"
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        {error && (
          <div
            role="alert"
            className="flex items-start gap-2.5 border border-red-400/50 bg-[#9B0000]/20 p-3 text-xs text-red-200"
          >
            <AlertCircle size={15} className="mt-0.5 shrink-0 text-red-400" />
            <span>{error}</span>
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="prod-name"
              className="mb-1.5 block text-xs uppercase tracking-wider text-steel"
            >
              Product Name *
            </label>
            <input
              id="prod-name"
              type="text"
              required
              value={form.name}
              onChange={(e) => handleNameChange(e.target.value)}
              placeholder="e.g. Gothic Chrome Skull Ring"
              className="w-full rounded-none border border-steel/35 bg-ink px-3.5 py-2.5 text-sm text-bone focus:border-bone focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="prod-slug"
              className="mb-1.5 block text-xs uppercase tracking-wider text-steel"
            >
              URL Slug *
            </label>
            <input
              id="prod-slug"
              type="text"
              required
              value={form.slug}
              onChange={(e) => {
                setSlugTouched(true);
                setForm((prev) => ({ ...prev, slug: e.target.value.toLowerCase() }));
              }}
              placeholder="gothic-chrome-skull-ring"
              className="w-full rounded-none border border-steel/35 bg-ink px-3.5 py-2.5 text-sm font-mono text-bone focus:border-bone focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label
              htmlFor="prod-category"
              className="mb-1.5 block text-xs uppercase tracking-wider text-steel"
            >
              Category *
            </label>
            <select
              id="prod-category"
              value={form.category}
              onChange={(e) => setForm((prev) => ({ ...prev, category: e.target.value }))}
              className="w-full rounded-none border border-steel/35 bg-ink px-3.5 py-2.5 text-sm text-bone focus:border-bone focus:outline-none"
            >
              {CATEGORY_CHOICES.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="prod-price"
              className="mb-1.5 block text-xs uppercase tracking-wider text-steel"
            >
              Selling Price (₹) *
            </label>
            <input
              id="prod-price"
              type="number"
              min="1"
              required
              value={form.price}
              onChange={(e) => setForm((prev) => ({ ...prev, price: e.target.value }))}
              placeholder="499"
              className="w-full rounded-none border border-steel/35 bg-ink px-3.5 py-2.5 text-sm text-bone focus:border-bone focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="prod-original-price"
              className="mb-1.5 flex items-center justify-between text-xs uppercase tracking-wider text-steel"
            >
              <span>Original Price (₹)</span>
              {liveDiscount > 0 && (
                <span className="border border-steel/50 bg-charcoal-light px-1.5 py-0.5 text-[10px] font-semibold text-bone">
                  {liveDiscount}% OFF
                </span>
              )}
            </label>
            <input
              id="prod-original-price"
              type="number"
              min="1"
              value={form.original_price}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, original_price: e.target.value }))
              }
              placeholder="Optional MRP"
              className="w-full rounded-none border border-steel/35 bg-ink px-3.5 py-2.5 text-sm text-bone focus:border-bone focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label
              htmlFor="prod-option-label"
              className="mb-1.5 block text-xs uppercase tracking-wider text-steel"
            >
              Option Label *
            </label>
            <input
              id="prod-option-label"
              type="text"
              required
              value={form.option_label}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, option_label: e.target.value }))
              }
              placeholder="Size / Length / Chain Length"
              className="w-full rounded-none border border-steel/35 bg-ink px-3.5 py-2.5 text-sm text-bone focus:border-bone focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2">
            <label
              htmlFor="prod-sizes"
              className="mb-1.5 block text-xs uppercase tracking-wider text-steel"
            >
              Sizes / Options (comma-separated) *
            </label>
            <input
              id="prod-sizes"
              type="text"
              required
              value={form.sizesText}
              onChange={(e) => setForm((prev) => ({ ...prev, sizesText: e.target.value }))}
              placeholder="S, M, L, XL  or  18 in, 20 in, 22 in, 24 in"
              className="w-full rounded-none border border-steel/35 bg-ink px-3.5 py-2.5 text-sm text-bone focus:border-bone focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label
              htmlFor="prod-finish"
              className="mb-1.5 block text-xs uppercase tracking-wider text-steel"
            >
              Finish
            </label>
            <select
              id="prod-finish"
              value={form.finish}
              onChange={(e) => setForm((prev) => ({ ...prev, finish: e.target.value }))}
              className="w-full rounded-none border border-steel/35 bg-ink px-3.5 py-2.5 text-sm text-bone focus:border-bone focus:outline-none"
            >
              {FINISH_CHOICES.map((f) => (
                <option key={f.value} value={f.value}>
                  {f.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="prod-material"
              className="mb-1.5 block text-xs uppercase tracking-wider text-steel"
            >
              Material *
            </label>
            <input
              id="prod-material"
              type="text"
              required
              value={form.material}
              onChange={(e) => setForm((prev) => ({ ...prev, material: e.target.value }))}
              className="w-full rounded-none border border-steel/35 bg-ink px-3.5 py-2.5 text-sm text-bone focus:border-bone focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="prod-badge"
              className="mb-1.5 block text-xs uppercase tracking-wider text-steel"
            >
              Badge
            </label>
            <select
              id="prod-badge"
              value={form.badge}
              onChange={(e) => setForm((prev) => ({ ...prev, badge: e.target.value }))}
              className="w-full rounded-none border border-steel/35 bg-ink px-3.5 py-2.5 text-sm text-bone focus:border-bone focus:outline-none"
            >
              {BADGE_CHOICES.map((b) => (
                <option key={b.value} value={b.value}>
                  {b.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div>
            <label
              htmlFor="prod-rating"
              className="mb-1.5 block text-xs uppercase tracking-wider text-steel"
            >
              Rating (0–5)
            </label>
            <input
              id="prod-rating"
              type="number"
              step="0.1"
              min="0"
              max="5"
              value={form.rating}
              onChange={(e) => setForm((prev) => ({ ...prev, rating: e.target.value }))}
              className="w-full rounded-none border border-steel/35 bg-ink px-3 py-2.5 text-sm text-bone focus:border-bone focus:outline-none"
            />
          </div>
          <div>
            <label
              htmlFor="prod-rating-count"
              className="mb-1.5 block text-xs uppercase tracking-wider text-steel"
            >
              Rating Count
            </label>
            <input
              id="prod-rating-count"
              type="number"
              min="0"
              value={form.rating_count}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, rating_count: e.target.value }))
              }
              className="w-full rounded-none border border-steel/35 bg-ink px-3 py-2.5 text-sm text-bone focus:border-bone focus:outline-none"
            />
          </div>
          <label className="flex min-h-[44px] cursor-pointer items-center gap-2.5 self-end border border-steel/25 bg-ink px-3 py-2.5 text-xs uppercase tracking-wider text-bone">
            <input
              type="checkbox"
              checked={form.in_stock}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, in_stock: e.target.checked }))
              }
              className="h-4 w-4 accent-bone"
            />
            <span>In Stock</span>
          </label>
          <label className="flex min-h-[44px] cursor-pointer items-center gap-2.5 self-end border border-steel/25 bg-ink px-3 py-2.5 text-xs uppercase tracking-wider text-bone">
            <input
              type="checkbox"
              checked={form.is_new}
              onChange={(e) => setForm((prev) => ({ ...prev, is_new: e.target.checked }))}
              className="h-4 w-4 accent-bone"
            />
            <span>New Arrival</span>
          </label>
        </div>

        <div>
          <label
            htmlFor="prod-description"
            className="mb-1.5 block text-xs uppercase tracking-wider text-steel"
          >
            Description *
          </label>
          <textarea
            id="prod-description"
            rows={3}
            required
            value={form.description}
            onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
            placeholder="Describe craftsmanship, steel gauge, finish, and styling..."
            className="w-full rounded-none border border-steel/35 bg-ink px-3.5 py-2.5 text-sm text-bone focus:border-bone focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="prod-features"
            className="mb-1.5 block text-xs uppercase tracking-wider text-steel"
          >
            Key Features (one per line)
          </label>
          <textarea
            id="prod-features"
            rows={3}
            value={form.featuresText}
            onChange={(e) => setForm((prev) => ({ ...prev, featuresText: e.target.value }))}
            placeholder={'Solid 316L stainless steel\nWaterproof & sweatproof finish'}
            className="w-full rounded-none border border-steel/35 bg-ink px-3.5 py-2.5 text-sm text-bone focus:border-bone focus:outline-none"
          />
        </div>

        {/* Multi-Image Cloudinary Upload + Reorder */}
        <div className="space-y-3 border border-steel/25 bg-ink p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-bone">
                Product Images ({form.images.length}/10) *
              </p>
              <p className="text-[11px] text-steel/70">
                Upload straight to Cloudinary (WebP optimized). First image is the main card
                photo.
              </p>
            </div>
            <div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif"
                multiple
                onChange={handleFileUpload}
                className="hidden"
                id="cloudinary-file-input"
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={uploading}
                onClick={() => fileInputRef.current?.click()}
              >
                {uploading ? (
                  <>
                    <Loader2 size={14} className="animate-spin" /> Uploading...
                  </>
                ) : (
                  <>
                    <Upload size={14} /> Upload to Cloudinary
                  </>
                )}
              </Button>
            </div>
          </div>

          <div className="flex gap-2">
            <input
              type="text"
              value={manualImageUrl}
              onChange={(e) => setManualImageUrl(e.target.value)}
              placeholder="Or paste Cloudinary URL / /images/products/..."
              className="flex-1 rounded-none border border-steel/30 bg-charcoal px-3 py-2 text-xs text-bone placeholder:text-steel/45 focus:border-bone focus:outline-none"
            />
            <Button type="button" variant="dark" size="sm" onClick={handleAddManualUrl}>
              <Plus size={14} /> Add URL
            </Button>
          </div>

          {form.images.length === 0 ? (
            <div className="flex flex-col items-center justify-center border border-dashed border-steel/25 py-8 text-center text-xs text-steel/70">
              <ImagePlus size={22} className="mb-2 text-steel/50" />
              No images attached yet. Upload one or more product photos above.
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {form.images.map((url, idx) => (
                <div
                  key={`${url}-${idx}`}
                  className="relative border border-steel/25 bg-charcoal p-1.5 space-y-2"
                >
                  <div className="relative aspect-square overflow-hidden bg-ink">
                    <img
                      src={url}
                      alt={`Upload preview ${idx + 1}`}
                      className="h-full w-full object-cover"
                    />
                    {idx === 0 && (
                      <span className="absolute left-1.5 top-1.5 bg-chrome px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-ink">
                        Primary
                      </span>
                    )}
                  </div>
                  <div className="flex items-center justify-between gap-1">
                    <div className="flex gap-1">
                      <button
                        type="button"
                        onClick={() => moveImage(idx, -1)}
                        disabled={idx === 0}
                        aria-label="Move image left"
                        className="flex h-8 w-8 items-center justify-center border border-steel/25 text-steel hover:border-bone hover:text-bone disabled:opacity-30"
                      >
                        <ArrowLeft size={12} />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveImage(idx, 1)}
                        disabled={idx === form.images.length - 1}
                        aria-label="Move image right"
                        className="flex h-8 w-8 items-center justify-center border border-steel/25 text-steel hover:border-bone hover:text-bone disabled:opacity-30"
                      >
                        <ArrowRight size={12} />
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeImage(idx)}
                      aria-label="Delete image"
                      className="flex h-8 w-8 items-center justify-center border border-red-400/30 text-red-400 hover:bg-[#9B0000] hover:text-bone"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="flex flex-wrap justify-end gap-3 border-t border-steel/20 pt-4">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="chrome" disabled={saving || uploading}>
            {saving ? (
              <>
                <Loader2 size={14} className="animate-spin" /> Saving...
              </>
            ) : isEditing ? (
              'Update Product'
            ) : (
              'Create Product'
            )}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
