import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  Loader2,
  MessageCircle,
  ShoppingBag,
  Trash2,
  Truck,
} from 'lucide-react';
import Drawer from '../ui/Drawer';
import Button from '../ui/Button';
import QuantitySelector from '../ui/QuantitySelector';
import OrderConfirmationBanner from './OrderConfirmationBanner';
import { useCart } from '../../context/CartContext';
import { formatCurrency } from '../../utils/formatCurrency';

export default function CartDrawer() {
  const {
    items,
    totalItems,
    subtotal,
    discountAmount,
    shippingCost,
    grandTotal,
    amountToFreeShipping,
    freeShippingThreshold,
    isCartOpen,
    closeCart,
    updateQuantity,
    removeFromCart,
    isPlacingOrder,
    orderError,
    confirmedOrder,
    dismissConfirmedOrder,
    placeWhatsAppOrder,
  } = useCart();

  const [agreedToPrivacy, setAgreedToPrivacy] = useState(false);
  const [privacyError, setPrivacyError] = useState('');
  const privacyCheckboxRef = useRef(null);

  useEffect(() => {
    if (items.length === 0) {
      setAgreedToPrivacy(false);
      setPrivacyError('');
    }
  }, [items.length]);

  const handleCheckout = async () => {
    if (!agreedToPrivacy) {
      setPrivacyError(
        'Please agree to the Privacy Policy and Terms & Conditions before placing your order.'
      );
      privacyCheckboxRef.current?.focus();
      return;
    }
    setPrivacyError('');
    const result = await placeWhatsAppOrder();
    if (result) {
      setAgreedToPrivacy(false);
    }
  };

  const progress = Math.min(
    100,
    Math.round(((subtotal - discountAmount) / freeShippingThreshold) * 100)
  );

  return (
    <Drawer
      isOpen={isCartOpen}
      onClose={closeCart}
      title={`Your Bag (${totalItems})`}
      side="right"
      footer={
        items.length > 0 ? (
          <div className="space-y-3.5">
            {orderError && (
              <div
                role="alert"
                className="flex items-start gap-2 border border-red-400/50 bg-[#9B0000]/20 p-3 text-xs text-red-200"
              >
                <AlertCircle size={15} className="mt-0.5 shrink-0 text-red-400" />
                <span>{orderError}</span>
              </div>
            )}

            <div className="space-y-1.5 text-xs text-steel">
              <div className="flex items-center justify-between">
                <span className="uppercase tracking-widest">Subtotal</span>
                <span className="text-bone font-medium">{formatCurrency(subtotal)}</span>
              </div>
              {discountAmount > 0 && (
                <div className="flex items-center justify-between">
                  <span className="uppercase tracking-widest">Promo Discount</span>
                  <span className="text-bone font-medium">
                    −{formatCurrency(discountAmount)}
                  </span>
                </div>
              )}
              <div className="flex items-center justify-between">
                <span className="uppercase tracking-widest">Shipping</span>
                <span className="text-bone font-medium">
                  {shippingCost === 0 ? 'FREE' : formatCurrency(shippingCost)}
                </span>
              </div>
              <div className="flex items-center justify-between border-t border-steel/20 pt-2 text-sm">
                <span className="uppercase tracking-widest text-xs font-semibold text-bone">
                  Total
                </span>
                <span className="text-lg font-semibold text-bone">
                  {formatCurrency(grandTotal)}
                </span>
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="drawer-privacy-agree"
                className={`flex cursor-pointer items-start gap-2.5 border p-2.5 text-xs leading-snug transition-colors ${
                  privacyError
                    ? 'border-red-400/70 bg-[#9B0000]/15 text-red-100'
                    : 'border-steel/25 bg-ink/80 text-steel hover:border-steel/50'
                }`}
              >
                <input
                  ref={privacyCheckboxRef}
                  id="drawer-privacy-agree"
                  type="checkbox"
                  checked={agreedToPrivacy}
                  onChange={(e) => {
                    setAgreedToPrivacy(e.target.checked);
                    if (e.target.checked && privacyError) setPrivacyError('');
                  }}
                  className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer accent-[#c0c0c0]"
                />
                <span>
                  I agree to the{' '}
                  <Link
                    to="/privacy"
                    onClick={closeCart}
                    className="font-medium text-bone underline underline-offset-4 hover:text-white"
                  >
                    Privacy Policy
                  </Link>{' '}
                  and{' '}
                  <Link
                    to="/terms"
                    onClick={closeCart}
                    className="font-medium text-bone underline underline-offset-4 hover:text-white"
                  >
                    Terms &amp; Conditions
                  </Link>
                  .
                </span>
              </label>
              {privacyError && (
                <p role="alert" className="text-[11px] text-red-400">
                  {privacyError}
                </p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <Button to="/cart" variant="outline" onClick={closeCart} className="w-full">
                View Bag
              </Button>
              <Button
                type="button"
                variant="chrome"
                disabled={isPlacingOrder || items.length === 0}
                onClick={handleCheckout}
                className="w-full"
              >
                {isPlacingOrder ? (
                  <>
                    <Loader2 size={14} className="animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <MessageCircle size={14} />
                    Buy Now
                  </>
                )}
              </Button>
            </div>
            <p className="text-center text-[10px] uppercase tracking-wider text-steel/70">
              Generates order ID &amp; opens WhatsApp checkout
            </p>
          </div>
        ) : null
      }
    >
      {confirmedOrder && (
        <div className="mb-5">
          <OrderConfirmationBanner
            confirmation={confirmedOrder}
            onDismiss={dismissConfirmedOrder}
          />
        </div>
      )}

      {items.length === 0 ? (
        <div className="flex h-full flex-col items-center justify-center py-12 text-center">
          <div className="mb-4 flex h-16 w-16 items-center justify-center border border-steel/25 bg-ink text-steel">
            <ShoppingBag size={26} />
          </div>
          <h3 className="font-heading text-2xl uppercase tracking-wider text-bone">
            Your bag is empty
          </h3>
          <p className="mt-2 max-w-xs text-sm text-steel/80">
            Explore heavyweight 316L stainless steel chains, bracelets, lockets, and signet
            rings.
          </p>
          <Button to="/shop" variant="chrome" onClick={closeCart} className="mt-6">
            Explore Hardware <ArrowRight size={15} />
          </Button>
        </div>
      ) : (
        <div className="space-y-5">
          <div className="border border-steel/20 bg-ink p-3.5">
            <div className="flex items-center gap-2 text-xs text-bone">
              <Truck size={15} className="text-steel shrink-0" />
              {amountToFreeShipping > 0 ? (
                <span>
                  Add <strong className="text-white">{formatCurrency(amountToFreeShipping)}</strong>{' '}
                  more for <span className="uppercase tracking-wider">Free Shipping</span>
                </span>
              ) : (
                <span className="font-medium text-bone">
                  Unlocked{' '}
                  <strong className="uppercase tracking-wider">Free Insured Shipping</strong>
                </span>
              )}
            </div>
            <div className="mt-2.5 h-1.5 w-full bg-charcoal-light">
              <div
                className="h-full bg-chrome transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

          <ul className="divide-y divide-steel/15">
            {items.map((item) => (
              <li key={item.key} className="flex gap-4 py-4">
                <Link
                  to={`/product/${item.slug}`}
                  onClick={closeCart}
                  className="shrink-0 border border-steel/20 bg-ink"
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    width="84"
                    height="84"
                    loading="lazy"
                    className="h-20 w-20 object-cover"
                  />
                </Link>
                <div className="flex flex-1 flex-col justify-between min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <Link
                        to={`/product/${item.slug}`}
                        onClick={closeCart}
                        className="block truncate text-sm font-medium text-bone hover:text-white"
                      >
                        {item.name}
                      </Link>
                      <p className="mt-0.5 text-[11px] uppercase tracking-wider text-steel/75">
                        {item.optionLabel}:{' '}
                        <span className="text-bone">{item.selectedOption}</span>
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeFromCart(item.key, item.name)}
                      aria-label={`Remove ${item.name} from bag`}
                      className="flex h-9 w-9 items-center justify-center text-steel/60 transition-colors hover:text-red-400"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                  <div className="mt-3 flex items-center justify-between">
                    <QuantitySelector
                      size="sm"
                      quantity={item.quantity}
                      onChange={(qty) => updateQuantity(item.key, qty)}
                    />
                    <span className="text-sm font-semibold text-bone">
                      {formatCurrency(item.price * item.quantity)}
                    </span>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </Drawer>
  );
}
