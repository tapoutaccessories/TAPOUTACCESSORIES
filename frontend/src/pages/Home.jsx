import React, { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  Droplets,
  Quote,
  RefreshCw,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import { STORE_CONFIG } from '../config/store';
import { useProducts } from '../context/ProductsContext';
import { CATEGORY_TILES, TESTIMONIALS } from '../data/products';
import { buildFaqJsonLd, getCategorySummaryRows, HOME_FAQS } from '../data/seo';
import { formatCurrency } from '../utils/formatCurrency';
import ProductCard, { RatingStars } from '../components/shop/ProductCard';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import SEOHead from '../components/common/SEOHead';

const FREE_SHIP_TEXT = formatCurrency(STORE_CONFIG.freeShippingThreshold);

const FEATURES = [
  {
    icon: ShieldCheck,
    title: '316L Stainless Steel',
    desc: 'Surgical-grade solid steel core built for serious weight and zero skin irritation.',
  },
  {
    icon: Droplets,
    title: 'Tarnish & Water Resistant',
    desc: 'Engineered to survive sweat, monsoon humidity, and daily showers without fading.',
  },
  {
    icon: Truck,
    title: `Free Shipping ${FREE_SHIP_TEXT}+`,
    desc: `Fast insured dispatch across India at zero extra delivery cost at or above ${FREE_SHIP_TEXT}.`,
  },
  {
    icon: RefreshCw,
    title: '7-Day Easy Returns',
    desc: 'Hassle-free size swaps or returns within 7 days of doorstep delivery.',
  },
];

export default function Home() {
  const { products } = useProducts();
  const carouselRef = useRef(null);
  const [activeFaq, setActiveFaq] = useState(null);

  const bestSellers = useMemo(
    () => products.filter((p) => p.badge === 'Best Seller'),
    [products]
  );

  const newArrivals = useMemo(
    () => [...products.filter((p) => p.isNew)].reverse(),
    [products]
  );

  const categoryTiles = useMemo(
    () =>
      CATEGORY_TILES.map((tile) => {
        if (tile.comingSoon) return tile;
        const count = products.filter((p) => p.category === tile.slug).length;
        return {
          ...tile,
          countLabel: count > 0 ? `${count} ${count === 1 ? 'Style' : 'Styles'}` : tile.countLabel,
        };
      }),
    [products]
  );

  const summaryRows = useMemo(() => getCategorySummaryRows(products), [products]);
  const faqSchema = useMemo(() => buildFaqJsonLd(HOME_FAQS), []);

  const scrollCarousel = (dir) => {
    if (!carouselRef.current) return;
    const step = carouselRef.current.clientWidth * 0.78;
    carouselRef.current.scrollBy({
      left: dir === 'next' ? step : -step,
      behavior: 'smooth',
    });
  };

  return (
    <>
      <SEOHead
        fullTitle="316L Steel Chains, Rings & Bracelets | Tap Out Accessories"
        description={`Shop heavyweight 316L stainless steel chains, rings, bracelets, keychains, and photo lockets at Tap Out Accessories. Free shipping in India on orders ${FREE_SHIP_TEXT}+.`}
        canonicalPath="/"
        jsonLd={faqSchema}
      />

      {/* Hero Section */}
      <section className="relative flex min-h-[78vh] w-full items-center overflow-hidden border-b border-steel/20 bg-ink">
        <img
          src="/images/brand/hero-banner.webp"
          alt="Heavyweight 316L stainless steel chains, pendants, bracelets, and signet rings arranged on dark slate stone"
          width="1280"
          height="720"
          loading="eager"
          fetchpriority="high"
          decoding="async"
          className="absolute inset-0 h-full w-full object-cover opacity-65"
        />
        <div
          className="absolute inset-0 bg-gradient-to-r from-ink via-ink/90 to-ink/50"
          aria-hidden="true"
        />
        <div
          className="absolute inset-0 bg-[radial-gradient(circle_at_70%_35%,rgba(192,192,192,0.14),transparent_55%)]"
          aria-hidden="true"
        />
        <div className="relative z-10 mx-auto w-full max-w-7xl px-4 py-20 sm:px-6 sm:py-24 lg:px-8">
          <div className="max-w-3xl">
            <span className="inline-block border border-steel/60 bg-ink/85 px-3.5 py-1.5 text-xs font-medium uppercase tracking-[0.22em] text-bone backdrop-blur-sm">
              316L Surgical Grade Hardware
            </span>
            <h1 className="mt-6 font-heading text-5xl uppercase tracking-[0.06em] text-bone sm:text-7xl lg:text-8xl leading-[0.95]">
              TAP OUT{' '}
              <span className="bg-chrome bg-clip-text text-transparent">ACCESSORIES</span>
            </h1>
            <p className="mt-3 font-script text-4xl text-bone sm:text-5xl drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)]">
              Elevate Your Style
            </p>
            <p className="mt-5 text-sm sm:text-base font-medium uppercase tracking-[0.18em] sm:tracking-[0.24em] text-bone/95">
              Rings • Bracelets • Keychains • Chains • Tattoos (Coming Soon)
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-4">
              <Button
                to="/shop"
                variant="outline"
                size="lg"
                className="border-bone bg-ink/70 px-8"
              >
                SHOP NOW <span aria-hidden="true">→</span>
              </Button>
              <Button to="/chains" variant="dark" size="lg">
                Explore Chains
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Shop By Category */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
        <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs uppercase tracking-[0.25em] text-steel">Core Divisions</p>
            <h2 className="mt-2 font-heading text-3xl uppercase tracking-wider text-bone sm:text-4xl">
              Shop By Category
            </h2>
          </div>
          <Link
            to="/shop"
            className="inline-flex min-h-[44px] items-center gap-2 text-xs uppercase tracking-widest text-steel transition-colors hover:text-bone"
          >
            View Complete Catalog <ArrowRight size={14} />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {categoryTiles.map((cat, idx) => (
            <motion.div
              key={cat.slug}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: idx * 0.08 }}
            >
              <Link
                to={`/${cat.slug}`}
                className={`group relative block aspect-[4/5] w-full overflow-hidden border bg-charcoal transition-all duration-300 hover:shadow-silver-glow-strong ${
                  cat.comingSoon
                    ? 'border-[#9B0000]/70 hover:border-red-400'
                    : 'border-steel/25 hover:border-bone'
                }`}
              >
                <img
                  src={cat.image}
                  alt={`${cat.title} collection — ${cat.subtitle}`}
                  width="540"
                  height="675"
                  loading="lazy"
                  decoding="async"
                  className={`h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105 ${
                    cat.comingSoon ? 'opacity-80' : ''
                  }`}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/40 to-transparent" />
                {cat.badge && (
                  <div className="absolute left-4 top-4 z-10">
                    <Badge variant={cat.badge}>{cat.badge}</Badge>
                  </div>
                )}
                <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8">
                  <span
                    className={`text-[10px] uppercase tracking-[0.25em] ${
                      cat.comingSoon ? 'font-semibold text-red-400' : 'text-steel'
                    }`}
                  >
                    {cat.countLabel}
                  </span>
                  <h3 className="mt-1 font-heading text-3xl uppercase tracking-wider text-bone">
                    {cat.title}
                  </h3>
                  <p className="mt-1 text-xs text-steel/85">{cat.subtitle}</p>
                  <span className="mt-4 inline-flex items-center gap-2 border-b border-bone/70 pb-1 text-[11px] font-semibold uppercase tracking-widest text-bone transition-transform group-hover:translate-x-1">
                    {cat.comingSoon ? 'Coming Soon — Notify Me' : `Explore ${cat.title}`}{' '}
                    <ArrowRight size={13} />
                  </span>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Best Sellers */}
      <section className="border-t border-steel/15 bg-charcoal/50 py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs uppercase tracking-[0.25em] text-steel">Most Demanded</p>
              <h2 className="mt-2 font-heading text-3xl uppercase tracking-wider text-bone sm:text-4xl">
                Best Sellers
              </h2>
            </div>
            <Button to="/shop" variant="outline" size="sm">
              Shop All Best Sellers
            </Button>
          </div>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {bestSellers.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* Brand Creed */}
      <section className="relative overflow-hidden border-y border-steel/25 bg-ink py-20 sm:py-28">
        <div
          className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(192,192,192,0.14),transparent_65%)]"
          aria-hidden="true"
        />
        <div className="relative mx-auto max-w-4xl px-4 text-center sm:px-6">
          <p className="text-xs uppercase tracking-[0.3em] text-steel">The Tap Out Creed</p>
          <motion.h2
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.45 }}
            className="mt-4 font-heading text-4xl uppercase tracking-wider text-bone sm:text-6xl leading-tight"
          >
            “Built for those who never back down.”
          </motion.h2>
          <p className="mx-auto mt-5 max-w-2xl text-sm sm:text-base leading-relaxed text-steel/85">
            No hollow links. No brass cores that stain your skin green after one humid night.
            Every piece is milled from solid 316L stainless steel to carry uncompromising
            presence day after day.
          </p>
          <div className="mt-8 flex justify-center">
            <Button to="/about" variant="chrome" size="lg">
              Read Our Story <ArrowRight size={15} />
            </Button>
          </div>
        </div>
      </section>

      {/* New Arrivals */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
        <div className="mb-8 flex items-end justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.25em] text-steel">
              Fresh Off The Bench
            </p>
            <h2 className="mt-2 font-heading text-3xl uppercase tracking-wider text-bone sm:text-4xl">
              New Arrivals
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => scrollCarousel('prev')}
              aria-label="Scroll new arrivals left"
              className="flex h-11 w-11 items-center justify-center border border-steel/35 bg-charcoal text-steel transition-colors hover:border-bone hover:text-bone"
            >
              <ArrowLeft size={16} />
            </button>
            <button
              type="button"
              onClick={() => scrollCarousel('next')}
              aria-label="Scroll new arrivals right"
              className="flex h-11 w-11 items-center justify-center border border-steel/35 bg-charcoal text-steel transition-colors hover:border-bone hover:text-bone"
            >
              <ArrowRight size={16} />
            </button>
          </div>
        </div>

        <div
          ref={carouselRef}
          className="no-scrollbar flex snap-x snap-mandatory gap-5 overflow-x-auto pb-4"
        >
          {newArrivals.map((product) => (
            <div
              key={product.id}
              className="w-[78%] shrink-0 snap-start sm:w-[46%] lg:w-[31%]"
            >
              <ProductCard product={product} />
            </div>
          ))}
        </div>
      </section>

      {/* Features Strip */}
      <section className="border-y border-steel/20 bg-charcoal py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {FEATURES.map((feat) => {
              const Icon = feat.icon;
              return (
                <div
                  key={feat.title}
                  className="flex items-start gap-4 border border-steel/15 bg-ink p-5 transition-colors hover:border-steel/45"
                >
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center border border-steel/35 bg-charcoal text-bone">
                    <Icon size={20} />
                  </div>
                  <div>
                    <h3 className="font-heading text-lg uppercase tracking-wider text-bone">
                      {feat.title}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-steel/80">{feat.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Material Guide & Category Comparison Table */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 space-y-8">
        <div className="grid grid-cols-1 gap-8 border border-steel/20 bg-charcoal/70 p-6 sm:p-10 lg:grid-cols-2">
          <div className="space-y-4">
            <p className="text-xs uppercase tracking-[0.25em] text-steel">Material Guide</p>
            <h2 className="font-heading text-2xl uppercase tracking-wider text-bone sm:text-3xl">
              Why 316L Stainless Steel &amp; PVD Matter
            </h2>
            <p className="text-sm leading-relaxed text-steel/90">
              Every chain, signet ring, bracelet, keychain, and photo locket at Tap Out
              Accessories starts with solid 316L stainless steel rather than hollow brass or
              zinc alloy.
            </p>
            <ul className="list-disc space-y-2 pl-5 text-sm text-bone/90">
              <li>Solid 316L surgical-grade steel cores resist sweat, rain, and daily wear.</li>
              <li>
                5x vacuum PVD 18K gold and matte black coatings resist flaking and skin stains.
              </li>
              <li>Hypoallergenic nickel-free finishes engineered for 24/7 streetwear rotation.</li>
              <li>
                Free insured shipping across India on orders {FREE_SHIP_TEXT}+ ({formatCurrency(STORE_CONFIG.flatShippingFee)}{' '}
                flat below) with 7-day returns and exchanges.
              </li>
            </ul>
          </div>

          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs uppercase tracking-[0.25em] text-steel">
                Catalog At A Glance
              </p>
              <span className="text-[11px] uppercase tracking-wider text-steel/75">
                Updated{' '}
                <time dateTime={STORE_CONFIG.lastUpdatedIso} className="text-bone">
                  {STORE_CONFIG.lastUpdatedDisplay}
                </time>
              </span>
            </div>
            <h2 className="font-heading text-2xl uppercase tracking-wider text-bone sm:text-3xl">
              Categories, Pricing &amp; Sizing Overview
            </h2>
            <div className="overflow-x-auto border border-steel/20 bg-ink">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-steel/25 bg-charcoal text-bone uppercase tracking-wider">
                    <th className="p-3">Category</th>
                    <th className="p-3">Price Range</th>
                    <th className="p-3">Sizing</th>
                    <th className="p-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-steel/15 text-steel">
                  {summaryRows.map((row) => (
                    <tr key={row.slug}>
                      <td className="p-3 font-semibold text-bone">
                        <Link
                          to={row.path}
                          className="hover:underline underline-offset-4"
                        >
                          {row.name}
                        </Link>
                      </td>
                      <td className="p-3 text-bone/90">{row.priceRange}</td>
                      <td className="p-3">{row.sizing}</td>
                      <td className="p-3">
                        <span
                          className={
                            row.status === 'Coming Soon'
                              ? 'font-semibold text-red-400'
                              : 'text-steel'
                          }
                        >
                          {row.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      {/* Homepage FAQ Section */}
      <section className="border-t border-steel/15 bg-charcoal/35 py-16 sm:py-20">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 text-center">
            <p className="text-xs uppercase tracking-[0.25em] text-steel">Quick Answers</p>
            <h2 className="mt-2 font-heading text-3xl uppercase tracking-wider text-bone sm:text-4xl">
              Frequently Asked Questions
            </h2>
          </div>
          <div
            className="flex flex-col space-y-3"
            onMouseLeave={() => setActiveFaq(null)}
          >
            {HOME_FAQS.map((faq, idx) => {
              const isOpen = activeFaq === idx;
              const panelId = `home-faq-panel-${idx}`;
              const btnId = `home-faq-btn-${idx}`;
              return (
                <article
                  key={faq.question}
                  onMouseEnter={() => setActiveFaq(idx)}
                  className={`border bg-charcoal transition-all duration-300 ${
                    isOpen
                      ? 'border-steel/60 shadow-silver-glow'
                      : 'border-steel/20 hover:border-steel/50'
                  }`}
                >
                  <h3>
                    <button
                      id={btnId}
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => setActiveFaq((prev) => (prev === idx ? null : idx))}
                      onFocus={() => setActiveFaq(idx)}
                      className="flex min-h-[56px] w-full items-center justify-between gap-4 px-5 py-4 sm:px-6 text-left text-xs sm:text-sm font-semibold uppercase tracking-wider text-bone transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                    >
                      <span>{faq.question}</span>
                      <ChevronDown
                        size={17}
                        className={`shrink-0 transition-transform duration-300 ${
                          isOpen ? 'rotate-180 text-bone' : 'text-steel/70'
                        }`}
                      />
                    </button>
                  </h3>
                  <div
                    id={panelId}
                    role="region"
                    aria-labelledby={btnId}
                    className={`grid transition-all duration-300 ease-out ${
                      isOpen
                        ? 'grid-rows-[1fr] opacity-100'
                        : 'grid-rows-[0fr] opacity-0'
                    }`}
                  >
                    <div className="overflow-hidden">
                      <p className="border-t border-steel/15 px-5 py-4 sm:px-6 text-sm leading-relaxed text-steel/90">
                        {faq.answer}
                      </p>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
        <div className="mb-12 text-center">
          <p className="text-xs uppercase tracking-[0.25em] text-steel">
            Verified Street Checks
          </p>
          <h2 className="mt-2 font-heading text-3xl uppercase tracking-wider text-bone sm:text-4xl">
            Worn By The Unbreakable
          </h2>
        </div>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {TESTIMONIALS.map((review) => (
            <motion.blockquote
              key={review.id}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.35 }}
              className="flex flex-col justify-between border border-steel/20 bg-charcoal p-6 sm:p-7"
            >
              <div>
                <div className="flex items-center justify-between">
                  <RatingStars value={review.rating} />
                  <Quote size={20} className="text-steel/30" />
                </div>
                <p className="mt-4 text-sm leading-relaxed text-bone/90">
                  “{review.quote}”
                </p>
              </div>
              <footer className="mt-6 border-t border-steel/15 pt-4">
                <p className="text-xs font-semibold uppercase tracking-widest text-bone">
                  {review.name} <span className="text-steel/60">— {review.city}</span>
                </p>
                <p className="mt-1 text-[11px] text-steel/75">
                  Verified Buyer • {review.product}
                </p>
              </footer>
            </motion.blockquote>
          ))}
        </div>
      </section>
    </>
  );
}
