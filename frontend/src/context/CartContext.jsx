import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
} from 'react';
import { STORE_CONFIG } from '../config/store';
import { apiFetch } from '../utils/api';
import { buildWhatsAppOrderUrl } from '../utils/whatsapp';
import { useToast } from './ToastContext';

const STORAGE_KEY = 'tapout_access_cart_v1';
const INITIAL_STATE = { items: [], coupon: null };
const CartContext = createContext(null);

function readStoredCart() {
  if (typeof window === 'undefined') return INITIAL_STATE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_STATE;
    const parsed = JSON.parse(raw);
    return {
      items: Array.isArray(parsed.items) ? parsed.items : [],
      coupon: parsed.coupon || null,
    };
  } catch {
    return INITIAL_STATE;
  }
}

function cartReducer(state, action) {
  switch (action.type) {
    case 'HYDRATE':
      return action.payload;
    case 'ADD_ITEM': {
      const { product, selectedOption, quantity } = action.payload;
      const option =
        selectedOption ||
        product.options?.values?.[0] ||
        product.sizes?.[0] ||
        'Standard';
      const key = `${product.slug || product.id}__${option}`;
      const existingIdx = state.items.findIndex((item) => item.key === key);

      if (existingIdx > -1) {
        const updated = state.items.map((item, idx) =>
          idx === existingIdx
            ? {
                ...item,
                id: product.id,
                price: product.price,
                comparePrice: product.comparePrice,
                image: product.images?.[0] || item.image,
                quantity: Math.min(item.quantity + quantity, 10),
              }
            : item
        );
        return { ...state, items: updated };
      }

      const newItem = {
        key,
        id: product.id,
        slug: product.slug,
        name: product.name,
        category: product.category,
        price: product.price,
        comparePrice: product.comparePrice,
        image: product.images?.[0] || '/images/brand/hero-banner.webp',
        optionLabel: product.options?.label || product.option_label || 'Option',
        selectedOption: option,
        quantity: Math.min(Math.max(1, quantity), 10),
      };
      return { ...state, items: [...state.items, newItem] };
    }
    case 'UPDATE_QUANTITY': {
      const { key, quantity } = action.payload;
      if (quantity <= 0) {
        return { ...state, items: state.items.filter((i) => i.key !== key) };
      }
      return {
        ...state,
        items: state.items.map((i) =>
          i.key === key ? { ...i, quantity: Math.min(quantity, 10) } : i
        ),
      };
    }
    case 'REMOVE_ITEM':
      return { ...state, items: state.items.filter((i) => i.key !== action.payload) };
    case 'APPLY_COUPON':
      return { ...state, coupon: action.payload };
    case 'REMOVE_COUPON':
      return { ...state, coupon: null };
    case 'CLEAR_CART':
      return { items: [], coupon: null };
    default:
      return state;
  }
}

