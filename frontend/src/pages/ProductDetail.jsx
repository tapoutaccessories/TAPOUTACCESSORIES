import React, { useEffect, useMemo, useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Heart,
  MapPin,
  Ruler,
  Shield,
  ShoppingBag,
  Zap,
} from 'lucide-react';
import { STORE_CONFIG } from '../config/store';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useProducts } from '../context/ProductsContext';
import { PRODUCT_REVIEWS } from '../data/products';
import {
  buildBreadcrumbJsonLd,
  buildProductJsonLd,
  CATEGORY_SEO,
  formatProductDescription,
  formatProductTitle,
  OLD_PRODUCT_SLUGS,
} from '../data/seo';
import { formatCurrency, getDiscountPercent } from '../utils/formatCurrency';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import Modal from '../components/ui/Modal';
import QuantitySelector from '../components/ui/QuantitySelector';
import ProductCard, { RatingStars } from '../components/shop/ProductCard';
import SEOHead from '../components/common/SEOHead';

function Accordion({ items = [], defaultOpenIndex = 0 }) {
  const [openIndex, setOpenIndex] = useState(defaultOpenIndex);
  const toggle = (idx) => setOpenIndex((prev) => (prev === idx ? -1 : idx));

  return (
    <div className="divide-y divide-steel/20 border-y border-steel/20">
      {items.map((item, idx) => {
        const isOpen = openIndex === idx;
        const panelId = `accordion-panel-${idx}`;
        const btnId = `accordion-btn-${idx}`;
        return (
          <div key={item.title}>
            <button
              id={btnId}
              type="button"
              onClick={() => toggle(idx)}
              aria-expanded={isOpen}
              aria-controls={panelId}
              className="flex min-h-[48px] w-full items-center justify-between py-4 text-left text-xs font-semibold uppercase tracking-widest text-bone transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <span>{item.title}</span>
              <ChevronDown
                size={16}
                className={`text-steel transition-transform duration-200 ${
                  isOpen ? 'rotate-180 text-bone' : ''
                }`}
              />
            </button>
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  id={panelId}
                  role="region"
                  aria-labelledby={btnId}
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.22, ease: 'easeOut' }}
                  className="overflow-hidden"
                >
                  <div className="pb-5 text-sm leading-relaxed text-steel">
                    {item.content}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}

export default function ProductDetail() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const { products, fetchProductBySlug } = useProducts();

  const listMatch = useMemo(() => products.find((p) => p.slug === slug), [products, slug]);
  const [fetchedProduct, setFetchedProduct] = useState(null);
  const [checkingRemote, setCheckingRemote] = useState(false);

  // Support brand-new products created via /admin that weren't in the static bundle
  useEffect(() => {
    let active = true;
    if (listMatch || OLD_PRODUCT_SLUGS[slug]) {
      setFetchedProduct(null);
      setCheckingRemote(false);
      return undefined;
    }
    setCheckingRemote(true);
    fetchProductBySlug(slug).then((remote) => {
      if (!active) return;
      setFetchedProduct(remote);
      setCheckingRemote(false);
    });
    return () => {
      active = false;
    };
  }, [slug, listMatch, fetchProductBySlug]);

  const product = listMatch || fetchedProduct;

  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [zoomState, setZoomState] = useState({
    transformOrigin: 'center center',
    zoomed: false,
  });
  const [selectedOption, setSelectedOption] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [pincode, setPincode] = useState('');
  const [deliveryStatus, setDeliveryStatus] = useState(null);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);

  useEffect(() => {
    if (!product) return;
    setActiveImageIdx(0);
    setSelectedOption(product.options?.values?.[0] || product.sizes?.[0] || '');
    setQuantity(1);
    setDeliveryStatus(null);
  }, [product]);

  const relatedProducts = useMemo(() => {
    if (!product) return [];
    const sameCategory = products.filter(
      (p) => p.category === product.category && p.id !== product.id
    );
    const others = products.filter(
      (p) => p.category !== product.category && p.id !== product.id
    );
    return [...sameCategory, ...others].slice(0, 4);
  }, [products, product]);

  if (OLD_PRODUCT_SLUGS[slug]) {
    return <Navigate to={`/product/${OLD_PRODUCT_SLUGS[slug]}`} replace />;
  }

  if (checkingRemote) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3">
        <div className="h-8 w-8 animate-spin border-2 border-steel/30 border-t-bone" />
        <span className="text-[11px] uppercase tracking-[0.25em] text-steel">
          Loading Piece...
        </span>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-24 text-center">
        <SEOHead
          title="Product Not Found"
          description="The requested accessory is no longer available in the Tap Out Accessories catalog."
          noindex
        />
        <h1 className="font-heading text-4xl uppercase tracking-wider text-bone">
          Hardware Not Found
        </h1>
        <p className="mt-3 text-sm text-steel">
          The piece you are looking for may have been retired from the vault.
        </p>
        <Button to="/shop" variant="chrome" className="mt-6">
          Return to Shop
        </Button>
      </div>
    );
  }

  const wishlisted = isInWishlist(product);
  const discount =
    product.discountPercentage || getDiscountPercent(product.price, product.comparePrice);
  const catSeo = CATEGORY_SEO[product.category] || CATEGORY_SEO.all;
  const productSchema = buildProductJsonLd(product);
  const breadcrumbSchema = buildBreadcrumbJsonLd([
    { name: 'Home', path: '/' },
    { name: 'Shop', path: '/shop' },
    { name: catSeo.heading, path: catSeo.path },
    { name: product.name, path: `/product/${product.slug}` },
  ]);

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setZoomState({ transformOrigin: `${x}% ${y}%`, zoomed: true });
  };

  const handleBuyNow = () => {
    if (!product.inStock) return;
    addToCart(product, selectedOption, quantity, { openDrawer: false });
    navigate('/cart');
  };

  const handleCheckPincode = (e) => {
    e.preventDefault();
    const cleaned = pincode.trim();
    if (!/^[1-9][0-9]{5}$/.test(cleaned)) {
      setDeliveryStatus({
        ok: false,
        text: 'Enter a valid 6-digit Indian pincode (e.g., 400001).',
      });
      return;
    }
    const isMetro = ['11', '40', '56', '60', '50', '41', '38', '70'].some((prefix) =>
      cleaned.startsWith(prefix)
    );
    setDeliveryStatus({
      ok: true,
      text: isMetro
        ? `Express 2–3 day delivery available to ${cleaned}. WhatsApp & COD ordering supported.`
        : `Standard 4–5 day insured delivery available to ${cleaned}. WhatsApp & COD ordering supported.`,
    });
  };

  const accordionItems = [
    {
      title: 'Description & Specifications',
      content: (
        <div className="space-y-3">
          <p>{product.description}</p>
          {product.features?.length > 0 && (
            <ul className="list-disc space-y-1.5 pl-5 text-bone/90">
              {product.features.map((feat) => (
                <li key={feat}>{feat}</li>
              ))}
            </ul>
          )}
        </div>
      ),
    },
    {
      title: 'Material & Care',
      content: (
        <div className="space-y-2">
          <p>
            <strong className="text-bone">Composition:</strong> {product.material}. Zero
            lead, zero nickel, 100% hypoallergenic surgical steel core.
          </p>
          <p>
            <strong className="text-bone">Care Protocol:</strong> Safe for water and sweat.
            Rinse with fresh water after ocean or pool exposure and buff dry with a soft
            microfiber cloth to preserve mirror chrome brilliance.
          </p>
        </div>
      ),
    },
    {
      title: 'Shipping & Returns',
      content: (
        <div className="space-y-2">
          <p>
            Orders dispatch within 24 hours from our Himachal Pradesh fulfillment vault in matte-black
            protective hardware cases.
          </p>
          <p>
            Free insured shipping across India on orders at or above{' '}
            {formatCurrency(STORE_CONFIG.freeShippingThreshold)} (
            {formatCurrency(STORE_CONFIG.flatShippingFee)} flat rate below). Easy 7-day size
            exchange or full return on unworn items with tags intact.
          </p>
        </div>
      ),
    },
  ];

  return (
    <>
      <SEOHead
        fullTitle={formatProductTitle(product.name)}
        description={formatProductDescription(product)}
        canonicalPath={`/product/${product.slug}`}
        image={product.images?.[0]}
        type="product"
        jsonLd={[productSchema, breadcrumbSchema]}
      />

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <nav
          aria-label="Breadcrumb"
          className="mb-8 flex flex-wrap items-center gap-2 text-xs uppercase tracking-widest text-steel/75"
        >
          <Link to="/" className="hover:text-bone">
            Home
          </Link>
          <ChevronRight size={13} />
          <Link to="/shop" className="hover:text-bone">
            Shop
          </Link>
          <ChevronRight size={13} />
          <Link to={catSeo.path} className="hover:text-bone">
            {catSeo.heading}
          </Link>
          <ChevronRight size={13} />
          <span className="text-bone font-medium truncate max-w-[220px] sm:max-w-none">
            {product.name}
          </span>
        </nav>

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Gallery */}
          <div className="lg:col-span-7 flex flex-col-reverse gap-4 sm:flex-row">
            <div className="flex gap-3 sm:flex-col">
              {(product.images || []).map((img, idx) => (
                <button
                  key={`${img}-${idx}`}
                  type="button"
                  onClick={() => setActiveImageIdx(idx)}
                  aria-label={`View image ${idx + 1} of ${product.name}`}
                  className={`relative h-20 w-20 shrink-0 overflow-hidden border transition-all ${
                    activeImageIdx === idx
                      ? 'border-bone shadow-silver-glow'
                      : 'border-steel/20 opacity-65 hover:opacity-100'
                  }`}
                >
                  <img
                    src={img}
                    alt={`${product.name} in ${product.material} — studio view ${idx + 1}`}
                    width="80"
                    height="80"
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>

            <div
              onMouseMove={handleMouseMove}
              onMouseLeave={() =>
                setZoomState({ transformOrigin: 'center center', zoomed: false })
              }
              className="relative aspect-square flex-1 overflow-hidden border border-steel/25 bg-charcoal cursor-crosshair"
            >
              <img
                src={product.images?.[activeImageIdx] || product.images?.[0]}
                alt={`${product.name} crafted from ${product.material} in ${product.color} finish`}
                width="800"
                height="800"
                loading="eager"
                fetchpriority="high"
                decoding="async"
                style={{
                  transformOrigin: zoomState.transformOrigin,
                  transform: zoomState.zoomed ? 'scale(1.65)' : 'scale(1)',
                }}
                className="h-full w-full object-cover transition-transform duration-200 ease-out"
              />
              <div className="pointer-events-none absolute left-4 top-4 flex gap-2">
                {product.inStock ? (
                  product.badge && <Badge>{product.badge}</Badge>
                ) : (
                  <Badge variant="Sold Out">Sold Out</Badge>
                )}
              </div>
              <span className="pointer-events-none absolute bottom-3 right-3 bg-ink/80 px-2.5 py-1 text-[10px] uppercase tracking-widest text-steel/80">
                Hover to Zoom
              </span>
            </div>
          </div>

          {/* Product Details */}
          <div className="lg:col-span-5 space-y-6">
            <div>
              <div className="flex items-center justify-between">
                <span className="text-xs uppercase tracking-[0.25em] text-steel">
                  {product.material}
                </span>
                <span
                  className={`text-[11px] font-semibold uppercase tracking-widest ${
                    product.inStock ? 'text-steel' : 'text-red-400'
                  }`}
                >
                  {product.inStock ? '● In Stock' : '● Out of Stock'}
                </span>
              </div>
              <h1 className="mt-2 font-heading text-3xl uppercase tracking-wider text-bone sm:text-4xl">
                {product.name}
              </h1>
              <div className="mt-3 flex items-center gap-3">
                <RatingStars value={product.rating} showValue />
                <a
                  href="#reviews"
                  className="text-xs text-steel underline underline-offset-4 hover:text-bone"
                >
                  {product.reviewCount} Verified Reviews
                </a>
              </div>
            </div>

            <div className="flex items-baseline gap-3 border-y border-steel/20 py-4">
              <span className="text-3xl font-bold text-bone">
                {formatCurrency(product.price)}
              </span>
              {product.comparePrice && (
                <span className="text-base text-steel/55 line-through">
                  {formatCurrency(product.comparePrice)}
                </span>
              )}
              {discount > 0 && (
                <span className="border border-steel/45 bg-charcoal-light px-2.5 py-1 text-xs font-semibold uppercase tracking-wider text-bone">
                  Save {discount}%
                </span>
              )}
              <span className="ml-auto text-[11px] uppercase tracking-wider text-steel/70">
                Incl. of all taxes
              </span>
            </div>

            <p className="text-sm leading-relaxed text-steel">{product.description}</p>

            <div className="border border-steel/15 bg-charcoal/70 p-4 space-y-2.5">
              <h2 className="text-xs font-semibold uppercase tracking-widest text-bone">
                Key Highlights
              </h2>
              {product.features?.length > 0 && (
                <ul className="list-disc space-y-1 pl-5 text-xs leading-relaxed text-steel/90">
                  {product.features.map((feat) => (
                    <li key={feat}>{feat}</li>
                  ))}
                </ul>
              )}
              <dl className="grid grid-cols-2 gap-2 border-t border-steel/15 pt-2.5 text-xs">
                <div>
                  <dt className="text-steel/70 uppercase tracking-wider text-[10px]">
                    Material
                  </dt>
                  <dd className="text-bone font-medium">{product.material}</dd>
                </div>
                <div>
                  <dt className="text-steel/70 uppercase tracking-wider text-[10px]">
                    Finish
                  </dt>
                  <dd className="text-bone font-medium">{product.color}</dd>
                </div>
              </dl>
            </div>

            {product.options?.values?.length > 0 && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-widest text-bone">
                    Select {product.options.label}:{' '}
                    <strong className="text-steel">{selectedOption}</strong>
                  </span>
                  <button
                    type="button"
                    onClick={() => setSizeGuideOpen(true)}
                    className="inline-flex min-h-[44px] items-center gap-1.5 px-2 text-xs uppercase tracking-wider text-accent hover:text-bone transition-colors"
                  >
                    <Ruler size={13} /> Size Guide
                  </button>
                </div>
                <div className="flex flex-wrap gap-2.5">
                  {product.options.values.map((val) => {
                    const active = selectedOption === val;
                    return (
                      <button
                        key={val}
                        type="button"
                        onClick={() => setSelectedOption(val)}
                        aria-pressed={active}
                        className={`min-h-[44px] min-w-[64px] border px-4 py-2.5 text-xs font-semibold uppercase tracking-widest transition-all ${
                          active
                            ? 'border-bone bg-bone text-ink shadow-silver-glow'
                            : 'border-steel/30 bg-charcoal text-steel hover:border-bone hover:text-bone'
                        }`}
                      >
                        {val}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="space-y-3 pt-2">
              <div className="flex items-center gap-3">
                <QuantitySelector
                  quantity={quantity}
                  onChange={setQuantity}
                  disabled={!product.inStock}
                />
                <Button
                  type="button"
                  variant="chrome"
                  size="lg"
                  disabled={!product.inStock}
                  onClick={() => addToCart(product, selectedOption, quantity)}
                  className="flex-1"
                >
                  <ShoppingBag size={16} />
                  {product.inStock ? 'Add to Bag' : 'Out of Stock'}
                </Button>
                <button
                  type="button"
                  onClick={() => toggleWishlist(product)}
                  aria-label={wishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
                  aria-pressed={wishlisted}
                  className="flex h-[48px] w-[48px] shrink-0 items-center justify-center border border-steel/40 bg-charcoal text-steel transition-all hover:border-bone hover:text-bone"
                >
                  <Heart
                    size={18}
                    className={wishlisted ? 'fill-bone text-bone' : ''}
                  />
                </button>
              </div>
              {product.inStock && (
                <Button
                  type="button"
                  variant="outline"
                  size="lg"
                  onClick={handleBuyNow}
                  className="w-full border-bone/60"
                >
                  <Zap size={15} /> Buy It Now via WhatsApp
                </Button>
              )}
            </div>

            <div className="border border-steel/20 bg-charcoal p-4 space-y-3">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-bone">
                <MapPin size={14} className="text-steel" />
                Check Delivery Availability
              </div>
              <form onSubmit={handleCheckPincode} className="flex gap-2">
                <label htmlFor="pincode-input" className="sr-only">
                  Enter 6-digit pincode
                </label>
                <input
                  id="pincode-input"
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value.replace(/\D/g, ''))}
                  placeholder="Enter 6-digit Pincode"
                  className="flex-1 rounded-none border border-steel/30 bg-ink px-3.5 py-2 text-xs tracking-wider text-bone placeholder:text-steel/45 focus:border-accent focus:outline-none"
                />
                <Button type="submit" variant="dark" size="sm">
                  Check
                </Button>
              </form>
              {deliveryStatus && (
                <p
                  className={`flex items-center gap-2 text-xs ${
                    deliveryStatus.ok ? 'text-bone' : 'text-red-400'
                  }`}
                >
                  {deliveryStatus.ok && (
                    <CheckCircle2 size={14} className="text-steel shrink-0" />
                  )}
                  <span>{deliveryStatus.text}</span>
                </p>
              )}
              <div className="flex items-center gap-2 border-t border-steel/15 pt-2.5 text-[11px] text-steel/80">
                <Shield size={14} className="text-steel shrink-0" />
                <span>
                  Free shipping on orders {formatCurrency(STORE_CONFIG.freeShippingThreshold)}+
                  • Lifetime Anti-Tarnish Guarantee
                </span>
              </div>
            </div>

            <Accordion items={accordionItems} defaultOpenIndex={0} />
          </div>
        </div>

        {/* Customer Reviews */}
        <section id="reviews" className="mt-20 border-t border-steel/20 pt-14">
          <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs uppercase tracking-[0.25em] text-steel">Field Reports</p>
              <h2 className="mt-1 font-heading text-3xl uppercase tracking-wider text-bone">
                Customer Reviews ({product.reviewCount})
              </h2>
            </div>
            <div className="flex items-center gap-3 border border-steel/25 bg-charcoal px-4 py-2.5">
              <span className="font-heading text-2xl text-bone">{product.rating}</span>
              <RatingStars value={product.rating} />
              <span className="text-xs text-steel/75">
                Based on {product.reviewCount} ratings
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {PRODUCT_REVIEWS.map((rev) => (
              <article
                key={rev.id}
                className="border border-steel/20 bg-charcoal p-6 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <RatingStars value={rev.rating} />
                  <span className="text-[11px] text-steel/65">{rev.date}</span>
                </div>
                <h3 className="text-sm font-semibold uppercase tracking-wider text-bone">
                  {rev.title}
                </h3>
                <p className="text-sm leading-relaxed text-steel">{rev.body}</p>
                <div className="border-t border-steel/15 pt-3 text-xs text-bone">
                  {rev.author}{' '}
                  {rev.verified && (
                    <span className="ml-2 text-[10px] uppercase tracking-widest text-steel">
                      ✓ Verified Buyer
                    </span>
                  )}
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Related Products */}
        <section className="mt-20 border-t border-steel/20 pt-14">
          <div className="mb-8 flex items-end justify-between">
            <div>
              <p className="text-xs uppercase tracking-[0.25em] text-steel">
                Complete The Stack
              </p>
              <h2 className="mt-1 font-heading text-3xl uppercase tracking-wider text-bone">
                You May Also Like
              </h2>
            </div>
            <Link
              to="/shop"
              className="text-xs uppercase tracking-widest text-steel hover:text-bone"
            >
              View All →
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
            {relatedProducts.map((rel) => (
              <ProductCard key={rel.id} product={rel} />
            ))}
          </div>
        </section>
      </div>

      {/* Size Guide Modal */}
      <Modal
        isOpen={sizeGuideOpen}
        onClose={() => setSizeGuideOpen(false)}
        title={
          product.category === 'rings'
            ? 'Ring Size Guide (US / India)'
            : product.category === 'bracelets'
              ? 'Bracelet Wrist Size Guide'
              : product.category === 'keychains'
                ? 'Keychain Hardware Specifications'
                : 'Chain & Locket Length Guide'
        }
      >
        {product.category === 'rings' ? (
          <div className="space-y-4 text-xs text-steel">
            <p>Wrap a thin strip of paper snug around the base of your finger and measure in mm:</p>
            <table className="w-full border-collapse border border-steel/25 text-left">
              <thead>
                <tr className="bg-ink text-bone uppercase tracking-wider">
                  <th className="border border-steel/25 p-2.5">Size</th>
                  <th className="border border-steel/25 p-2.5">Letter Equiv.</th>
                  <th className="border border-steel/25 p-2.5">Inside Diameter</th>
                  <th className="border border-steel/25 p-2.5">Circumference</th>
                </tr>
              </thead>
              <tbody>
                {[
                  ['7', 'S', '17.3 mm', '54.4 mm'],
                  ['8', 'S / M', '18.1 mm', '57.0 mm'],
                  ['9', 'M', '18.9 mm', '59.5 mm'],
                  ['10', 'L', '19.8 mm', '62.1 mm'],
                  ['11', 'L / XL', '20.6 mm', '64.6 mm'],
                  ['12', 'XL', '21.4 mm', '67.2 mm'],
                ].map(([sz, eq, diam, circ]) => (
                  <tr key={sz}>
                    <td className="border border-steel/20 p-2.5 font-semibold text-bone">
                      {sz}
                    </td>
                    <td className="border border-steel/20 p-2.5 text-bone">{eq}</td>
                    <td className="border border-steel/20 p-2.5">{diam}</td>
                    <td className="border border-steel/20 p-2.5">{circ}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : product.category === 'bracelets' ? (
          <div className="space-y-3 text-xs text-steel">
            <p>Measure snugly around your wrist bone and add 0.5 in for a comfortable drape:</p>
            <ul className="space-y-2 border border-steel/20 bg-ink p-4">
              <li>
                <strong className="text-bone">7.5 in (19 cm):</strong> Tailored fit for slim
                to average wrists (6.5&quot;–7.0&quot; wrist).
              </li>
              <li>
                <strong className="text-bone">8 in (20.3 cm):</strong> Our most popular
                standard streetwear drape (7.0&quot;–7.5&quot; wrist).
              </li>
              <li>
                <strong className="text-bone">8.5 in (21.6 cm):</strong> Relaxed oversized
                drape or wider wrists (7.5&quot;–8.0&quot; wrist).
              </li>
            </ul>
          </div>
        ) : product.category === 'keychains' ? (
          <div className="space-y-3 text-xs text-steel">
            <p>Precision-cast 316L stainless steel hardware engineered for everyday carry:</p>
            <ul className="space-y-2 border border-steel/20 bg-ink p-4">
              <li>
                <strong className="text-bone">Total Drop Length:</strong> Approx. 95–110 mm
                including spring clasp and split ring.
              </li>
              <li>
                <strong className="text-bone">Attachment:</strong> Fits standard denim belt
                loops, tote D-rings, and key fobs.
              </li>
              <li>
                <strong className="text-bone">Finish Care:</strong> Wipe with a microfiber
                cloth to maintain high-contrast chrome shine.
              </li>
            </ul>
          </div>
        ) : (
          <div className="space-y-3 text-xs text-steel">
            <p>Choose your drop depending on how you layer over crewnecks and hoodies:</p>
            <ul className="space-y-2 border border-steel/20 bg-ink p-4">
              <li>
                <strong className="text-bone">18 in (45 cm):</strong> Sits high on the
                collarbone — sharp choker-level fit under open collars.
              </li>
              <li>
                <strong className="text-bone">20 in (50 cm):</strong> Our #1 everyday
                length — rests clean just below the crew-neck rib.
              </li>
              <li>
                <strong className="text-bone">22 in (55 cm):</strong> Relaxed upper-chest
                hang — ideal for pendants and dual-chain stacking.
              </li>
              <li>
                <strong className="text-bone">24 in (60 cm):</strong> Bold mid-chest
                statement drop over heavyweight oversized tees.
              </li>
            </ul>
          </div>
        )}
      </Modal>
    </>
  );
}
