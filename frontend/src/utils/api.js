import { STORE_CONFIG } from '../config/store.js';
import { getDiscountPercent } from './formatCurrency.js';

export function apiUrl(path) {
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  return `${STORE_CONFIG.apiBaseUrl}${cleanPath}`;
}

export async function apiFetch(path, options = {}) {
  const { body, headers = {}, ...rest } = options;
  const isFormData = typeof FormData !== 'undefined' && body instanceof FormData;

  const response = await fetch(apiUrl(path), {
    credentials: 'include',
    cache: 'no-store',
    headers: {
      ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
      ...headers,
    },
    body: body && !isFormData && typeof body !== 'string' ? JSON.stringify(body) : body,
    ...rest,
  });

  const contentType = response.headers.get('content-type') || '';
  const data = contentType.includes('application/json')
    ? await response.json().catch(() => ({}))
    : {};

  if (!response.ok) {
    const err = new Error(data.error || `Request failed (${response.status})`);
    err.status = response.status;
    err.data = data;
    throw err;
  }

  return data;
}

const FINISH_DISPLAY = {
  silver: 'Silver',
  gold: 'Gold',
  black: 'Black',
};

export function normalizeProduct(raw) {
  if (!raw) return null;

  const price = Number(raw.price) || 0;
  const originalPrice =
    raw.original_price !== undefined
      ? raw.original_price === null
        ? null
        : Number(raw.original_price)
      : raw.comparePrice !== undefined
        ? raw.comparePrice
        : null;

  const discountPercentage =
    typeof raw.discount_percentage === 'number'
      ? raw.discount_percentage
      : getDiscountPercent(price, originalPrice);

  const sizes = Array.isArray(raw.sizes)
    ? raw.sizes
    : Array.isArray(raw.options?.values)
      ? raw.options.values
      : ['Standard'];

  const optionLabel = raw.option_label || raw.options?.label || 'Size';

  const finishRaw = String(raw.finish || raw.color || 'silver').toLowerCase();
  const finish = ['silver', 'gold', 'black'].includes(finishRaw) ? finishRaw : 'silver';
  const color = FINISH_DISPLAY[finish] || 'Silver';

  const rating = Number(raw.rating ?? 4.8);
  const ratingCount = Number(raw.rating_count ?? raw.reviewCount ?? 0);
  const inStock = raw.in_stock !== undefined ? Boolean(raw.in_stock) : Boolean(raw.inStock ?? true);
  const isNew = raw.is_new !== undefined ? Boolean(raw.is_new) : Boolean(raw.isNew ?? false);

  return {
    id: String(raw.id || raw.slug),
    slug: String(raw.slug || ''),
    name: String(raw.name || ''),
    category: String(raw.category || 'rings'),
    description: String(raw.description || ''),
    features: Array.isArray(raw.features) ? raw.features : [],
    price,
    original_price: originalPrice,
    comparePrice: originalPrice,
    discount_percentage: discountPercentage,
    discountPercentage,
    sizes,
    option_label: optionLabel,
    options: {
      label: optionLabel,
      values: sizes,
    },
    finish,
    color,
    material: String(raw.material || '316L Stainless Steel'),
    images: Array.isArray(raw.images) && raw.images.length > 0 ? raw.images : ['/images/brand/hero-banner.webp'],
    badge: raw.badge || null,
    rating,
    rating_count: ratingCount,
    reviewCount: ratingCount,
    in_stock: inStock,
    inStock,
    is_new: isNew,
    isNew,
    created_at: raw.created_at || null,
    updated_at: raw.updated_at || null,
  };
}

export function slugifyText(value) {
  return String(value || '')
    .toLowerCase()
    .trim()
    .replace(/['"`]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 120);
}
