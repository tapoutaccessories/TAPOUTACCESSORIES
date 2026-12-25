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
        description="Read the Tap Out Accessories Privacy Policy explaining how we collect, use, and protect your personal information when you visit our website or place an order."
        canonicalPath="/privacy"
        jsonLd={breadcrumbSchema}
      />

      <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="border-b border-steel/20 pb-6">
          <p className="text-xs uppercase tracking-[0.25em] text-steel">
            {STORE_CONFIG.brandName}
          </p>
          <h1 className="mt-2 font-heading text-4xl uppercase tracking-wider text-bone sm:text-5xl">
            Privacy Policy
          </h1>
          <p className="mt-3 text-xs uppercase tracking-widest text-steel/80">
            Last Updated:{' '}
            <time dateTime="2026-12-25" className="text-bone font-medium">
              25 December 2026
            </time>
          </p>
        </div>

        <div className="mt-8 space-y-8 text-sm leading-relaxed text-steel">
          <p className="text-bone/90">
            At Tap Out Accessories, we respect your privacy and are committed to protecting
            your personal information. This Privacy Policy explains how we collect, use, and
            protect your information when you visit our website or place an order.
          </p>

          <section className="space-y-3">
            <h2 className="font-heading text-2xl uppercase tracking-wider text-bone">
              1. Information We Collect
            </h2>
            <p>When you place an order or contact us, we may collect:</p>
            <ul className="list-disc space-y-1.5 pl-5 text-bone/90">
              <li>Full Name</li>
              <li>Phone Number</li>
              <li>Email Address (if provided)</li>
              <li>Shipping Address</li>
              <li>Order Details</li>
              <li>Payment Confirmation Details</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="font-heading text-2xl uppercase tracking-wider text-bone">
              2. How We Use Your Information
            </h2>
            <p>We use your information for:</p>
            <ul className="list-disc space-y-1.5 pl-5 text-bone/90">
              <li>Processing and confirming orders.</li>
              <li>Arranging product delivery.</li>
              <li>Providing order updates.</li>
              <li>Responding to customer enquiries.</li>
              <li>Improving our products and services.</li>
              <li>Handling returns, replacements, and customer support.</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="font-heading text-2xl uppercase tracking-wider text-bone">
              3. Information Protection
            </h2>
            <p>
              We take reasonable steps to protect your personal information from unauthorized
              access, misuse, or disclosure.
            </p>
            <p className="text-bone/90">
              We do not sell customers&rsquo; personal information to third parties.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-heading text-2xl uppercase tracking-wider text-bone">
              4. Third-Party Services
            </h2>
            <p>
              We may use third-party services such as delivery partners, payment providers,
              and website services to complete your orders.
            </p>
            <p>
              These services may process the information necessary to perform their
              respective functions.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-heading text-2xl uppercase tracking-wider text-bone">
              5. Cookies
            </h2>
            <p>
              Our website may use cookies or similar technologies through third-party website
              services to improve the browsing experience.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-heading text-2xl uppercase tracking-wider text-bone">
              6. Customer Privacy Rights
            </h2>
            <p>
              Customers may contact us to request access to, correction of, or deletion of
              their personal information, subject to applicable legal requirements.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-heading text-2xl uppercase tracking-wider text-bone">
              7. Policy Updates
            </h2>
            <p>
              We reserve the right to update this Privacy Policy whenever necessary. Any
              changes will be published on this page.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-heading text-2xl uppercase tracking-wider text-bone">
              8. Contact Us
            </h2>
            <p>For privacy-related questions or concerns, contact us:</p>
            <ul className="space-y-2 text-bone/90">
              <li>
                <span className="text-steel">Instagram: </span>
                <a
                  href={STORE_CONFIG.socialLinks.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-bone underline underline-offset-4 hover:text-white"
                >
                  @tapout.access
                </a>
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
            </ul>
            <p className="pt-4 border-t border-steel/15 text-bone font-medium">
              We appreciate your trust in Tap Out Accessories.
            </p>
            <p className="pt-1">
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
