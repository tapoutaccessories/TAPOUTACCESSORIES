import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  ArrowRight,
  ChevronDown,
  Heart,
  Menu,
  Search,
  ShoppingBag,
} from 'lucide-react';
import Logo from '../common/Logo';
import Drawer from '../ui/Drawer';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';

const PRODUCT_NAV_ITEMS = [
  { label: 'All Products', to: '/shop', match: (loc) => loc.pathname === '/shop' },
  { label: 'Rings', to: '/rings', match: (loc) => loc.pathname === '/rings' },
  {
    label: 'Bracelets',
    to: '/bracelets',
    badge: 'New',
    match: (loc) => loc.pathname === '/bracelets',
  },
  {
    label: 'Keychains',
    to: '/keychains',
    badge: 'New',
    match: (loc) => loc.pathname === '/keychains',
  },
  { label: 'Chains', to: '/chains', match: (loc) => loc.pathname === '/chains' },
  {
    label: 'Pendants & Lockets',
    to: '/lockets',
    match: (loc) => loc.pathname === '/lockets',
  },
  {
    label: 'Tattoos',
    to: '/tattoos',
    soon: true,
    match: (loc) => loc.pathname === '/tattoos',
  },
];

const PRODUCT_PATHS = new Set([
  '/shop',
  '/rings',
  '/bracelets',
  '/keychains',
  '/chains',
  '/lockets',
  '/tattoos',
]);

