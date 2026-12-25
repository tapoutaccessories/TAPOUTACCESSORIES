import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  Facebook,
  Instagram,
  Loader2,
  Mail,
  MessageCircle,
  Youtube,
} from 'lucide-react';
import Logo from '../common/Logo';
import { STORE_CONFIG } from '../../config/store';
import { apiFetch } from '../../utils/api';

const PAYMENT_BADGES = ['WHATSAPP ORDER', 'UPI', 'VISA', 'MASTERCARD', 'RUPAY', 'COD'];

export default function Footer() {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    const cleaned = email.trim();
    if (!cleaned || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleaned)) {
      setError('Enter a valid email address.');
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      await apiFetch('/api/newsletter', {
        method: 'POST',
        body: { email: cleaned, source: 'footer-newsletter' },
      });
      setSubscribed(true);
      setEmail('');
    } catch (err) {
      setError(err.message || 'Could not subscribe right now. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <footer className="border-t border-steel/20 bg-charcoal text-steel">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-12">
          <div className="lg:col-span-4 space-y-4">
            <Logo idSuffix="footer" />
            <p className="font-script text-2xl text-bone/90">Elevate Your Style</p>
            <p className="text-sm leading-relaxed text-steel/80 max-w-sm">
              Engineered from solid 316L surgical-grade stainless steel. Heavyweight chains,
              precision lockets, and architectural rings built to outlast sweat, rain, and
              routine.
            </p>
            <div className="space-y-2 pt-1 text-xs text-steel/85">
              <a
                href={`mailto:${STORE_CONFIG.contactEmail}`}
                className="flex min-h-[36px] items-center gap-2 hover:text-bone transition-colors"
              >
                <Mail size={14} className="text-steel shrink-0" />
                <span>{STORE_CONFIG.contactEmail}</span>
              </a>
              <a
                href={STORE_CONFIG.whatsappBaseUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-[36px] items-center gap-2 hover:text-bone transition-colors"
              >
                <MessageCircle size={14} className="text-steel shrink-0" />
                <span>WhatsApp: {STORE_CONFIG.contactPhoneDisplay}</span>
              </a>
            </div>
            <div className="flex items-center gap-3 pt-2">
              <a
                href={STORE_CONFIG.socialLinks.instagram}
                target="_blank"
                rel="noreferrer"
                aria-label="TAP OUT ACCESSORIES on Instagram"
                className="flex h-11 w-11 items-center justify-center border border-steel/25 bg-ink text-steel transition-all hover:border-bone hover:text-bone hover:shadow-silver-glow"
              >
                <Instagram size={17} />
              </a>
              <a
                href={STORE_CONFIG.socialLinks.facebook}
                target="_blank"
                rel="noreferrer"
                aria-label="TAP OUT ACCESSORIES on Facebook"
                className="flex h-11 w-11 items-center justify-center border border-steel/25 bg-ink text-steel transition-all hover:border-bone hover:text-bone hover:shadow-silver-glow"
              >
                <Facebook size={17} />
              </a>
              <a
                href={STORE_CONFIG.socialLinks.youtube}
                target="_blank"
                rel="noreferrer"
                aria-label="TAP OUT ACCESSORIES on YouTube"
                className="flex h-11 w-11 items-center justify-center border border-steel/25 bg-ink text-steel transition-all hover:border-bone hover:text-bone hover:shadow-silver-glow"
              >
                <Youtube size={17} />
              </a>
            </div>
          </div>

          <div className="lg:col-span-2 space-y-4">
            <h3 className="font-heading text-lg uppercase tracking-wider text-bone">
              Categories
            </h3>
            <ul className="space-y-1 text-xs uppercase tracking-widest">
              <li>
                <Link
                  to="/shop"
                  className="inline-flex min-h-[44px] items-center hover:text-bone transition-colors"
                >
                  All Hardware
                </Link>
              </li>
              <li>
                <Link
                  to="/rings"
                  className="inline-flex min-h-[44px] items-center hover:text-bone transition-colors"
                >
                  Rings
                </Link>
              </li>
              <li>
                <Link
                  to="/bracelets"
                  className="inline-flex min-h-[44px] items-center hover:text-bone transition-colors"
                >
                  Bracelets
                </Link>
              </li>
              <li>
                <Link
                  to="/keychains"
                  className="inline-flex min-h-[44px] items-center hover:text-bone transition-colors"
                >
                  Keychains
                </Link>
              </li>
              <li>
                <Link
                  to="/chains"
                  className="inline-flex min-h-[44px] items-center hover:text-bone transition-colors"
                >
                  Chains
                </Link>
              </li>
              <li>
                <Link
                  to="/lockets"
                  className="inline-flex min-h-[44px] items-center hover:text-bone transition-colors"
                >
                  Pendants &amp; Lockets
                </Link>
              </li>
              <li>
                <Link
                  to="/tattoos"
                  className="inline-flex min-h-[44px] items-center gap-2 hover:text-bone transition-colors"
                >
                  <span>Tattoos</span>
                  <span className="border border-red-400/50 bg-[#9B0000] px-1.5 py-0.5 text-[9px] font-semibold leading-none text-bone">
                    Soon
                  </span>
                </Link>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-2 space-y-4">
            <h3 className="font-heading text-lg uppercase tracking-wider text-bone">
              Quick Links
            </h3>
            <ul className="space-y-1 text-xs uppercase tracking-widest">
              <li>
                <Link
                  to="/about"
                  className="inline-flex min-h-[44px] items-center hover:text-bone transition-colors"
                >
                  Our Story
                </Link>
              </li>
              <li>
                <Link
                  to="/contact"
                  className="inline-flex min-h-[44px] items-center hover:text-bone transition-colors"
                >
                  Contact &amp; Support
                </Link>
              </li>
              <li>
                <Link
                  to="/wishlist"
                  className="inline-flex min-h-[44px] items-center hover:text-bone transition-colors"
                >
                  Saved Wishlist
                </Link>
              </li>
              <li>
                <Link
                  to="/cart"
                  className="inline-flex min-h-[44px] items-center hover:text-bone transition-colors"
                >
                  Shopping Bag
                </Link>
              </li>
              <li>
                <Link
                  to="/privacy"
                  className="inline-flex min-h-[44px] items-center hover:text-bone transition-colors"
                >
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link
                  to="/terms"
                  className="inline-flex min-h-[44px] items-center hover:text-bone transition-colors"
                >
                  Terms &amp; Conditions
                </Link>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-4 space-y-4">
            <h3 className="font-heading text-lg uppercase tracking-wider text-bone">
              Inner Circle Drops
            </h3>
            <p className="text-sm text-steel/80 leading-relaxed">
              Early access to limited matte-black PVD batches and member-only vault pricing.
            </p>
            {subscribed ? (
              <div className="flex items-center gap-2.5 border border-steel/40 bg-ink px-4 py-3 text-xs text-bone">
                <CheckCircle2 size={16} className="text-steel shrink-0" />
                <span>
                  You&apos;re locked in. Use code TAPOUT10 for 10% off your first drop.
                </span>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-2">
                <div className="flex">
                  <label htmlFor="footer-newsletter" className="sr-only">
                    Email address
                  </label>
                  <input
                    id="footer-newsletter"
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (error) setError('');
                    }}
                    placeholder="ENTER YOUR EMAIL"
                    className="w-full rounded-none border border-steel/35 bg-ink px-4 py-3 text-xs tracking-wider text-bone placeholder:text-steel/45 focus:border-accent focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={submitting}
                    aria-label="Subscribe to newsletter"
                    className="flex min-h-[44px] min-w-[48px] items-center justify-center border border-l-0 border-bone/60 bg-chrome px-4 text-ink transition-all hover:bg-chrome-bright disabled:opacity-60"
                  >
                    {submitting ? (
                      <Loader2 size={16} className="animate-spin" />
                    ) : (
                      <ArrowRight size={17} />
                    )}
                  </button>
                </div>
                {error && <p className="text-xs text-red-400">{error}</p>}
              </form>
            )}
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-steel/15 pt-8 sm:flex-row">
          <div className="space-y-1 text-center sm:text-left">
            <p className="text-xs tracking-wider text-steel/80">
              © 2026 TAP OUT ACCESSORIES (Kangra, Himachal Pradesh, India). All rights reserved.
            </p>
            <p className="text-[11px] tracking-wider text-steel/70">
              Last updated:{' '}
              <time dateTime={STORE_CONFIG.lastUpdatedIso} className="text-bone/90">
                {STORE_CONFIG.lastUpdatedDisplay}
              </time>{' '}
              •{' '}
              <Link
                to="/privacy"
                className="underline underline-offset-4 hover:text-bone"
              >
                Privacy Policy
              </Link>{' '}
              •{' '}
              <Link
                to="/terms"
                className="underline underline-offset-4 hover:text-bone"
              >
                Terms &amp; Conditions
              </Link>
            </p>
          </div>
          <div
            className="flex flex-wrap items-center justify-center gap-2"
            aria-label="Supported order and payment methods"
          >
            {PAYMENT_BADGES.map((badge) => (
              <span
                key={badge}
                className="border border-steel/25 bg-ink px-2.5 py-1 text-[10px] font-semibold tracking-widest text-steel/80"
              >
                {badge}
              </span>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
