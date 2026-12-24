import React from 'react';
import { ArrowRight } from 'lucide-react';
import Button from '../components/ui/Button';
import SEOHead from '../components/common/SEOHead';

export default function NotFound() {
  return (
    <>
      <SEOHead
        fullTitle="Page Not Found (404) | Tap Out Accessories"
        description="The page you requested could not be found on Tap Out Accessories."
        noindex
      />
      <div className="mx-auto flex min-h-[65vh] max-w-2xl flex-col items-center justify-center px-4 py-20 text-center">
        <span className="border border-steel/35 bg-charcoal px-3 py-1 text-[11px] uppercase tracking-[0.25em] text-steel">
          Error 404
        </span>
        <h1 className="mt-5 font-heading text-6xl uppercase tracking-wider text-bone sm:text-7xl">
          Dead End
        </h1>
        <p className="mt-3 max-w-md text-sm leading-relaxed text-steel">
          This route does not exist in the TAP OUT ACCESSORIES vault. Head back to the main
          floor or inspect our latest 316L stainless steel drops.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <Button to="/" variant="chrome" size="lg">
            Back to Home
          </Button>
          <Button to="/shop" variant="outline" size="lg">
            Shop Hardware <ArrowRight size={15} />
          </Button>
        </div>
      </div>
    </>
  );
}
