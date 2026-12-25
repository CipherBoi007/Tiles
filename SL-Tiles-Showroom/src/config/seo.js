/**
 * Single source for SEO text and structured data.
 * Shared by the React app and scripts/prerender.mjs, so keep it free of browser and React code.
 */
export const SITE_URL = 'https://www.srilakshmitilesandgranite.com';
export const SITE_NAME = 'Sri Lakshmi Tiles and Granites';
export const DEFAULT_IMAGE = `${SITE_URL}/og-image.jpg`;

export const STORE = {
  email: 'srilakshimitilesandgranite@gmail.com',
  street: 'Madurai - Rameswaram Highway, near Mugavai Car Care Mandapam, Muniyasamy Nagar, Pattinamkathan',
  city: 'Ramanathapuram',
  region: 'Tamil Nadu',
  postalCode: '623536',
  hours: 'Monday to Sunday, 9:00 AM to 9:00 PM',
  instagram: 'https://www.instagram.com/sri_lakshmi_tiles_and_granite',
  map: 'https://maps.google.com/?q=SRI+LAKSHMI+TILES+AND+GRANITES,+Madurai+-+Rameswaram+Hwy,+Pattinamkathan,+Ramanathapuram,+Tamil+Nadu+623536',
};
export const STORE_ADDRESS = `${STORE.street}, ${STORE.city}, ${STORE.region} ${STORE.postalCode}`;

export const PAGES = {
  home: {
    path: '/',
    title: 'Tiles & Granite Showroom in Ramanathapuram',
    description:
      'Visit Sri Lakshmi Tiles and Granites in Ramanathapuram for floor, bathroom, kitchen, elevation, parking and wood-look tiles. Open daily, 9 AM to 9 PM.',
  },
  collections: {
    path: '/collections',
    title: 'Tile Collections for Home & Outdoor',
    description:
      'Browse floor, bathroom, kitchen, elevation, parking and wood-look tiles by category at Sri Lakshmi Tiles and Granites, Ramanathapuram.',
  },
  catalogues: {
    path: '/catalogues',
    title: 'Tile Catalogues (PDF Download)',
    description:
      'Download PDF tile catalogues from Sri Lakshmi Tiles and Granites: 12x18, 12x24, 600x1200 mm and large format collections in glossy and matt finishes.',
  },
  contact: {
    path: '/contact',
    title: 'Contact & Showroom Address',
    description:
      'Find Sri Lakshmi Tiles and Granites on the Madurai - Rameswaram Highway, Pattinamkathan, Ramanathapuram 623536. Open daily, 9 AM to 9 PM.',
  },
};

// Written copy for known categories. Categories added later in the admin panel use the generic text below.
const CATEGORY_COPY = {
  'floor-tiles':
    'Floor tiles for living rooms, bedrooms and halls: polished marble-look tiles, matt cement and terrazzo looks, and large slabs with fewer joints.',
  'bathroom-tiles':
    'Bathroom wall tiles in glossy finishes that wipe clean easily, with matching highlighter tiles for a feature wall behind the basin or shower.',
  'kitchen-tiles':
    'Kitchen wall and backsplash tiles, including bevelled subway tiles, highlighters and Moroccan patterns that are easy to wipe down after cooking.',
  'elevation-tiles':
    'Elevation tiles for house fronts and compound walls, in stone cladding, linear 3D and brick looks that add texture to exterior walls.',
  'parking-and-outdoor-tiles':
    'Textured matt tiles for car parking, driveways, terraces and balconies, where grip matters more than shine.',
  'wooden-planks':
    'Wood-look plank tiles that give bedrooms and studies the look of teak or walnut with the easy care of tile.',
};

export const slugOf = (item) => item?.slug || String(item?.id ?? '');
export const categoryPath = (category) => `/collections/${encodeURIComponent(slugOf(category))}`;
export const subCategoryPath = (category, sub) => `${categoryPath(category)}/${encodeURIComponent(slugOf(sub))}`;

export const categoryIntro = (category) =>
  CATEGORY_COPY[slugOf(category)] || `Browse the ${category.name} range at ${SITE_NAME}, ${STORE.city}.`;
export const subCategoryIntro = (category, sub) =>
  `${sub.name} designs from our ${category.name} range. See them at our ${STORE.city} showroom.`;

