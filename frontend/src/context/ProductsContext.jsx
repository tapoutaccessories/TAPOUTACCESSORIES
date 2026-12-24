import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { INITIAL_PRODUCTS } from '../data/products';
import { apiFetch, normalizeProduct } from '../utils/api';

const ProductsContext = createContext(null);

export function ProductsProvider({ children }) {
  // Start with static initial products for deterministic SSR & hydration (zero #418/#423 mismatch)
  const [products, setProducts] = useState(INITIAL_PRODUCTS);
  const [isLoadingLive, setIsLoadingLive] = useState(false);
  const [liveSynced, setLiveSynced] = useState(false);
  const [syncError, setSyncError] = useState(null);

  const refreshProducts = useCallback(async () => {
    setIsLoadingLive(true);
    try {
      const data = await apiFetch('/api/products');
      if (Array.isArray(data.products)) {
        setProducts(data.products.map(normalizeProduct));
        setLiveSynced(true);
        setSyncError(null);
      }
    } catch (err) {
      // Preserve fallback catalog if API is unavailable during offline static preview
      setSyncError(err.message);
    } finally {
      setIsLoadingLive(false);
    }
  }, []);

  const fetchProductBySlug = useCallback(async (slug) => {
    if (!slug) return null;
    try {
      const data = await apiFetch(`/api/products/${encodeURIComponent(slug)}`);
      return data.product ? normalizeProduct(data.product) : null;
    } catch {
      return null;
    }
  }, []);

  useEffect(() => {
    refreshProducts();
  }, [refreshProducts]);

  return (
    <ProductsContext.Provider
      value={{
        products,
        isLoadingLive,
        liveSynced,
        syncError,
        refreshProducts,
        fetchProductBySlug,
      }}
    >
      {children}
    </ProductsContext.Provider>
  );
}

export function useProducts() {
  const ctx = useContext(ProductsContext);
  if (!ctx) throw new Error('useProducts must be used within a ProductsProvider');
  return ctx;
}
