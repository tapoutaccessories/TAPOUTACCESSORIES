import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  Bell,
  CheckCircle2,
  ChevronRight,
  Loader2,
  SlidersHorizontal,
  Sparkles,
  X,
} from 'lucide-react';
import { useProducts } from '../context/ProductsContext';
import { apiFetch } from '../utils/api';
import {
  buildBreadcrumbJsonLd,
  CATEGORY_SEO,
  VALID_CATEGORIES,
} from '../data/seo';
import FilterSidebar from '../components/shop/FilterSidebar';
import ProductCard from '../components/shop/ProductCard';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import Drawer from '../components/ui/Drawer';
import SEOHead from '../components/common/SEOHead';

const PAGE_SIZE = 12;

const SORT_OPTIONS = [
  { label: 'Featured', value: 'featured' },
  { label: 'Price: Low to High', value: 'price-asc' },
  { label: 'Price: High to Low', value: 'price-desc' },
  { label: 'Newest', value: 'newest' },
  { label: 'Top Rated', value: 'rating' },
];

export default function Shop({ forcedCategory = null }) {
  const { products } = useProducts();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const maxCatalogPrice = useMemo(() => {
    const highest = Math.max(3000, ...products.map((p) => Number(p.price) || 0));
    return Math.ceil(highest / 500) * 500;
  }, [products]);

  const queryCategory = searchParams.get('category');
  const searchQuery = searchParams.get('q') || '';
  const initialCategory =
    forcedCategory && VALID_CATEGORIES.includes(forcedCategory)
      ? forcedCategory
      : VALID_CATEGORIES.includes(queryCategory)
        ? queryCategory
        : 'all';

  const [filters, setFilters] = useState({
    category: initialCategory,
    maxPrice: maxCatalogPrice,
    materials: [],
    inStockOnly: false,
  });
  const [sortBy, setSortBy] = useState('featured');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  // Tattoos drop alert form state
  const [notifyEmail, setNotifyEmail] = useState('');
  const [notifyLoading, setNotifyLoading] = useState(false);
  const [notifyState, setNotifyState] = useState({ submitted: false, error: '' });

  // Keep maxPrice aligned if newly added live products exceed initial ceiling
  useEffect(() => {
    setFilters((prev) =>
      prev.maxPrice < maxCatalogPrice && prev.maxPrice >= 3000
        ? { ...prev, maxPrice: maxCatalogPrice }
        : prev
    );
  }, [maxCatalogPrice]);

  // Redirect legacy /shop?category=<cat> to clean category route /<cat>
  useEffect(() => {
    if (!forcedCategory && queryCategory && VALID_CATEGORIES.includes(queryCategory)) {
      const nextParams = new URLSearchParams(searchParams);
      nextParams.delete('category');
      const qs = nextParams.toString();
      navigate(`/${queryCategory}${qs ? `?${qs}` : ''}`, { replace: true });
    }
  }, [forcedCategory, queryCategory, searchParams, navigate]);

  useEffect(() => {
    setFilters((prev) =>
      prev.category === initialCategory ? prev : { ...prev, category: initialCategory }
    );
    setVisibleCount(PAGE_SIZE);
  }, [initialCategory]);

  const handleFilterChange = (nextFilters) => {
    setFilters(nextFilters);
    setVisibleCount(PAGE_SIZE);
    if (nextFilters.category !== filters.category) {
      const nextParams = new URLSearchParams(searchParams);
      nextParams.delete('category');
      const qs = nextParams.toString();
      const target =
        nextFilters.category && nextFilters.category !== 'all'
          ? `/${nextFilters.category}`
          : '/shop';
      navigate(`${target}${qs ? `?${qs}` : ''}`, { replace: true });
    }
  };

  const handleReset = () => {
    setFilters({
      category: 'all',
      maxPrice: maxCatalogPrice,
      materials: [],
      inStockOnly: false,
    });
    setSortBy('featured');
    setVisibleCount(PAGE_SIZE);
    navigate('/shop', { replace: true });
  };

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = products.filter((item) => {
      if (filters.category !== 'all' && item.category !== filters.category) return false;
      if (item.price > filters.maxPrice) return false;
      if (filters.inStockOnly && !item.inStock) return false;
      if (
        filters.materials.length > 0 &&
        !filters.materials.some((kw) =>
          item.material.toLowerCase().includes(kw.toLowerCase())
        )
      ) {
        return false;
      }
      if (
        q &&
        !(
          item.name.toLowerCase().includes(q) ||
          item.category.toLowerCase().includes(q) ||
          item.material.toLowerCase().includes(q) ||
          item.color.toLowerCase().includes(q)
        )
      ) {
        return false;
      }
      return true;
    });

    const sorted = [...list];
    switch (sortBy) {
      case 'price-asc':
        sorted.sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        sorted.sort((a, b) => b.price - a.price);
        break;
      case 'newest':
        sorted.sort((a, b) => Number(b.isNew) - Number(a.isNew));
        break;
      case 'rating':
        sorted.sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount);
        break;
      default:
        sorted.sort(
          (a, b) => Number(b.badge === 'Best Seller') - Number(a.badge === 'Best Seller')
        );
        break;
    }
    return sorted;
  }, [products, filters, sortBy, searchQuery]);

  const handleTattooNotify = async (e) => {
    e.preventDefault();
    const cleaned = notifyEmail.trim();
    if (!cleaned || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleaned)) {
      setNotifyState({
        submitted: false,
        error: 'Enter a valid email address for drop alerts.',
      });
      return;
    }

    setNotifyLoading(true);
    setNotifyState({ submitted: false, error: '' });
    try {
      await apiFetch('/api/newsletter', {
        method: 'POST',
        body: { email: cleaned, source: 'tattoos-drop-alert' },
      });
      setNotifyState({ submitted: true, error: '' });
      setNotifyEmail('');
    } catch (err) {
      setNotifyState({
        submitted: false,
        error: err.message || 'Could not save your drop alert right now.',
      });
    } finally {
      setNotifyLoading(false);
    }
  };

  const isTattoos = filters.category === 'tattoos';
  const visibleProducts = filteredProducts.slice(0, visibleCount);
  const hasMore = visibleCount < filteredProducts.length;
  const seo = CATEGORY_SEO[filters.category] || CATEGORY_SEO.all;

  const breadcrumbSchema = buildBreadcrumbJsonLd(
    filters.category === 'all'
      ? [
          { name: 'Home', path: '/' },
          { name: 'Shop', path: '/shop' },
        ]
      : [
          { name: 'Home', path: '/' },
          { name: 'Shop', path: '/shop' },
          { name: seo.heading, path: seo.path },
        ]
  );

  const activeFilterCount =
    (filters.category !== 'all' ? 1 : 0) +
    (filters.maxPrice < maxCatalogPrice ? 1 : 0) +
    filters.materials.length +
    (filters.inStockOnly ? 1 : 0);

  return (
    <>
      <SEOHead
        fullTitle={seo.title}
        description={seo.description}
        canonicalPath={seo.path}
        jsonLd={breadcrumbSchema}
      />

      <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8">
        <nav
          aria-label="Breadcrumb"
          className="mb-6 flex items-center gap-2 text-xs uppercase tracking-widest text-steel/75"
        >
          <Link to="/" className="hover:text-bone transition-colors">
            Home
          </Link>
          <ChevronRight size={13} />
          <Link
            to="/shop"
            className={
              filters.category === 'all' ? 'text-bone font-medium' : 'hover:text-bone'
            }
          >
            Shop
          </Link>
          {filters.category !== 'all' && (
            <>
              <ChevronRight size={13} />
              <span className="text-bone font-medium">{seo.heading}</span>
            </>
          )}
        </nav>

        <div className="mb-8 flex flex-col gap-4 border-b border-steel/20 pb-6 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <h1 className="font-heading text-4xl uppercase tracking-wider text-bone sm:text-5xl">
              {seo.heading}
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-steel/90">{seo.intro}</p>
            <p className="mt-2 text-xs uppercase tracking-widest text-steel/80">
              {isTattoos ? (
                <span className="font-semibold text-red-400">
                  Coming Soon • Temporary &amp; Semi-Permanent Ink Drops
                </span>
              ) : (
                <>
                  Showing {visibleProducts.length} of {filteredProducts.length}{' '}
                  {filteredProducts.length === 1 ? 'piece' : 'pieces'}
                  {searchQuery && (
                    <span>
                      {' '}
                      for “<strong className="text-bone">{searchQuery}</strong>”
                    </span>
                  )}
                </>
              )}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(true)}
              className="inline-flex min-h-[44px] items-center gap-2 border border-steel/35 bg-charcoal px-4 py-2.5 text-xs font-semibold uppercase tracking-widest text-bone transition-colors hover:border-bone lg:hidden"
            >
              <SlidersHorizontal size={14} />
              Filters {activeFilterCount > 0 && `(${activeFilterCount})`}
            </button>

            <div className="flex items-center gap-2">
              <label
                htmlFor="shop-sort"
                className="text-[11px] uppercase tracking-widest text-steel/75"
              >
                Sort:
              </label>
              <select
                id="shop-sort"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="min-h-[44px] rounded-none border border-steel/35 bg-charcoal px-3.5 py-2.5 text-xs uppercase tracking-wider text-bone focus:border-accent focus:outline-none"
              >
                {SORT_OPTIONS.map((opt) => (
                  <option
                    key={opt.value}
                    value={opt.value}
                    className="bg-charcoal text-bone"
                  >
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {searchQuery && (
          <div className="mb-6 flex items-center gap-2">
            <span className="inline-flex items-center gap-2 border border-steel/35 bg-charcoal px-3 py-1.5 text-xs text-bone">
              Search: “{searchQuery}”
              <button
                type="button"
                aria-label="Clear search query"
                onClick={() => {
                  const next = new URLSearchParams(searchParams);
                  next.delete('q');
                  setSearchParams(next);
                }}
                className="text-steel hover:text-bone"
              >
                <X size={13} />
              </button>
            </span>
          </div>
        )}

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <aside className="hidden lg:block lg:col-span-3 xl:col-span-2">
            <div className="sticky top-28 border border-steel/20 bg-charcoal p-5">
              <FilterSidebar
                filters={filters}
                onChange={handleFilterChange}
                onReset={handleReset}
                maxCatalogPrice={maxCatalogPrice}
              />
            </div>
          </aside>

          <div className="lg:col-span-9 xl:col-span-10">
            {isTattoos ? (
              <div className="relative overflow-hidden border border-[#9B0000]/60 bg-charcoal">
                <div className="grid grid-cols-1 lg:grid-cols-12">
                  <div className="relative min-h-[320px] lg:col-span-5">
                    <img
                      src="/images/categories/tattoos.webp"
                      alt="Dark gothic tribal and cyber-sigilism temporary tattoo preview for the upcoming Tap Out Accessories Tattoos Collection"
                      width="720"
                      height="960"
                      decoding="async"
                      className="h-full w-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/25 to-transparent lg:bg-gradient-to-r lg:from-transparent lg:to-charcoal" />
                    <div className="absolute left-5 top-5">
                      <Badge variant="Coming Soon">Coming Soon</Badge>
                    </div>
                  </div>

                  <div className="flex flex-col justify-center p-7 sm:p-10 lg:col-span-7">
                    <div className="inline-flex w-fit items-center gap-2 border border-[#9B0000]/70 bg-[#9B0000]/20 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.25em] text-red-300">
                      <Sparkles size={13} /> New Category Dropping Soon
                    </div>
                    <h2 className="mt-5 font-heading text-4xl uppercase tracking-wider text-bone sm:text-5xl">
                      Tattoos Collection
                    </h2>
                    <p className="mt-2 font-script text-3xl text-steel">
                      Art That Becomes Part Of Your Style
                    </p>
                    <p className="mt-4 max-w-xl text-sm leading-relaxed text-steel/85">
                      Our debut lineup of waterproof dark tribal, cyber-sigilism, and gothic
                      temporary &amp; semi-permanent tattoos is currently in final production.
                      Zero commitment, ultra-sharp ink density, engineered to last up to 14 days.
                    </p>

                    <div className="mt-6 grid grid-cols-1 gap-3 text-xs uppercase tracking-widest text-steel sm:grid-cols-3">
                      <div className="border border-steel/20 bg-ink p-3">
                        <span className="block text-bone font-semibold">Waterproof</span>
                        <span className="mt-0.5 block text-[10px] text-steel/70">
                          Sweat &amp; Shower Proof
                        </span>
                      </div>
                      <div className="border border-steel/20 bg-ink p-3">
                        <span className="block text-bone font-semibold">Skin-Safe Ink</span>
                        <span className="mt-0.5 block text-[10px] text-steel/70">
                          Plant-Based Formula
                        </span>
                      </div>
                      <div className="border border-steel/20 bg-ink p-3">
                        <span className="block text-bone font-semibold">Dark Y2K Art</span>
                        <span className="mt-0.5 block text-[10px] text-steel/70">
                          Original Gothic Drops
                        </span>
                      </div>
                    </div>

                    {notifyState.submitted ? (
                      <div className="mt-7 flex items-center gap-3 border border-steel/45 bg-ink px-5 py-4 text-sm text-bone shadow-silver-glow">
                        <CheckCircle2 size={18} className="shrink-0 text-bone" />
                        <span>
                          You&apos;re on the VIP list. We&apos;ll notify you the moment the
                          Tattoos Collection drops.
                        </span>
                      </div>
                    ) : (
                      <form onSubmit={handleTattooNotify} noValidate className="mt-7 max-w-lg">
                        <label
                          htmlFor="tattoo-notify-email"
                          className="mb-2 block text-[11px] font-semibold uppercase tracking-[0.2em] text-bone"
                        >
                          Get Notified When Tattoos Launch
                        </label>
                        <div className="flex flex-col gap-3 sm:flex-row sm:gap-0">
                          <input
                            id="tattoo-notify-email"
                            type="email"
                            value={notifyEmail}
                            onChange={(e) => {
                              setNotifyEmail(e.target.value);
                              if (notifyState.error) {
                                setNotifyState({ submitted: false, error: '' });
                              }
                            }}
                            placeholder="ENTER YOUR EMAIL FOR DROP ALERT"
                            className="flex-1 rounded-none border border-steel/40 bg-ink px-4 py-3 text-xs tracking-wider text-bone placeholder:text-steel/45 focus:border-bone focus:outline-none"
                          />
                          <Button
                            type="submit"
                            variant="chrome"
                            size="md"
                            disabled={notifyLoading}
                            className="sm:border-l-0"
                          >
                            {notifyLoading ? (
                              <>
                                <Loader2 size={14} className="animate-spin" /> Saving...
                              </>
                            ) : (
                              <>
                                <Bell size={14} /> Notify Me
                              </>
                            )}
                          </Button>
                        </div>
                        {notifyState.error && (
                          <p className="mt-2 text-xs text-red-400">{notifyState.error}</p>
                        )}
                      </form>
                    )}

                    <div className="mt-7 border-t border-steel/15 pt-6">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={handleReset}
                      >
                        Browse Available Hardware →
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            ) : filteredProducts.length === 0 ? (
              <div className="flex flex-col items-center justify-center border border-steel/20 bg-charcoal px-6 py-20 text-center">
                <h2 className="font-heading text-3xl uppercase tracking-wider text-bone">
                  No Hardware Matches Your Filters
                </h2>
                <p className="mt-2 max-w-md text-sm text-steel/80">
                  Try widening your price limit, unchecking stock filters, or resetting your
                  active material selections.
                </p>
                <Button
                  type="button"
                  variant="chrome"
                  onClick={handleReset}
                  className="mt-6"
                >
                  Reset All Filters
                </Button>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3 xl:grid-cols-4">
                  {visibleProducts.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>

                {hasMore && (
                  <div className="mt-12 flex flex-col items-center gap-3 border-t border-steel/15 pt-8">
                    <p className="text-xs uppercase tracking-widest text-steel/75">
                      Showing {visibleProducts.length} of {filteredProducts.length} Products
                    </p>
                    <Button
                      type="button"
                      variant="outline"
                      size="lg"
                      onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                    >
                      Load More Hardware
                    </Button>
                  </div>
                )}
              </>
            )}

            {seo.guideParagraphs?.length > 0 && (
              <section className="mt-14 border-t border-steel/20 pt-10">
                <div className="border border-steel/15 bg-charcoal/60 p-6 sm:p-8 space-y-3">
                  <h2 className="font-heading text-2xl uppercase tracking-wider text-bone">
                    {seo.guideHeading}
                  </h2>
                  {seo.guideParagraphs.map((paragraph, idx) => (
                    <p key={idx} className="text-sm leading-relaxed text-steel/90">
                      {paragraph}
                    </p>
                  ))}
                </div>
              </section>
            )}
          </div>
        </div>
      </div>

      <Drawer
        isOpen={mobileFiltersOpen}
        onClose={() => setMobileFiltersOpen(false)}
        title="Filter Hardware"
        side="left"
        footer={
          <Button
            type="button"
            variant="chrome"
            onClick={() => setMobileFiltersOpen(false)}
            className="w-full"
          >
            Show {filteredProducts.length} Results
          </Button>
        }
      >
        <FilterSidebar
          filters={filters}
          onChange={handleFilterChange}
          onReset={handleReset}
          maxCatalogPrice={maxCatalogPrice}
        />
      </Drawer>
    </>
  );
}