export const categoryMeta = (category) => ({
  path: categoryPath(category),
  title: `${category.name} in ${STORE.city}`,
  description: categoryIntro(category),
  image: category.image,
});
export const subCategoryMeta = (category, sub) => ({
  path: subCategoryPath(category, sub),
  title: `${sub.name} ${category.name}`,
  description: subCategoryIntro(category, sub),
  image: sub.image,
});

export const FAQS = [
  {
    q: `Where is ${SITE_NAME} located?`,
    a: `Our showroom is on the ${STORE_ADDRESS}.`,
  },
  {
    q: 'What are the showroom opening hours?',
    a: `We are open ${STORE.hours}.`,
  },
  {
    q: 'What types of tiles do you have?',
    a: 'Our collections cover floor tiles, bathroom tiles, kitchen tiles, elevation tiles, parking and outdoor tiles, and wood-look planks. PDF catalogues with more designs can be downloaded from our website.',
  },
  {
    q: 'Which tiles are best for car parking and terraces?',
    a: 'Choose thick, matt tiles with a textured anti-skid surface. Glossy tiles become slippery when wet, so keep them for indoor walls and dry floors.',
  },
  {
    q: 'What tile size should I choose for a living room?',
    a: '600x1200 mm tiles suit most living rooms because larger tiles leave fewer joints. In smaller rooms, 600x600 mm tiles usually need less cutting.',
  },
  {
    q: 'Do you handle bulk orders for builders and contractors?',
    a: 'Yes. We help builders, architects, interior designers and commercial projects with bulk orders. Contact the showroom with your sizes and quantities.',
  },
];

// The number shipped as sample data must never reach search engines or AI assistants.
export const realPhone = (settings) => {
  const digits = (settings?.whatsappNumber || '').replace(/\D/g, '');
  if (digits.length < 10 || digits.endsWith('9876543210')) return null;
  return `+${digits.length === 10 ? `91${digits}` : digits}`;
};

export const absoluteUrl = (url) => (!url ? DEFAULT_IMAGE : url.startsWith('/') ? `${SITE_URL}${url}` : url);
export const fullTitle = (title) => (title ? `${title} | ${SITE_NAME}` : SITE_NAME);

export const storeSchema = (settings) => {
  const phone = realPhone(settings);
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'HomeGoodsStore',
        '@id': `${SITE_URL}/#store`,
        name: SITE_NAME,
        url: `${SITE_URL}/`,
        logo: `${SITE_URL}/SL_LOGO_TRANS.png`,
        image: DEFAULT_IMAGE,
        description: PAGES.home.description,
        email: settings?.emailAddress || STORE.email,
        ...(phone && { telephone: phone }),
        address: {
          '@type': 'PostalAddress',
          streetAddress: STORE.street,
          addressLocality: STORE.city,
          addressRegion: STORE.region,
          postalCode: STORE.postalCode,
          addressCountry: 'IN',
        },
        hasMap: STORE.map,
        openingHoursSpecification: {
          '@type': 'OpeningHoursSpecification',
          dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
          opens: '09:00',
          closes: '21:00',
        },
        areaServed: ['Ramanathapuram', 'Rameswaram', 'Madurai'].map((name) => ({ '@type': 'City', name })),
        sameAs: [STORE.instagram],
      },
      {
        '@type': 'WebSite',
        '@id': `${SITE_URL}/#website`,
        url: `${SITE_URL}/`,
        name: SITE_NAME,
        inLanguage: 'en-IN',
        publisher: { '@id': `${SITE_URL}/#store` },
      },
    ],
  };
};

export const faqSchema = () => ({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: FAQS.map(({ q, a }) => ({
    '@type': 'Question',
    name: q,
    acceptedAnswer: { '@type': 'Answer', text: a },
  })),
});

/** crumbs: [{ name, path }], without Home */
export const breadcrumbSchema = (crumbs) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [{ name: 'Home', path: '/' }, ...crumbs].map(({ name, path }, i) => ({
    '@type': 'ListItem',
    position: i + 1,
    name,
    item: `${SITE_URL}${path}`,
  })),
});

/** items: [{ name, image, path? }] */
export const listSchema = (meta, items) => ({
  '@context': 'https://schema.org',
  '@type': 'CollectionPage',
  name: meta.title,
  description: meta.description,
  url: `${SITE_URL}${meta.path}`,
  isPartOf: { '@id': `${SITE_URL}/#website` },
  mainEntity: {
    '@type': 'ItemList',
    numberOfItems: items.length,
    itemListElement: items.map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: item.name,
      image: absoluteUrl(item.image),
      ...(item.path && { url: `${SITE_URL}${item.path}` }),
    })),
  },
});
