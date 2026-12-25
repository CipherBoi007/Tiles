import React from 'react';
import Header from '../../components/Header';
import Hero from '../../components/Hero';
import PartnerBrands from '../../components/PartnerBrands';
import CategoryGrid from '../../components/CategoryGrid';
import InspirationGallery from '../../components/InspirationGallery';
import WhyChooseUs from '../../components/WhyChooseUs';
import Testimonials from '../../components/Testimonials';
import Footer from '../../components/Footer';
import WhatsAppFloat from '../../components/WhatsAppFloat';
import OffersBanner from '../../components/OffersBanner';
import SEO from '../../components/SEO';
import FaqSection from '../../components/FaqSection';
import { PAGES, faqSchema } from '../../config/seo';
import CatalogueDownload from '../../components/CatalogueDownload';
import ContactSection from '../../components/ContactSection';

const Home = () => {
  return (
    <div className="min-h-screen font-luxury bg-brand-lightBg flex flex-col w-full overflow-x-hidden relative">
      <SEO {...PAGES.home} schema={faqSchema()} />
      <Header />
      <Hero />
      <PartnerBrands />
      <CategoryGrid />
      <OffersBanner />
      <InspirationGallery />
      <WhyChooseUs />
      <CatalogueDownload />
      <Testimonials />
      <FaqSection />
      <ContactSection />
      <Footer />
      <WhatsAppFloat />
    </div>
  );
};

export default Home;
