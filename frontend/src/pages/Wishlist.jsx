import React from 'react';
import { ArrowRight, Heart, Trash2 } from 'lucide-react';
import { useWishlist } from '../context/WishlistContext';
import ProductCard from '../components/shop/ProductCard';
import Button from '../components/ui/Button';
import SEOHead from '../components/common/SEOHead';

export default function Wishlist() {
  const { wishlistItems, clearWishlist } = useWishlist();

  return (
    <>
      <SEOHead
        fullTitle="Saved Wishlist | Tap Out Accessories"
        description="View your saved Tap Out Accessories rings, chains, bracelets, keychains, and lockets."
        canonicalPath="/wishlist"
        noindex
      />

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col justify-between gap-4 border-b border-steel/20 pb-6 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs uppercase tracking-[0.25em] text-steel">Saved Vault</p>
            <h1 className="mt-1 font-heading text-4xl uppercase tracking-wider text-bone sm:text-5xl">
              Wishlist ({wishlistItems.length})
            </h1>
          </div>
          {wishlistItems.length > 0 && (
            <button
              type="button"
              onClick={clearWishlist}
              className="inline-flex min-h-[44px] items-center gap-1.5 text-xs uppercase tracking-widest text-steel/75 hover:text-red-400 transition-colors"
            >
              <Trash2 size={14} /> Clear All
            </button>
          )}
        </div>

        {wishlistItems.length === 0 ? (
          <div className="flex flex-col items-center justify-center border border-steel/20 bg-charcoal px-6 py-20 text-center">
            <div className="mb-5 flex h-16 w-16 items-center justify-center border border-steel/30 bg-ink text-steel">
              <Heart size={26} />
            </div>
            <h2 className="font-heading text-3xl uppercase tracking-wider text-bone">
              No Saved Hardware Yet
            </h2>
            <p className="mt-2 max-w-md text-sm text-steel/80">
              Tap the heart icon on any chain, bracelet, keychain, locket, or ring to keep
              your top contenders ready for the next drop.
            </p>
            <Button to="/shop" variant="chrome" size="lg" className="mt-7">
              Explore Collection <ArrowRight size={15} />
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3 lg:grid-cols-4">
            {wishlistItems.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </>
  );
}
