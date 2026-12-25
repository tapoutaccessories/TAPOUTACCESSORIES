import React from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import { ToastProvider } from './context/ToastContext';
import { ProductsProvider } from './context/ProductsContext';
import { WishlistProvider } from './context/WishlistContext';
import { CartProvider } from './context/CartContext';
import { STORE_CONFIG } from './config/store';
import { VALID_CATEGORIES } from './data/seo';
import App from './App';
import './index.css';

async function preloadRoutePages(pathname) {
  const clean = pathname === '/' ? '/' : pathname.replace(/\/+$/, '');

  if (clean === '/') {
    return { HomePage: (await import('./pages/Home')).default };
  }
  if (clean === '/shop' || VALID_CATEGORIES.includes(clean.slice(1))) {
    return { ShopPage: (await import('./pages/Shop')).default };
  }
  if (clean.startsWith('/product/')) {
    return { ProductDetailPage: (await import('./pages/ProductDetail')).default };
  }
  if (clean === '/about') {
    return { AboutPage: (await import('./pages/About')).default };
  }
  if (clean === '/contact') {
    return { ContactPage: (await import('./pages/Contact')).default };
  }
  if (clean === '/privacy') {
    return { PrivacyPage: (await import('./pages/Privacy')).default };
  }
  if (clean === '/terms') {
    return { TermsPage: (await import('./pages/Terms')).default };
  }
  if (clean === '/cart' || clean === '/checkout') {
    return { CartPage: (await import('./pages/Cart')).default };
  }
  if (clean === '/wishlist') {
    return { WishlistPage: (await import('./pages/Wishlist')).default };
  }
  if (clean === STORE_CONFIG.adminPath) {
    return { AdminPage: (await import('./pages/Admin')).default };
  }
  return { NotFoundPage: (await import('./pages/NotFound')).default };
}

async function bootstrap() {
  const container = document.getElementById('root');
  const isPrerendered =
    container.hasChildNodes() &&
    !container.innerHTML.trim().startsWith('<!--app-html-->');

  const preloadedPages = isPrerendered
    ? await preloadRoutePages(window.location.pathname)
    : undefined;

  const tree = (
    <React.StrictMode>
      <HelmetProvider>
        <BrowserRouter>
          <ToastProvider>
            <ProductsProvider>
              <WishlistProvider>
                <CartProvider>
                  <App pages={preloadedPages} />
                </CartProvider>
              </WishlistProvider>
            </ProductsProvider>
          </ToastProvider>
        </BrowserRouter>
      </HelmetProvider>
    </React.StrictMode>
  );

  if (isPrerendered) {
    hydrateRoot(container, tree);
  } else {
    createRoot(container).render(tree);
  }
}

bootstrap();
