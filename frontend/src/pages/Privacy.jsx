import React from 'react';
import { Link } from 'react-router-dom';
import { STORE_CONFIG } from '../config/store';
import { buildBreadcrumbJsonLd } from '../data/seo';
import SEOHead from '../components/common/SEOHead';

export default function Privacy() {
  const breadcrumbSchema = buildBreadcrumbJsonLd([
    { name: 'Home', path: '/' },
    { name: 'Privacy Policy', path: '/privacy' },
  ]);

  return (
    <>
      <SEOHead
        fullTitle="Privacy Policy | Tap Out Accessories"
        description="Read how Tap Out Accessories handles contact messages, WhatsApp order details, drop alerts, and local browser storage for your bag and wishlist."
        canonicalPath="/privacy"
        jsonLd={breadcrumbSchema}
      />

      <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="border-b border-steel/20 pb-6">
          <p className="text-xs uppercase tracking-[0.25em] text-steel">
            Trust &amp; Governance
          </p>
          <h1 className="mt-2 font-heading text-4xl uppercase tracking-wider text-bone sm:text-5xl">
            Privacy Policy
          </h1>
          <p className="mt-3 text-xs uppercase tracking-widest text-steel/80">
            Last updated:{' '}
            <time dateTime={STORE_CONFIG.lastUpdatedIso} className="text-bone font-medium">
              {STORE_CONFIG.lastUpdatedDisplay}
            </time>{' '}
            • Published by Tap Out Accessories (Kangra, Himachal Pradesh, India)
          </p>
        </div>

        <div className="mt-10 space-y-8 text-sm leading-relaxed text-steel">
          <section className="space-y-3">
            <h2 className="font-heading text-2xl uppercase tracking-wider text-bone">
              1. Information We Collect
            </h2>
            <p>
              When you contact our support desk, subscribe to launch alerts, or place an
              order via Tap Out Accessories, we collect only the details required to fulfill
              your request:
            </p>
            <ul className="list-disc space-y-1.5 pl-5 text-bone/90">
              <li>
                Order line items, selected sizes or lengths, promo codes, totals, and
                generated order numbers (such as TO-1001).
              </li>
              <li>
                Contact and delivery details you share directly with our dispatch desk on
                WhatsApp or via the Contact form.
              </li>
              <li>
                Email addresses submitted voluntarily for newsletter or Tattoos Collection
                drop alerts.
              </li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="font-heading text-2xl uppercase tracking-wider text-bone">
              2. Browser Storage &amp; Cookies
            </h2>
            <p>
              We use local browser storage (<code>localStorage</code>) strictly to preserve
              your shopping bag items and saved wishlist between visits. We do not sell
              personal browsing profiles to third-party ad networks.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-heading text-2xl uppercase tracking-wider text-bone">
              3. How We Use Your Information
            </h2>
            <ul className="list-disc space-y-1.5 pl-5 text-bone/90">
              <li>
                To register order numbers, verify product stock and pricing, arrange courier
                delivery across India, and process 7-day size exchanges or returns.
              </li>
              <li>
                To answer sizing or order inquiries sent via WhatsApp or our Contact page.
              </li>
              <li>
                To send drop notifications when you opt in to newsletter or Tattoos
                Collection alerts.
              </li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="font-heading text-2xl uppercase tracking-wider text-bone">
              4. Contact &amp; Data Requests
            </h2>
            <p>
              To request correction or deletion of your contact or order information, email{' '}
              <a
                href={`mailto:${STORE_CONFIG.contactEmail}`}
                className="text-bone underline underline-offset-4 hover:text-white"
              >
                {STORE_CONFIG.contactEmail}
              </a>{' '}
              or message us on WhatsApp at{' '}
              <a
                href={STORE_CONFIG.whatsappBaseUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-bone underline underline-offset-4 hover:text-white"
              >
                {STORE_CONFIG.contactPhoneDisplay}
              </a>
              . Our studio and fulfillment address is {STORE_CONFIG.address.full}, India.
            </p>
            <p className="pt-2">
              <Link
                to="/contact"
                className="text-xs uppercase tracking-widest text-bone underline underline-offset-4 hover:text-white"
              >
                Visit our Contact page →
              </Link>
            </p>
          </section>
        </div>
      </div>
    </>
  );
}
