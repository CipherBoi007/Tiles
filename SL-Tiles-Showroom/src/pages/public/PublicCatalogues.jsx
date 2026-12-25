import React from 'react';
import Header from '../../components/Header';
import Footer from '../../components/Footer';
import WhatsAppFloat from '../../components/WhatsAppFloat';
import CatalogueDownload from '../../components/CatalogueDownload';
import SEO from '../../components/SEO';
import { PAGES, breadcrumbSchema } from '../../config/seo';

const PublicCatalogues = () => {
  return (
    <div className="min-h-screen font-luxury bg-brand-lightBg flex flex-col">
      <SEO {...PAGES.catalogues} schema={breadcrumbSchema([{ name: 'Catalogues', path: '/catalogues' }])} />
      <Header />
      <main className="flex-1 pt-0">
        <CatalogueDownload isStandalone={true} />
      </main>
      <Footer />
      <WhatsAppFloat />
    </div>
  );
};

export default PublicCatalogues;
