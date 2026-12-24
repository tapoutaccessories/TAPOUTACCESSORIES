import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
} from 'react';
import { useToast } from './ToastContext';
import { useProducts } from './ProductsContext';

const STORAGE_KEY = 'tapout_access_wishlist_v1';
const INITIAL_STATE = { keys: [] };
const WishlistContext = createContext(null);

function readStoredWishlist() {
  if (typeof window === 'undefined') return INITIAL_STATE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_STATE;
    const parsed = JSON.parse(raw);
    const list = Array.isArray(parsed.keys)
      ? parsed.keys
      : Array.isArray(parsed.ids)
        ? parsed.ids
        : [];
    return { keys: list };
  } catch {
    return INITIAL_STATE;
  }
}

function reducer(state, action) {
  switch (action.type) {
    case 'HYDRATE':
      return action.payload;
    case 'TOGGLE_ITEM': {
      const key = action.payload;
      return {
        keys: state.keys.includes(key)
          ? state.keys.filter((k) => k !== key)
          : [...state.keys, key],
      };
    }
    case 'REMOVE_ITEM':
      return { keys: state.keys.filter((k) => k !== action.payload) };
    case 'CLEAR_WISHLIST':
      return { keys: [] };
    default:
      return state;
  }
}

export function WishlistProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, INITIAL_STATE);
  const hydratedRef = useRef(false);
  const { addToast } = useToast();
  const { products } = useProducts();

  useEffect(() => {
    const stored = readStoredWishlist();
    if (stored.keys.length > 0) {
      dispatch({ type: 'HYDRATE', payload: stored });
    }
    hydratedRef.current = true;
  }, []);

  useEffect(() => {
    if (!hydratedRef.current) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage quota errors
    }
  }, [state]);

  const isInWishlist = (productOrKey) => {
    if (!productOrKey) return false;
    if (typeof productOrKey === 'string') {
      return state.keys.includes(productOrKey);
    }
    return state.keys.includes(productOrKey.slug) || state.keys.includes(productOrKey.id);
  };

  const toggleWishlist = (product) => {
    const key = product.slug || product.id;
    const exists = state.keys.includes(key) || state.keys.includes(product.id);
    if (exists) {
      dispatch({ type: 'REMOVE_ITEM', payload: key });
      if (product.id !== key) {
        dispatch({ type: 'REMOVE_ITEM', payload: product.id });
      }
      addToast(`Removed ${product.name} from wishlist`, 'info');
    } else {
      dispatch({ type: 'TOGGLE_ITEM', payload: key });
      addToast(`Saved ${product.name} to wishlist`);
    }
  };

  const removeFromWishlist = (key, name) => {
    dispatch({ type: 'REMOVE_ITEM', payload: key });
    if (name) addToast(`Removed ${name} from wishlist`, 'info');
  };

  const clearWishlist = () => {
    dispatch({ type: 'CLEAR_WISHLIST' });
    addToast('Wishlist cleared', 'info');
  };

  const wishlistItems = useMemo(
    () =>
      products.filter(
        (p) => state.keys.includes(p.slug) || state.keys.includes(p.id)
      ),
    [products, state.keys]
  );

  return (
    <WishlistContext.Provider
      value={{
        wishlistIds: state.keys,
        wishlistItems,
        wishlistCount: wishlistItems.length,
        isInWishlist,
        toggleWishlist,
        removeFromWishlist,
        clearWishlist,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error('useWishlist must be used within a WishlistProvider');
  return ctx;
}
