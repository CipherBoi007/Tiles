import React from 'react';
import Header from '../../components/Header';
import Footer from '../../components/Footer';
import WhatsAppFloat from '../../components/WhatsAppFloat';
import ContactSection from '../../components/ContactSection';
import SEO from '../../components/SEO';
import { PAGES, breadcrumbSchema } from '../../config/seo';

const ContactPage = () => {
  return (
    <div className="min-h-screen font-luxury bg-brand-lightBg flex flex-col">
      <SEO {...PAGES.contact} schema={breadcrumbSchema([{ name: 'Contact', path: '/contact' }])} />
      <Header />
      <main className="flex-1 pt-24">
        <ContactSection headingLevel="h1" />
      </main>
      <Footer />
      <WhatsAppFloat />
    </div>
  );
};

export default ContactPage;
