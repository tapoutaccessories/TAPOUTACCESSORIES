import { STORE_CONFIG } from '../config/store';
import { INITIAL_PRODUCTS } from './products';
import { formatCurrency } from '../utils/formatCurrency';

export const OLD_PRODUCT_SLUGS = {
  'military-dog-tag-pendant-with-ball-chain': 'military-dog-tag-pendant',
  'cross-pendant-with-rope-chain': 'cross-pendant-chain',
  'signet-ring-with-t-emblem-silver': 't-emblem-signet-ring',
  'gothic-ornate-cross-pendant-chain': 'gothic-cross-pendant',
  'gothic-cross-carabiner-keychain': 'gothic-cross-keychain',
};

export const VALID_CATEGORIES = [
  'chains',
  'lockets',
  'rings',
  'bracelets',
  'keychains',
  'tattoos',
];

const FREE_SHIP_LABEL = formatCurrency(STORE_CONFIG.freeShippingThreshold);
const FLAT_SHIP_LABEL = formatCurrency(STORE_CONFIG.flatShippingFee);

export const CATEGORY_SEO = {
  all: {
    path: '/shop',
    heading: 'All Hardware',
    title: 'Shop All 316L Steel Jewelry | Tap Out Accessories',
    description: `Browse heavyweight 316L stainless steel chains, signet rings, gothic bracelets, metal keychains, and photo lockets. Free shipping in India on orders ${FREE_SHIP_LABEL}+.`,
    intro:
      'Explore the complete Tap Out Accessories catalog crafted from solid 316L stainless steel, 18K PVD gold plating, and matte black PVD coatings.',
    guideHeading: 'Built From 316L Stainless Steel & PVD Hardware',
    guideParagraphs: [
      'Every piece in the Tap Out Accessories catalog is forged from stainless steel cores rather than hollow brass or zinc alloys. Available finishes include polished silver 316L steel, 5x vacuum-bonded 18K gold plating, and matte black PVD.',
      `Use the category, price, material, and stock filters to narrow down lengths from 18 to 24 inches for chains, US/India sizes 7 to 12 or S–XL for rings, and 7.5 to 8.5 inches for bracelets. Orders at or above ${FREE_SHIP_LABEL} ship free across India (${FLAT_SHIP_LABEL} flat below) with 7-day returns.`,
    ],
  },
  chains: {
    path: '/chains',
    heading: 'Chains',
    title: 'Heavyweight 316L Steel Chains | Tap Out Accessories',
    description:
      'Shop solid 316L stainless steel Cuban link, diamond-cut rope, 18K gold-plated Figaro, and matte black curb chains in 18" to 24" lengths.',
    intro:
      'Solid-link stainless steel chains engineered for daily wear—available in Cuban, braided rope, Figaro, and matte black curb silhouettes.',
    guideHeading: 'Choosing Your Chain Length & Finish',
    guideParagraphs: [
      'All Tap Out chains are offered in 18 in, 20 in, 22 in, and 24 in drops. An 18 in chain sits cleanly along the collarbone, 20 in rests just below a crewneck collar for everyday wear, and 22 in or 24 in layers easily over heavier tees or hoodies.',
      'Choose brushed or polished 316L stainless steel for classic chrome contrast, 5x PVD 18K gold plating for warm tone, or matte black PVD for low-glare monochrome styling.',
    ],
  },
  rings: {
    path: '/rings',
    heading: 'Rings',
    title: "Men's 316L Steel Rings | Tap Out Accessories",
    description:
      'Discover gothic crown rings, barbed thorn bands, skull emblems, T-monogram signets, and chrome spinner rings in solid 316L stainless steel.',
    intro:
      'Statement signets, gothic crowns, barbed thorn bands, and kinetic spinners machined from hypoallergenic 316L stainless steel.',
    guideHeading: 'Ring Sizing & Comfort-Fit Care',
    guideParagraphs: [
      'Most Tap Out rings come in sizes 7 through 12 (with select gothic drops such as the Crown Ring offered in S, M, L, and XL). Wrap a narrow paper strip around the base of your finger and compare the millimeter circumference against the size chart on any product page.',
      'Surgical-grade 316L stainless steel resists tarnish and everyday handwashing without turning skin green. Rinse and wipe with a soft microfiber cloth to keep oxidized recesses and polished edges crisp.',
    ],
  },
  bracelets: {
    path: '/bracelets',
    heading: 'Bracelets',
    title: 'Gothic & Chrome Steel Bracelets | Tap Out Accessories',
    description:
      'Shop heavyweight gothic chain bracelets, barbed thorn wire cuffs, and tactical clasp link bracelets in 316L stainless steel (7.5" to 8.5").',
    intro:
      'Heavy wrist hardware crafted in oxidized silver and polished chrome 316L steel, sized in 7.5 in, 8 in, and 8.5 in lengths.',
    guideHeading: 'Finding the Right Bracelet Fit',
    guideParagraphs: [
      'Measure snugly around your wrist bone and add roughly 0.5 inches for comfortable articulation. Choose 7.5 in for slimmer wrists, 8 in for a standard everyday drape, or 8.5 in for a looser fit or wider wrists.',
      'Each bracelet uses solid 316L stainless steel links and reinforced clasps built to pair solo or stacked alongside a watch.',
    ],
  },
  keychains: {
    path: '/keychains',
    heading: 'Keychains',
    title: 'Y2K Metal & Chrome Keychains | Tap Out Accessories',
    description:
      'Shop solid 316L steel Y2K chrome star keychains and gothic cross carabiner keychains built for denim belt loops, bags, and everyday carry.',
    intro:
      'Solid stainless steel Y2K star and gothic cross keychains with heavy-gauge clasps built for belt loops, bags, and daily carry.',
    guideHeading: 'Everyday Carry Metal Hardware',
    guideParagraphs: [
      'Unlike thin novelty zinc clips, Tap Out keychains are cast from corrosion-resistant 316L stainless steel with weighted pendants and spring-loaded clasps or carabiners.',
      'Available in polished chrome, oxidized silver, and matte black finishes to match your rings, chains, and bracelets.',
    ],
  },
  lockets: {
    path: '/lockets',
    heading: 'Pendants & Lockets',
    title: 'Steel Pendants & Photo Lockets | Tap Out Accessories',
    description:
      'Shop stainless steel Gothic "T" photo lockets, ornate cross pendants, military dog tags, and matte black shield lockets with matching chains.',
    intro:
      'Hinged keepsake photo lockets, ornate gothic crosses, and brushed steel pendants paired with matching stainless steel chains.',
    guideHeading: 'Pendant & Locket Pairing Guide',
    guideParagraphs: [
      'Every pendant and locket ships bundled with a matching stainless steel chain in your choice of 20 in, 22 in, or 24 in length. Select 20 in for upper-chest placement or 22 in–24 in to stack beneath a shorter Cuban or rope chain.',
      'Our hinged photo lockets feature snap-lock steel chambers and deep-relief oxidized engravings engineered for daily wear.',
    ],
  },
  tattoos: {
    path: '/tattoos',
    heading: 'Tattoos',
    title: 'Tattoos Collection (Coming Soon) | Tap Out Accessories',
    description:
      'Dark tribal, cyber-sigilism, and gothic temporary & semi-permanent tattoos are coming soon to Tap Out Accessories. Join the launch alert list.',
    intro:
      'Art that becomes part of your style—our upcoming dark Y2K temporary and semi-permanent tattoo collection is currently in production.',
    guideHeading: 'Upcoming Tattoos Collection',
    guideParagraphs: [
      'The Tap Out Tattoos Collection will introduce waterproof dark tribal, cyber-sigilism, and gothic artwork designed to pair with our stainless steel jewelry.',
      'Sign up with your email above to receive a notification as soon as the debut tattoo drop goes live.',
    ],
  },
};

