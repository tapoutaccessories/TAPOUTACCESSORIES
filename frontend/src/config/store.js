const rawApiUrl =
  typeof import.meta !== 'undefined' && import.meta.env?.VITE_API_URL
    ? String(import.meta.env.VITE_API_URL).trim().replace(/\/+$/, '')
    : '';

export const STORE_CONFIG = {
  brandName: 'Tap Out Accessories',
  shortBrand: 'Tap Out',
  adminPath: '/admin468365783-dkfndocnfrmdk',
  siteUrl: 'https://tapoutaccessories.vercel.app',
  apiBaseUrl: rawApiUrl,
  defaultOgImage: 'https://tapoutaccessories.vercel.app/images/brand/hero-banner.webp',
  logoUrl: 'https://tapoutaccessories.vercel.app/logo.png',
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
  socialLinks: {
    instagram:
      'https://www.instagram.com/tapout.access?utm_source=ig_web_button_share_sheet&evlk=ZDNlZDc0MzIxNw==',
    facebook: 'https://www.facebook.com/tapoutaccessories',
    youtube: 'https://www.youtube.com/@tapoutaccessories',
  },
  lastUpdatedIso: '2026-12-24',
  lastUpdatedDisplay: '24 Dec 2026',
  lastUpdatedTimestamp: '2026-12-24T12:00:00+05:30',
};
