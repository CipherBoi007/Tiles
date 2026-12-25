import React from 'react';
import { ChevronRight } from 'lucide-react';
import { FadeUp } from './animations/MotionWrappers';
import { FAQS, STORE } from '../config/seo';

const FaqSection = () => (
  <section id="faq" className="py-16 md:py-24 bg-brand-lightBg">
    <div className="max-w-3xl mx-auto px-4 sm:px-6">
      <FadeUp>
        <h2 className="text-3xl md:text-4xl font-semibold font-luxury text-brand-black mb-3">
          Tiles and granite showroom in {STORE.city}
        </h2>
        <p className="text-brand-textMuted text-base md:text-lg mb-8">Answers to what customers ask us most.</p>
      </FadeUp>
      <div className="divide-y divide-gray-200 border-y border-gray-200">
        {FAQS.map(({ q, a }) => (
          <details key={q} className="group py-5">
            <summary className="flex items-center justify-between gap-4 cursor-pointer list-none [&::-webkit-details-marker]:hidden font-luxury font-semibold text-brand-black hover:text-brand-gold transition-colors">
              <h3 className="text-base md:text-lg">{q}</h3>
              <ChevronRight className="w-5 h-5 shrink-0 text-brand-gold transition-transform group-open:rotate-90" />
            </summary>
            <p className="mt-3 text-sm sm:text-base leading-relaxed text-brand-textMuted">{a}</p>
          </details>
        ))}
      </div>
    </div>
  </section>
);

export default FaqSection;