export const HOME_FAQS = [
  {
    question:
      'Does Tap Out Accessories 316L stainless steel jewelry tarnish or turn skin green?',
    answer:
      'No. Every chain, ring, bracelet, keychain, and locket uses a solid 316L surgical-grade stainless steel core with zero nickel or hollow brass. Polished silver, 5x vacuum PVD 18K gold, and matte black PVD finishes are sweatproof and water-resistant for daily wear.',
  },
  {
    question: 'What sizes and chain lengths are available?',
    answer:
      'Chains are available in 18 in, 20 in, 22 in, and 24 in drops, while lockets include matching 20 in to 24 in chains. Rings span sizes 7 to 12 (with the Crown Ring in S, M, L, and XL), and bracelets come in 7.5 in, 8 in, and 8.5 in lengths.',
  },
  {
    question: 'How much does shipping cost across India?',
    answer: `Standard insured courier shipping across India is free on all orders at or above ${FREE_SHIP_LABEL} and ${FLAT_SHIP_LABEL} flat on orders below ${FREE_SHIP_LABEL}. Orders dispatch within 24 hours from our Himachal Pradesh fulfillment vault.`,
  },
  {
    question: 'How does WhatsApp order checkout work?',
    answer: `Add your pieces to the Shopping Bag and tap Buy Now. We generate a unique server-verified order number (such as TO-1001) and open WhatsApp (+91 75600 54818) pre-filled with your items and totals—just add your name and delivery address to confirm dispatch.`,
  },
  {
    question: 'What is the return and size exchange policy?',
    answer: `Tap Out Accessories offers 7-day returns and size exchanges from the date of delivery. Keep the accessory unworn with its matte-black protective hardware case and original tags intact and message us on WhatsApp (${STORE_CONFIG.contactPhoneDisplay}) or email ${STORE_CONFIG.contactEmail}.`,
  },
  {
    question: 'When will the Tattoos Collection launch?',
    answer:
      'The Tap Out Tattoos Collection featuring waterproof dark tribal, cyber-sigilism, and gothic temporary and semi-permanent tattoos is currently marked Coming Soon. Visit the Tattoos page and enter your email address to receive an alert as soon as the debut drop goes live.',
  },
];

