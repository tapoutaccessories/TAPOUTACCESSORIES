import React from 'react';
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom/server';
import { HelmetProvider } from 'react-helmet-async';
import { ToastProvider } from './context/ToastContext';
import { ProductsProvider } from './context/ProductsContext';
import { WishlistProvider } from './context/WishlistContext';
import { CartProvider } from './context/CartContext';
import { STORE_CONFIG } from './config/store';
import { INITIAL_PRODUCTS } from './data/products';
import App from './App';

import Home from './pages/Home';
import Shop from './pages/Shop';
import ProductDetail from './pages/ProductDetail';
import Cart from './pages/Cart';
import Wishlist from './pages/Wishlist';
import About from './pages/About';
import Contact from './pages/Contact';
import Privacy from './pages/Privacy';
import Terms from './pages/Terms';
import NotFound from './pages/NotFound';

export { STORE_CONFIG, INITIAL_PRODUCTS };

const SSR_PAGES = {
  HomePage: Home,
  ShopPage: Shop,
  ProductDetailPage: ProductDetail,
  CartPage: Cart,
  WishlistPage: Wishlist,
  AboutPage: About,
  ContactPage: Contact,
  PrivacyPage: Privacy,
  TermsPage: Terms,
  NotFoundPage: NotFound,
};

export function render(url) {
  const helmetContext = {};

  const appHtml = renderToString(
    <React.StrictMode>
      <HelmetProvider context={helmetContext}>
        <StaticRouter location={url}>
          <ToastProvider>
            <ProductsProvider>
              <WishlistProvider>
                <CartProvider>
                  <App pages={SSR_PAGES} />
                </CartProvider>
              </WishlistProvider>
            </ProductsProvider>
          </ToastProvider>
        </StaticRouter>
      </HelmetProvider>
    </React.StrictMode>
  );

  const { helmet } = helmetContext;
  const headTags = helmet
    ? [
        helmet.title.toString(),
        helmet.meta.toString(),
        helmet.link.toString(),
        helmet.script.toString(),
      ]
        .filter(Boolean)
        .join('\n    ')
    : '';

  return { appHtml, headTags };
}
