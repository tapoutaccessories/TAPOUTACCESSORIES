import React from 'react';
import { Link } from 'react-router-dom';
import { STORE_CONFIG } from '../config/store';
import { buildBreadcrumbJsonLd } from '../data/seo';
import SEOHead from '../components/common/SEOHead';

export default function Terms() {
  const breadcrumbSchema = buildBreadcrumbJsonLd([
    { name: 'Home', path: '/' },
    { name: 'Terms & Conditions', path: '/terms' },
  ]);

  return (
    <>
      <SEOHead
        fullTitle="Terms & Conditions | Tap Out Accessories"
        description="Read the Tap Out Accessories Terms & Conditions covering products, orders, pricing, shipping, cancellations, returns, refunds, and governing law in India."
        canonicalPath="/terms"
        jsonLd={breadcrumbSchema}
      />

      <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="border-b border-steel/20 pb-6">
          <p className="text-xs uppercase tracking-[0.25em] text-steel">
            {STORE_CONFIG.brandName}
          </p>
          <h1 className="mt-2 font-heading text-4xl uppercase tracking-wider text-bone sm:text-5xl">
            Terms &amp; Conditions
          </h1>
          <p className="mt-3 text-xs uppercase tracking-widest text-steel/80">
            Last Updated:{' '}
            <time dateTime="2026-12-25" className="text-bone font-medium">
              25 December 2026
            </time>
          </p>
        </div>

        <div className="mt-8 space-y-8 text-sm leading-relaxed text-steel">
          <section className="space-y-3">
            <h2 className="font-heading text-2xl uppercase tracking-wider text-bone">
              1. Introduction
            </h2>
            <p className="text-bone/90">
              Welcome to Tap Out Accessories. By accessing or purchasing products from our
              website, you agree to these Terms &amp; Conditions.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-heading text-2xl uppercase tracking-wider text-bone">
              2. Products
            </h2>
            <p>We offer fashion accessories and other lifestyle products.</p>
            <p>
              Product images are provided for reference. Minor variations in colour,
              appearance or packaging may occur.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-heading text-2xl uppercase tracking-wider text-bone">
              3. Orders
            </h2>
            <ul className="list-disc space-y-1.5 pl-5 text-bone/90">
              <li>All orders are subject to product availability.</li>
              <li>Customers must provide accurate contact and delivery information.</li>
              <li>Orders will be processed after successful payment confirmation.</li>
              <li>
                We reserve the right to contact customers regarding order verification.
              </li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="font-heading text-2xl uppercase tracking-wider text-bone">
              4. Pricing and Payments
            </h2>
            <ul className="list-disc space-y-1.5 pl-5 text-bone/90">
              <li>All product prices are displayed on the website.</li>
              <li>Applicable shipping charges will be displayed before checkout.</li>
              <li>Payments are processed through authorized payment gateways.</li>
              <li>
                Prices may change without prior notice, but confirmed orders will be handled
                according to applicable laws.
              </li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="font-heading text-2xl uppercase tracking-wider text-bone">
              5. Shipping and Delivery
            </h2>
            <ul className="list-disc space-y-1.5 pl-5 text-bone/90">
              <li>Orders are shipped to the delivery address provided by customers.</li>
              <li>
                Delivery timelines are estimates and may vary depending on location and
                courier services.
              </li>
              <li>Customers will receive tracking information where available.</li>
              <li>
                Delays caused by courier partners or circumstances beyond our reasonable
                control may occur.
              </li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="font-heading text-2xl uppercase tracking-wider text-bone">
              6. Cancellation Policy
            </h2>
            <p>Customers may request cancellation before their order is dispatched.</p>
            <p>
              Once an order has been dispatched, cancellation may not be possible, subject
              to applicable consumer protection laws.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-heading text-2xl uppercase tracking-wider text-bone">
              7. Return and Refund Policy
            </h2>
            <ul className="list-disc space-y-1.5 pl-5 text-bone/90">
              <li>Products must meet the conditions mentioned in our Return Policy.</li>
              <li>
                Damaged, defective or incorrect products may qualify for replacement or
                refund.
              </li>
              <li>Customers should report such issues within 48 hours of delivery.</li>
              <li>
                Refunds will be processed through the applicable payment method, subject to
                verification and applicable laws.
              </li>
            </ul>
            <p className="text-bone/90">
              Nothing in this policy limits any mandatory consumer rights.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-heading text-2xl uppercase tracking-wider text-bone">
              8. Product Usage
            </h2>
            <p>
              Customers are responsible for using products according to their intended
              purpose and any applicable safety instructions.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-heading text-2xl uppercase tracking-wider text-bone">
              9. Intellectual Property
            </h2>
            <p>
              All website content, including logos, branding, product photographs, graphics
              and written content, belongs to Tap Out Accessories or its respective owners.
            </p>
            <p>Unauthorized copying or commercial use is prohibited.</p>
          </section>

          <section className="space-y-3">
            <h2 className="font-heading text-2xl uppercase tracking-wider text-bone">
              10. Limitation of Liability
            </h2>
            <p>
              Tap Out Accessories shall not be responsible for losses caused by
              circumstances beyond its reasonable control, subject to applicable laws and
              consumer rights.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-heading text-2xl uppercase tracking-wider text-bone">
              11. Changes to Terms
            </h2>
            <p>
              We reserve the right to update these Terms &amp; Conditions when necessary.
              Updated versions will be published on our website.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-heading text-2xl uppercase tracking-wider text-bone">
              12. Governing Law
            </h2>
            <p>
              These Terms &amp; Conditions shall be governed by the applicable laws of
              India.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-heading text-2xl uppercase tracking-wider text-bone">
              13. Contact Information
            </h2>
            <ul className="space-y-2 text-bone/90">
              <li>
                <span className="text-steel">Business Name: </span>
                <span className="text-bone font-medium">{STORE_CONFIG.brandName}</span>
              </li>
              <li>
                <span className="text-steel">Email: </span>
                <a
                  href={`mailto:${STORE_CONFIG.contactEmail}`}
                  className="text-bone underline underline-offset-4 hover:text-white"
                >
                  {STORE_CONFIG.contactEmail}
                </a>
              </li>
              <li>
                <span className="text-steel">Website: </span>
                <a
                  href={STORE_CONFIG.siteUrl}
                  className="text-bone underline underline-offset-4 hover:text-white"
                >
                  {STORE_CONFIG.siteUrl}
                </a>
              </li>
            </ul>
            <p className="pt-3">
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