export function getCategorySummaryRows(productsList = INITIAL_PRODUCTS) {
  const source = Array.isArray(productsList) && productsList.length > 0 ? productsList : INITIAL_PRODUCTS;
  return [
    {
      slug: 'rings',
      name: 'Rings',
      path: '/rings',
      sizing: 'Sizes 7–12 / S–XL',
      status: 'In Stock',
    },
    {
      slug: 'bracelets',
      name: 'Bracelets',
      path: '/bracelets',
      sizing: '7.5 in, 8 in, 8.5 in',
      status: 'In Stock',
    },
    {
      slug: 'keychains',
      name: 'Keychains',
      path: '/keychains',
      sizing: 'Standard Clasp / Carabiner',
      status: 'In Stock',
    },
    {
      slug: 'chains',
      name: 'Chains',
      path: '/chains',
      sizing: '18 in – 24 in',
      status: 'In Stock',
    },
    {
      slug: 'lockets',
      name: 'Pendants & Lockets',
      path: '/lockets',
      sizing: '20 in – 24 in Chain',
      status: 'In Stock',
    },
    {
      slug: 'tattoos',
      name: 'Tattoos',
      path: '/tattoos',
      sizing: 'Temporary & Semi-Permanent',
      status: 'Coming Soon',
    },
  ].map((row) => {
    const items = source.filter((p) => p.category === row.slug);
    if (items.length === 0) {
      return {
        ...row,
        count: 0,
        priceRange: 'Coming Soon',
        material: 'Skin-Safe Ink (Upcoming)',
      };
    }
    const min = Math.min(...items.map((p) => p.price));
    const max = Math.max(...items.map((p) => p.price));
    return {
      ...row,
      count: items.length,
      priceRange:
        min === max
          ? formatCurrency(min)
          : `${formatCurrency(min)} – ${formatCurrency(max)}`,
      material: '316L Stainless Steel / PVD',
    };
  });
}

