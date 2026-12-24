import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Heart, ShoppingBag, Star } from 'lucide-react';
import Badge from '../ui/Badge';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { formatCurrency, getDiscountPercent } from '../../utils/formatCurrency';

export function RatingStars({ value = 0, count, showValue = false, size = 14 }) {
  const rounded = Math.round(value);
  return (
    <div
      className="inline-flex items-center gap-1.5"
      aria-label={`Rated ${value} out of 5 stars`}
    >
      <div className="flex items-center gap-0.5">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            size={size}
            className={
              star <= rounded
                ? 'fill-steel text-steel'
                : 'fill-transparent text-steel/30'
            }
          />
        ))}
      </div>
      {showValue && (
        <span className="text-xs font-medium text-bone">{Number(value).toFixed(1)}</span>
      )}
      {typeof count === 'number' && (
        <span className="text-xs text-steel/75">({count})</span>
      )}
    </div>
  );
}

export default function ProductCard({ product }) {
  const { addToCart } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const [hoverImageMounted, setHoverImageMounted] = useState(false);

  const wishlisted = isInWishlist(product);
  const discount =
    product.discountPercentage || getDiscountPercent(product.price, product.comparePrice);
  const defaultOption = product.options?.values?.[0] || product.sizes?.[0] || 'Standard';

  const handleQuickAdd = (e) => {
    e.preventDefault();
    if (!product.inStock) return;
    addToCart(product, defaultOption, 1);
  };

  return (
    <motion.article
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.32, ease: 'easeOut' }}
      onMouseEnter={() => {
        if (product.images?.[1] && !hoverImageMounted) {
          setHoverImageMounted(true);
        }
      }}
      className="group relative flex flex-col border border-steel/20 bg-charcoal transition-all duration-300 hover:border-steel/60 hover:shadow-silver-glow"
    >
      <div className="relative aspect-square w-full overflow-hidden bg-ink">
        <Link
          to={`/product/${product.slug}`}
          className="block h-full w-full focus-visible:outline-none"
          aria-label={`View ${product.name}`}
        >
          <img
            src={product.images?.[0]}
            alt={`${product.name} in ${product.material} (${product.color} finish)`}
            width="640"
            height="640"
            loading="lazy"
            decoding="async"
            className={`h-full w-full object-cover transition-all duration-500 ${
              hoverImageMounted && product.images?.[1]
                ? 'group-hover:opacity-0'
                : 'group-hover:scale-105'
            } ${product.inStock ? '' : 'opacity-60 grayscale'}`}
          />
          {hoverImageMounted && product.images?.[1] && (
            <img
              src={product.images[1]}
              alt={`${product.name} close-up angle in ${product.material}`}
              width="640"
              height="640"
              loading="lazy"
              decoding="async"
              className="absolute inset-0 h-full w-full object-cover opacity-0 transition-all duration-500 group-hover:scale-105 group-hover:opacity-100"
            />
          )}
        </Link>

        <div className="pointer-events-none absolute left-3 top-3 flex flex-col gap-1.5">
          {product.inStock ? (
            product.badge && <Badge>{product.badge}</Badge>
          ) : (
            <Badge variant="Sold Out">Sold Out</Badge>
          )}
        </div>

        <button
          type="button"
          onClick={() => toggleWishlist(product)}
          aria-label={
            wishlisted
              ? `Remove ${product.name} from wishlist`
              : `Add ${product.name} to wishlist`
          }
          aria-pressed={wishlisted}
          className="absolute right-2.5 top-2.5 flex h-11 w-11 items-center justify-center border border-steel/30 bg-ink/85 text-steel backdrop-blur-sm transition-all hover:border-bone hover:text-bone"
        >
          <Heart
            size={16}
            className={wishlisted ? 'fill-bone text-bone' : 'fill-transparent'}
          />
        </button>
      </div>

      <div className="flex flex-1 flex-col p-3.5 sm:p-4">
        <div className="mb-1.5 flex items-center justify-between gap-2">
          <span className="text-[10px] uppercase tracking-widest text-steel/70">
            {product.category}
          </span>
          <RatingStars value={product.rating} count={product.reviewCount} size={12} />
        </div>

        <Link
          to={`/product/${product.slug}`}
          className="line-clamp-2 text-sm font-medium text-bone transition-colors group-hover:text-white"
        >
          {product.name}
        </Link>

        <div className="mt-2.5 flex flex-wrap items-baseline gap-2">
          <span className="text-base font-semibold text-bone">
            {formatCurrency(product.price)}
          </span>
          {product.comparePrice && (
            <span className="text-xs text-steel/55 line-through">
              {formatCurrency(product.comparePrice)}
            </span>
          )}
          {discount > 0 && (
            <span className="text-[11px] font-semibold uppercase tracking-wider text-steel">
              {discount}% OFF
            </span>
          )}
        </div>

        <div className="mt-auto pt-4">
          <button
            type="button"
            onClick={handleQuickAdd}
            disabled={!product.inStock}
            className={`flex min-h-[44px] w-full items-center justify-center gap-2 border py-2.5 text-[11px] font-semibold uppercase tracking-widest transition-all duration-200 ${
              product.inStock
                ? 'border-steel/40 bg-ink text-bone hover:border-bone hover:bg-chrome hover:text-ink'
                : 'cursor-not-allowed border-steel/15 bg-ink/50 text-steel/45'
            }`}
          >
            <ShoppingBag size={14} />
            {product.inStock ? `Quick Add (${defaultOption})` : 'Sold Out'}
          </button>
        </div>
      </div>
    </motion.article>
  );
}
