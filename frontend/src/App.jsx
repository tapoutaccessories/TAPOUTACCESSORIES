import React, { Suspense, lazy, useEffect } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import Layout from './components/layout/Layout';
import { STORE_CONFIG } from './config/store';
import { OLD_PRODUCT_SLUGS, VALID_CATEGORIES } from './data/seo';

const LazyHome = lazy(() => import('./pages/Home'));
const LazyShop = lazy(() => import('./pages/Shop'));
const LazyProductDetail = lazy(() => import('./pages/ProductDetail'));
const LazyCart = lazy(() => import('./pages/Cart'));
const LazyWishlist = lazy(() => import('./pages/Wishlist'));
const LazyAbout = lazy(() => import('./pages/About'));
const LazyContact = lazy(() => import('./pages/Contact'));
const LazyPrivacy = lazy(() => import('./pages/Privacy'));
const LazyTerms = lazy(() => import('./pages/Terms'));
const LazyAdmin = lazy(() => import('./pages/Admin'));
const LazyNotFound = lazy(() => import('./pages/NotFound'));

function ScrollToTop() {
  const { pathname, search } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [pathname, search]);
  return null;
}

function PageLoader() {
  return (
    <div
      className="flex min-h-[60vh] flex-col items-center justify-center gap-3"
      role="status"
      aria-label="Loading page"
    >
      <div className="h-8 w-8 animate-spin border-2 border-steel/30 border-t-bone" />
      <span className="text-[11px] uppercase tracking-[0.25em] text-steel">
        Loading Vault...
      </span>
    </div>
  );
}

export function AppRoutes({ pages } = {}) {
  const {
    HomePage = LazyHome,
    ShopPage = LazyShop,
    ProductDetailPage = LazyProductDetail,
    CartPage = LazyCart,
    WishlistPage = LazyWishlist,
    AboutPage = LazyAbout,
    ContactPage = LazyContact,
    PrivacyPage = LazyPrivacy,
    TermsPage = LazyTerms,
    AdminPage = LazyAdmin,
    NotFoundPage = LazyNotFound,
  } = pages || {};

  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/shop" element={<ShopPage />} />
      {VALID_CATEGORIES.map((category) => (
        <Route
          key={category}
          path={`/${category}`}
          element={<ShopPage forcedCategory={category} />}
        />
      ))}
      {Object.entries(OLD_PRODUCT_SLUGS).map(([oldSlug, newSlug]) => (
        <Route
          key={oldSlug}
          path={`/product/${oldSlug}`}
          element={<Navigate to={`/product/${newSlug}`} replace />}
        />
      ))}
      <Route path="/product/:slug" element={<ProductDetailPage />} />
      <Route path="/cart" element={<CartPage />} />
      <Route path="/checkout" element={<Navigate to="/cart" replace />} />
      <Route path="/wishlist" element={<WishlistPage />} />
      <Route path="/about" element={<AboutPage />} />
      <Route path="/contact" element={<ContactPage />} />
      <Route path="/privacy" element={<PrivacyPage />} />
      <Route path="/terms" element={<TermsPage />} />
      <Route path={STORE_CONFIG.adminPath} element={<AdminPage />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}

export default function App({ pages } = {}) {
  return (
    <>
      <ScrollToTop />
      <Layout>
        <Suspense fallback={<PageLoader />}>
          <AppRoutes pages={pages} />
        </Suspense>
      </Layout>
    </>
  );
}