export function formatProductTitle(name) {
  const withFull = `${name} | ${STORE_CONFIG.brandName}`;
  if (withFull.length <= 60) return withFull;
  const withShort = `${name} | ${STORE_CONFIG.shortBrand}`;
  if (withShort.length <= 60) return withShort;
  return `${name.slice(0, 48).trim()} | ${STORE_CONFIG.shortBrand}`;
}

export function formatProductDescription(product) {
  const raw = `${product.name} in ${product.material} — ₹${product.price}. ${product.description}`;
  return raw.length <= 158 ? raw : `${raw.slice(0, 155).trim()}...`;
}

export function buildStoreJsonLd(productsList = INITIAL_PRODUCTS) {
  const prices = (productsList?.length ? productsList : INITIAL_PRODUCTS).map((p) => p.price);
  const min = Math.min(...prices);
  const max = Math.max(...prices);
  return {
    '@context': 'https://schema.org',
    '@type': ['OnlineStore', 'Organization'],
    '@id': `${STORE_CONFIG.siteUrl}/#store`,
    name: STORE_CONFIG.brandName,
    url: STORE_CONFIG.siteUrl,
    description:
      'Heavyweight 316L stainless steel chains, rings, bracelets, keychains, and lockets engineered for everyday streetwear in India.',
    image: STORE_CONFIG.defaultOgImage,
    logo: STORE_CONFIG.logoUrl,
    priceRange: `₹${min} - ₹${max}`,
    email: STORE_CONFIG.contactEmail,
    telephone: STORE_CONFIG.contactPhoneSchema,
    address: {
      '@type': 'PostalAddress',
      streetAddress: STORE_CONFIG.address.street,
      addressLocality: STORE_CONFIG.address.city,
      addressRegion: STORE_CONFIG.address.state,
      postalCode: STORE_CONFIG.address.postalCode,
      addressCountry: STORE_CONFIG.address.country,
    },
    areaServed: {
      '@type': 'Country',
      name: 'India',
    },
    sameAs: Object.values(STORE_CONFIG.socialLinks),
  };
}

export function buildWebPageJsonLd({ title, description, canonicalUrl }) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    '@id': `${canonicalUrl}#webpage`,
    url: canonicalUrl,
    name: title,
    description,
    inLanguage: 'en-IN',
    dateModified: STORE_CONFIG.lastUpdatedIso,
    publisher: {
      '@id': `${STORE_CONFIG.siteUrl}/#store`,
    },
  };
}

export function buildFaqJsonLd(faqs) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer,
      },
    })),
  };
}

export function buildProductJsonLd(product) {
  const url = `${STORE_CONFIG.siteUrl}/product/${product.slug}`;
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: product.description,
    sku: product.id,
    image: (product.images || []).map((img) =>
      img.startsWith('http') ? img : `${STORE_CONFIG.siteUrl}${img}`
    ),
    material: product.material,
    color: product.color,
    category: CATEGORY_SEO[product.category]?.heading || product.category,
    brand: {
      '@type': 'Brand',
      name: STORE_CONFIG.brandName,
    },
    offers: {
      '@type': 'Offer',
      url,
      priceCurrency: 'INR',
      price: String(product.price),
      availability: product.inStock
        ? 'https://schema.org/InStock'
        : 'https://schema.org/OutOfStock',
      itemCondition: 'https://schema.org/NewCondition',
      seller: {
        '@type': 'Organization',
        name: STORE_CONFIG.brandName,
      },
    },
  };

  if (
    typeof product.rating === 'number' &&
    typeof product.reviewCount === 'number' &&
    product.reviewCount > 0
  ) {
    schema.aggregateRating = {
      '@type': 'AggregateRating',
      ratingValue: String(product.rating),
      reviewCount: String(product.reviewCount),
      bestRating: '5',
      worstRating: '1',
    };
  }

  return schema;
}

export function buildBreadcrumbJsonLd(items) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: `${STORE_CONFIG.siteUrl}${item.path}`,
    })),
  };
}
