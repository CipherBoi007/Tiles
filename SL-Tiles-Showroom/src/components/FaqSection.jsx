import React from 'react';
import { ChevronRight } from 'lucide-react';
import { FadeUp } from './animations/MotionWrappers';
import { FAQS, STORE } from '../config/seo';

const FaqSection = () => (
  <section id="faq" className="py-14 md:py-20 bg-brand-lightBg">
    <div className="max-w-[1400px] mx-auto px-4 sm:px-6 grid lg:grid-cols-[1fr_2fr] gap-8 lg:gap-16">
      <FadeUp>
        <h2 className="text-3xl md:text-4xl font-semibold font-luxury text-brand-black mb-3">Common Questions</h2>
        <p className="text-brand-textMuted text-base md:text-lg">
          What customers ask before visiting our {STORE.city} showroom.
        </p>
      </FadeUp>
      <div className="divide-y divide-gray-200 border-y border-gray-200">
        {FAQS.map(({ q, a }) => (
          <details key={q} className="group py-4">
            <summary className="flex items-center justify-between gap-4 cursor-pointer list-none [&::-webkit-details-marker]:hidden font-luxury font-semibold text-brand-black hover:text-brand-gold transition-colors">
              <h3 className="text-base md:text-lg">{q}</h3>
              <ChevronRight className="w-5 h-5 shrink-0 text-brand-gold transition-transform group-open:rotate-90" />
            </summary>
            <p className="mt-2 text-sm sm:text-base leading-relaxed text-brand-textMuted">{a}</p>
          </details>
        ))}
      </div>
    </div>
  </section>
);

export default FaqSection;
