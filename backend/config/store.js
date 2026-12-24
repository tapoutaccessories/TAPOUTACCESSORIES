export const STORE_CONFIG = {
  brandName: 'Tap Out Accessories',
  siteUrl: 'https://tapoutaccessories.vercel.app',
  contactEmail: 'workwith.tapout@gmail.com',
  contactPhoneDisplay: '+91 75600 54818',
  contactPhoneSchema: '+91-75600-54818',
  whatsappNumber: '917560054818',
  whatsappBaseUrl: 'https://wa.me/917560054818',
  address: {
    street: 'Sujja Baggi, Baijnath Subdistrict',
    city: 'Kangra',
    state: 'Himachal Pradesh',
    postalCode: '176077',
    country: 'IN',
    full: 'Sujja Baggi, Baijnath Subdistrict, Kangra District, Himachal Pradesh 176077',
  },
  currency: 'INR',
  currencySymbol: '₹',
  freeShippingThreshold: 1299,
  flatShippingFee: 99,
  coupons: {
    TAPOUT10: {
      code: 'TAPOUT10',
      percent: 10,
    },
  },
  categories: ['rings', 'bracelets', 'keychains', 'chains', 'lockets'],
  finishes: ['silver', 'gold', 'black'],
  badges: ['New', 'Best Seller', 'Sale'],
  cookieName: 'tapout_admin_session',
  sessionDuration: '8h',
  sessionMaxAgeMs: 8 * 60 * 60 * 1000,
};

export function resolveCoupon(rawCode) {
  const normalized = String(rawCode || '').trim().toUpperCase();
  if (!normalized) return null;
  return STORE_CONFIG.coupons[normalized] || null;
}

export function calculateShippingCharge(discountedSubtotal) {
  if (discountedSubtotal <= 0) return 0;
  return discountedSubtotal >= STORE_CONFIG.freeShippingThreshold
    ? 0
    : STORE_CONFIG.flatShippingFee;
}

export function calculateOrderTotals({ subtotal, couponCode }) {
  const safeSubtotal = Math.max(0, Math.round(Number(subtotal) || 0));
  const coupon = resolveCoupon(couponCode);
  const discountAmount = coupon ? Math.round((safeSubtotal * coupon.percent) / 100) : 0;
  const discountedSubtotal = Math.max(0, safeSubtotal - discountAmount);
  const shippingCharge = calculateShippingCharge(discountedSubtotal);
  const grandTotal = discountedSubtotal + shippingCharge;

  return {
    subtotal: safeSubtotal,
    discountAmount,
    couponCode: coupon ? coupon.code : null,
    shippingCharge,
    grandTotal,
  };
}