export default function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [productsMenuOpen, setProductsMenuOpen] = useState(false);
  const [mobileProductsExpanded, setMobileProductsExpanded] = useState(true);

  const location = useLocation();
  const { totalItems, openCart, openSearch } = useCart();
  const { wishlistCount } = useWishlist();

  const isHome = location.pathname === '/';
  const isProducts =
    PRODUCT_PATHS.has(location.pathname) || location.pathname.startsWith('/product/');
  const isAbout = location.pathname === '/about';
  const isContact = location.pathname === '/contact';

  return (
    <>
      <header className="sticky top-0 z-40 w-full border-b border-steel/20 bg-ink/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 sm:h-20 max-w-7xl items-center justify-between gap-1 px-2 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-1.5 sm:gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="flex h-11 w-11 shrink-0 items-center justify-center border border-steel/25 text-bone transition-colors hover:border-bone lg:hidden"
            >
              <Menu size={20} />
            </button>
            <Logo className="min-w-0" idSuffix="header" />
          </div>

          <nav aria-label="Main navigation" className="hidden lg:flex items-center gap-8">
            <Link
              to="/"
              className={`relative py-2 text-xs uppercase tracking-widest transition-colors duration-200 ${
                isHome ? 'text-bone font-semibold' : 'text-steel hover:text-bone'
              }`}
            >
              Home
              {isHome && (
                <span className="absolute inset-x-0 -bottom-0.5 h-[2px] bg-chrome" />
              )}
            </Link>

            <div
              className="relative"
              onMouseEnter={() => setProductsMenuOpen(true)}
              onMouseLeave={() => setProductsMenuOpen(false)}
            >
              <Link
                to="/shop"
                onClick={() => setProductsMenuOpen(false)}
                aria-haspopup="true"
                aria-expanded={productsMenuOpen}
                className={`relative inline-flex items-center gap-1.5 py-2 text-xs uppercase tracking-widest transition-colors duration-200 ${
                  isProducts || productsMenuOpen
                    ? 'text-bone font-semibold'
                    : 'text-steel hover:text-bone'
                }`}
              >
                <span>Categories</span>
                <ChevronDown
                  size={14}
                  className={`transition-transform duration-200 ${
                    productsMenuOpen ? 'rotate-180 text-bone' : 'text-steel/80'
                  }`}
                />
                {isProducts && (
                  <span className="absolute inset-x-0 -bottom-0.5 h-[2px] bg-chrome" />
                )}
              </Link>

              <div
                className={`absolute left-1/2 top-full z-50 w-64 -translate-x-1/2 pt-3 transition-all duration-200 ${
                  productsMenuOpen
                    ? 'pointer-events-auto translate-y-0 opacity-100'
                    : 'pointer-events-none -translate-y-1.5 opacity-0'
                }`}
              >
                <div className="border border-steel/30 bg-charcoal p-2 shadow-2xl shadow-black/80">
                  <div className="flex flex-col divide-y divide-steel/10">
                    {PRODUCT_NAV_ITEMS.map((item) => {
                      const active = item.match(location);
                      return (
                        <Link
                          key={item.label}
                          to={item.to}
                          onClick={() => setProductsMenuOpen(false)}
                          className={`group flex items-center justify-between px-3.5 py-2.5 text-xs uppercase tracking-widest transition-colors ${
                            active
                              ? 'bg-ink text-bone font-semibold'
                              : 'text-steel hover:bg-ink hover:text-bone'
                          }`}
                        >
                          <span className="inline-flex items-center gap-2">
                            <span>{item.label}</span>
                            {item.badge && (
                              <span className="border border-accent/80 bg-accent px-1.5 py-0.5 text-[8px] font-semibold leading-none tracking-wider text-bone">
                                {item.badge}
                              </span>
                            )}
                            {item.soon && (
                              <span className="border border-red-400/50 bg-[#9B0000] px-1.5 py-0.5 text-[8px] font-bold leading-none tracking-wider text-bone">
                                COMING SOON
                              </span>
                            )}
                          </span>
                          <ArrowRight
                            size={12}
                            className="text-steel/40 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-bone"
                          />
                        </Link>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            <Link
              to="/about"
              className={`relative py-2 text-xs uppercase tracking-widest transition-colors duration-200 ${
                isAbout ? 'text-bone font-semibold' : 'text-steel hover:text-bone'
              }`}
            >
              About
              {isAbout && (
                <span className="absolute inset-x-0 -bottom-0.5 h-[2px] bg-chrome" />
              )}
            </Link>

            <Link
              to="/contact"
              className={`relative py-2 text-xs uppercase tracking-widest transition-colors duration-200 ${
                isContact ? 'text-bone font-semibold' : 'text-steel hover:text-bone'
              }`}
            >
              Contact
              {isContact && (
                <span className="absolute inset-x-0 -bottom-0.5 h-[2px] bg-chrome" />
              )}
            </Link>
          </nav>

          <div className="flex shrink-0 items-center gap-0 sm:gap-2">
            <button
              type="button"
              onClick={openSearch}
              aria-label="Search products"
              className="flex h-11 w-11 items-center justify-center text-steel transition-colors hover:bg-white/5 hover:text-bone"
            >
              <Search size={19} />
            </button>

            <Link
              to="/wishlist"
              aria-label={`Wishlist (${wishlistCount} items)`}
              className="relative flex h-11 w-11 items-center justify-center text-steel transition-colors hover:bg-white/5 hover:text-bone"
            >
              <Heart size={19} />
              {wishlistCount > 0 && (
                <span className="absolute right-1 top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-accent px-1 text-[10px] font-bold leading-none text-bone">
                  {wishlistCount}
                </span>
              )}
            </Link>

            <button
              type="button"
              onClick={openCart}
              aria-label={`Shopping bag (${totalItems} items)`}
              className="relative flex h-11 w-11 items-center justify-center text-steel transition-colors hover:bg-white/5 hover:text-bone"
            >
              <ShoppingBag size={19} />
              {totalItems > 0 && (
                <span className="absolute right-1 top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-chrome px-1 text-[10px] font-bold leading-none text-ink">
                  {totalItems}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      <Drawer
        isOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        title="Menu"
        side="left"
        footer={
          <div className="space-y-2 text-xs text-steel/80">
            <p className="font-script text-2xl text-bone">Elevate Your Style</p>
            <p className="uppercase tracking-widest text-[10px] text-steel">
              Rings • Bracelets • Keychains • Chains • Tattoos
            </p>
          </div>
        }
      >
        <nav aria-label="Mobile navigation" className="flex flex-col divide-y divide-steel/15">
          <Link
            to="/"
            onClick={() => setMobileMenuOpen(false)}
            className={`flex min-h-[44px] items-center justify-between py-3 text-xs uppercase tracking-widest transition-colors ${
              isHome ? 'text-bone font-semibold' : 'text-steel hover:text-bone'
            }`}
          >
            <span>Home</span>
            <ArrowRight size={14} className="text-steel/60" />
          </Link>

          <div className="py-1">
            <button
              type="button"
              onClick={() => setMobileProductsExpanded((prev) => !prev)}
              aria-expanded={mobileProductsExpanded}
              className={`flex min-h-[44px] w-full items-center justify-between py-2.5 text-xs uppercase tracking-widest transition-colors ${
                isProducts ? 'text-bone font-semibold' : 'text-steel hover:text-bone'
              }`}
            >
              <span>Categories</span>
              <ChevronDown
                size={15}
                className={`transition-transform duration-200 ${
                  mobileProductsExpanded ? 'rotate-180 text-bone' : 'text-steel/60'
                }`}
              />
            </button>

            {mobileProductsExpanded && (
              <div className="mt-1 flex flex-col border-l border-steel/25 pl-4">
                {PRODUCT_NAV_ITEMS.map((item) => {
                  const active = item.match(location);
                  return (
                    <Link
                      key={item.label}
                      to={item.to}
                      onClick={() => setMobileMenuOpen(false)}
                      className={`flex min-h-[44px] items-center justify-between py-2 text-xs uppercase tracking-widest transition-colors ${
                        active ? 'text-bone font-semibold' : 'text-steel/85 hover:text-bone'
                      }`}
                    >
                      <span className="inline-flex items-center gap-2">
                        {item.label}
                        {item.badge && (
                          <span className="border border-accent/80 bg-accent px-1.5 py-0.5 text-[8px] font-semibold leading-none text-bone">
                            {item.badge}
                          </span>
                        )}
                        {item.soon && (
                          <span className="border border-red-400/50 bg-[#9B0000] px-1.5 py-0.5 text-[8px] font-bold leading-none text-bone">
                            COMING SOON
                          </span>
                        )}
                      </span>
                      <ArrowRight size={12} className="text-steel/50" />
                    </Link>
                  );
                })}
              </div>
            )}
          </div>

          <Link
            to="/about"
            onClick={() => setMobileMenuOpen(false)}
            className={`flex min-h-[44px] items-center justify-between py-3 text-xs uppercase tracking-widest transition-colors ${
              isAbout ? 'text-bone font-semibold' : 'text-steel hover:text-bone'
            }`}
          >
            <span>About</span>
            <ArrowRight size={14} className="text-steel/60" />
          </Link>

          <Link
            to="/contact"
            onClick={() => setMobileMenuOpen(false)}
            className={`flex min-h-[44px] items-center justify-between py-3 text-xs uppercase tracking-widest transition-colors ${
              isContact ? 'text-bone font-semibold' : 'text-steel hover:text-bone'
            }`}
          >
            <span>Contact</span>
            <ArrowRight size={14} className="text-steel/60" />
          </Link>

          <Link
            to="/wishlist"
            onClick={() => setMobileMenuOpen(false)}
            className="flex min-h-[44px] items-center justify-between py-3 text-xs uppercase tracking-widest text-steel hover:text-bone"
          >
            <span>Wishlist ({wishlistCount})</span>
            <ArrowRight size={14} className="text-steel/60" />
          </Link>
        </nav>
      </Drawer>
    </>
  );
}
