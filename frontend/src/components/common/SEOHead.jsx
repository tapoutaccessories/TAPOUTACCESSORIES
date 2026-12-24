import React from 'react';
import { Helmet } from 'react-helmet-async';
import { useLocation } from 'react-router-dom';
import { STORE_CONFIG } from '../../config/store';
import { buildStoreJsonLd, buildWebPageJsonLd } from '../../data/seo';
import { formatCurrency } from '../../utils/formatCurrency';

const STORE_JSON_LD = buildStoreJsonLd();
const DEFAULT_DESCRIPTION = `Heavyweight 316L stainless steel chains, rings, bracelets, keychains, and lockets built for everyday streetwear. Free shipping in India on orders ${formatCurrency(STORE_CONFIG.freeShippingThreshold)}+.`;

export default function SEOHead({
  title,
  fullTitle,
  description = DEFAULT_DESCRIPTION,
  canonicalPath,
  image = STORE_CONFIG.defaultOgImage,
  type = 'website',
  noindex = false,
  jsonLd = null,
}) {
  const location = useLocation();
  const resolvedTitle =
    fullTitle ||
    (title
      ? title.length + ` | ${STORE_CONFIG.brandName}`.length <= 60
        ? `${title} | ${STORE_CONFIG.brandName}`
        : `${title} | ${STORE_CONFIG.shortBrand}`
      : '316L Steel Chains, Rings & Bracelets | Tap Out Accessories');

  const pathInput = canonicalPath !== undefined ? canonicalPath : location.pathname;
  const cleanPath = pathInput === '/' ? '' : pathInput.replace(/\/+$/, '');
  const canonicalUrl = `${STORE_CONFIG.siteUrl}${cleanPath || '/'}`;
  const ogImage = image.startsWith('http') ? image : `${STORE_CONFIG.siteUrl}${image}`;

  const webPageSchema = buildWebPageJsonLd({
    title: resolvedTitle,
    description,
    canonicalUrl,
  });

  const extraSchemas = Array.isArray(jsonLd)
    ? jsonLd.filter(Boolean)
    : jsonLd
      ? [jsonLd]
      : [];

  return (
    <Helmet>
      <title>{resolvedTitle}</title>
      <meta name="description" content={description} />
      <meta name="robots" content={noindex ? 'noindex, nofollow' : 'index, follow'} />
      <link rel="canonical" href={canonicalUrl} />
      <link rel="alternate" hrefLang="en-IN" href={canonicalUrl} />
      <link rel="alternate" hrefLang="x-default" href={canonicalUrl} />

      <meta property="og:site_name" content={STORE_CONFIG.brandName} />
      <meta property="og:type" content={type} />
      <meta property="og:title" content={resolvedTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={canonicalUrl} />
      <meta property="og:image" content={ogImage} />
      <meta property="article:modified_time" content={STORE_CONFIG.lastUpdatedTimestamp} />

      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={resolvedTitle} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={ogImage} />

      {!noindex && (
        <script type="application/ld+json">{JSON.stringify(STORE_JSON_LD)}</script>
      )}
      {!noindex && (
        <script type="application/ld+json">{JSON.stringify(webPageSchema)}</script>
      )}
      {!noindex &&
        extraSchemas.map((schema, idx) => (
          <script key={idx} type="application/ld+json">
            {JSON.stringify(schema)}
          </script>
        ))}
    </Helmet>
  );
}