export function CartProvider({ children }) {
  const [state, dispatch] = useReducer(cartReducer, INITIAL_STATE);
  const [isCartOpen, setCartOpen] = useState(false);
  const [isSearchOpen, setSearchOpen] = useState(false);
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);
  const [orderError, setOrderError] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState(null);
  const hydratedRef = useRef(false);
  const { addToast } = useToast();

  useEffect(() => {
    const stored = readStoredCart();
    if (stored.items.length > 0 || stored.coupon) {
      dispatch({ type: 'HYDRATE', payload: stored });
    }
    hydratedRef.current = true;
  }, []);

  useEffect(() => {
    if (!hydratedRef.current) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage errors
    }
  }, [state]);

  const addToCart = (product, selectedOption, quantity = 1, opts = { openDrawer: true }) => {
    if (!product.inStock) {
      addToast(`${product.name} is currently out of stock.`, 'error');
      return;
    }
    const option =
      selectedOption ||
      product.options?.values?.[0] ||
      product.sizes?.[0] ||
      'Standard';
    setOrderError('');
    setConfirmedOrder(null);
    dispatch({
      type: 'ADD_ITEM',
      payload: { product, selectedOption: option, quantity },
    });
    addToast(`Added ${product.name} (${option}) to bag`);
    if (opts.openDrawer) setCartOpen(true);
  };

  const updateQuantity = (key, quantity) => {
    setOrderError('');
    dispatch({ type: 'UPDATE_QUANTITY', payload: { key, quantity } });
  };

  const removeFromCart = (key, name) => {
    setOrderError('');
    dispatch({ type: 'REMOVE_ITEM', payload: key });
    if (name) addToast(`Removed ${name} from bag`, 'info');
  };

  const applyCoupon = (rawCode) => {
    const code = String(rawCode || '').trim().toUpperCase();
    if (!code) {
      return { ok: false, message: 'Enter a promo code first.' };
    }
    const matched = STORE_CONFIG.coupons[code];
    if (!matched) {
      return { ok: false, message: 'Invalid promo code. Try TAPOUT10 for 10% off.' };
    }
    dispatch({ type: 'APPLY_COUPON', payload: matched });
    addToast(`Coupon ${matched.code} applied — ${matched.percent}% OFF`);
    return { ok: true, message: `${matched.percent}% discount applied.` };
  };

  const removeCoupon = () => {
    dispatch({ type: 'REMOVE_COUPON' });
    addToast('Promo code removed', 'info');
  };

  const clearCart = () => {
    setOrderError('');
    dispatch({ type: 'CLEAR_CART' });
  };

  const dismissConfirmedOrder = () => {
    setConfirmedOrder(null);
  };

  const placeWhatsAppOrder = useCallback(async () => {
    if (isPlacingOrder) return null;
    if (state.items.length === 0) {
      const msg = 'Your bag is empty. Add an accessory before placing an order.';
      setOrderError(msg);
      addToast(msg, 'error');
      return null;
    }

    setIsPlacingOrder(true);
    setOrderError('');

    try {
      const payload = {
        items: state.items.map((item) => ({
          productId: item.id,
          slug: item.slug,
          selectedOption: item.selectedOption,
          quantity: item.quantity,
        })),
        couponCode: state.coupon?.code || null,
      };

      const data = await apiFetch('/api/orders', {
        method: 'POST',
        body: payload,
      });

      const order = data.order;
      if (!order?.order_number) {
        throw new Error('Order could not be confirmed by server. Please try again.');
      }

      const whatsappUrl = buildWhatsAppOrderUrl(order);
      let popupBlocked = false;
      if (typeof window !== 'undefined') {
        const popup = window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
        if (!popup || popup.closed || typeof popup.closed === 'undefined') {
          popupBlocked = true;
        }
      }

      const confirmation = {
        order,
        whatsappUrl,
        popupBlocked,
      };

      setConfirmedOrder(confirmation);
      dispatch({ type: 'CLEAR_CART' });
      addToast(`Order ${order.order_number} saved — opening WhatsApp!`);
      return confirmation;
    } catch (err) {
      const message =
        err.message || 'Unable to save your order right now. Please try again.';
      setOrderError(message);
      addToast(message, 'error');
      return null;
    } finally {
      setIsPlacingOrder(false);
    }
  }, [isPlacingOrder, state.items, state.coupon, addToast]);

  const totals = useMemo(() => {
    const threshold = STORE_CONFIG.freeShippingThreshold;
    const flatFee = STORE_CONFIG.flatShippingFee;
    const totalItems = state.items.reduce((sum, i) => sum + i.quantity, 0);
    const subtotal = state.items.reduce((sum, i) => sum + i.price * i.quantity, 0);
    const discountAmount = state.coupon
      ? Math.round((subtotal * state.coupon.percent) / 100)
      : 0;
    const discounted = Math.max(0, subtotal - discountAmount);
    const shippingCost =
      state.items.length === 0 || discounted >= threshold ? 0 : flatFee;
    const amountToFreeShipping = Math.max(0, threshold - discounted);
    const grandTotal = discounted + shippingCost;

    return {
      totalItems,
      subtotal,
      discountAmount,
      shippingCost,
      amountToFreeShipping,
      freeShippingThreshold: threshold,
      flatShippingFee: flatFee,
      grandTotal,
    };
  }, [state.items, state.coupon]);

  return (
    <CartContext.Provider
      value={{
        items: state.items,
        coupon: state.coupon,
        ...totals,
        isCartOpen,
        openCart: () => setCartOpen(true),
        closeCart: () => setCartOpen(false),
        isSearchOpen,
        openSearch: () => setSearchOpen(true),
        closeSearch: () => setSearchOpen(false),
        addToCart,
        updateQuantity,
        removeFromCart,
        applyCoupon,
        removeCoupon,
        clearCart,
        isPlacingOrder,
        orderError,
        clearOrderError: () => setOrderError(''),
        confirmedOrder,
        dismissConfirmedOrder,
        placeWhatsAppOrder,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within a CartProvider');
  return ctx;
}
