import React from 'react';
import { Helmet } from 'react-helmet-async';
import { useLocation } from 'react-router-dom';
import { useData } from '../context/DataContext';
import { SITE_NAME, SITE_URL, PAGES, absoluteUrl, fullTitle, storeSchema } from '../config/seo';

const SEO = ({ title, description = PAGES.home.description, image, path, noindex = false, schema = [] }) => {
  const { pathname } = useLocation();
  const { settings } = useData();

  // Query strings only filter a page, so they never belong in the canonical address.
  const canonicalUrl = `${SITE_URL}${path || pathname.replace(/\/+$/, '') || '/'}`;
  const pageTitle = fullTitle(title);
  const imageUrl = absoluteUrl(image);
  const schemas = [storeSchema(settings), ...[].concat(schema)];

  return (
    <Helmet>
      <title>{pageTitle}</title>
      <meta name="description" content={description} />
      <meta name="robots" content={noindex ? 'noindex, follow' : 'index, follow, max-image-preview:large, max-snippet:-1'} />
      <link rel="canonical" href={canonicalUrl} />

      <meta property="og:type" content="website" />
      <meta property="og:url" content={canonicalUrl} />
      <meta property="og:title" content={pageTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:image" content={imageUrl} />
      <meta property="og:site_name" content={SITE_NAME} />
      <meta property="og:locale" content="en_IN" />
      <meta name="twitter:card" content="summary_large_image" />

      {schemas.map((item, i) => (
        <script key={i} type="application/ld+json">{JSON.stringify(item)}</script>
      ))}
    </Helmet>
  );
};

export default SEO;
