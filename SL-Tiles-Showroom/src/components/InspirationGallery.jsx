import React, { useState, useEffect, useRef } from 'react';
import { FadeUp } from './animations/MotionWrappers';
import { ChevronLeft, ChevronRight } from 'lucide-react';

// Flat top-down floor textures behind the room template. Keep these files in public/textures:
// images linked from other websites get blocked or deleted without notice.
const floorTiles = [
  { name: "Classic Carrara Marble", image: "/textures/carrara-marble.webp" },
  { name: "Crema Marfil Vitrified", image: "/textures/crema-marfil.webp" },
  { name: "Industrial Grey Concrete", image: "/textures/grey-concrete.webp" },
  { name: "Art Deco Geometric Tile", image: "/textures/art-deco-fan.webp", repeat: true },
  { name: "Natural Timber Plank", image: "/textures/timber-plank.webp" },
  { name: "White Statuario Marble", image: "/textures/statuario-white.webp" },
  { name: "Polished Calacatta Gold", image: "/textures/calacatta-gold.webp" },
  { name: "Alpine Valley Granite", image: "/textures/alpine-granite.webp" }
];

const InspirationGallery = () => {
  const [activeIndex, setActiveIndex] = useState(0);
  const intervalRef = useRef(null);

  // Auto-scroll through tiles
  useEffect(() => {
    intervalRef.current = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % floorTiles.length);
    }, 3000);
    return () => clearInterval(intervalRef.current);
  }, []);

  const goTo = (idx) => {
    setActiveIndex(idx);
    if (intervalRef.current) clearInterval(intervalRef.current);
    intervalRef.current = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % floorTiles.length);
    }, 3000);
  };

  const goPrev = () => goTo((activeIndex - 1 + floorTiles.length) % floorTiles.length);
  const goNext = () => goTo((activeIndex + 1) % floorTiles.length);

  const activeTile = floorTiles[activeIndex];

  return (
    <section id="inspiration" className="py-12 sm:py-16 bg-brand-lightBg">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6">
        <FadeUp>
          <div className="text-center mb-8 sm:mb-10">
            <h2 className="text-3xl md:text-4xl font-semibold text-brand-black font-luxury mb-3">
              Visualise Your Space
            </h2>
            <p className="text-brand-textMuted text-base sm:text-lg max-w-xl mx-auto">
              See how our floor tiles transform a luxury living room. Swipe through to find your perfect surface.
            </p>
          </div>
        </FadeUp>

        <FadeUp delay={0.15}>
          <div className="relative mx-auto" style={{ maxWidth: '1020px' }}>
            {/* Visualizer Container */}
            <div className="relative w-full overflow-hidden rounded-lg sm:rounded-xl shadow-2xl shadow-black/15" style={{ aspectRatio: '16/9' }}>

              {/* BACK LAYER — Realistic Tiled Floor Pattern */}
              <div className="absolute inset-0 z-0 bg-neutral-900 overflow-hidden">
                <div
                  key={activeIndex}
                  className="w-full h-full animate-fadeIn"
                  style={{
                    backgroundImage: `url("${activeTile.image}")`,
                    backgroundRepeat: activeTile.repeat ? 'repeat' : 'no-repeat',
                    backgroundSize: activeTile.repeat ? '220px 220px' : 'cover',
                    backgroundPosition: 'center center'
                  }}
                />
              </div>

              {/* FRONT LAYER — Room template overlay */}
              <div className="absolute inset-0 z-10 pointer-events-none">
                <img
                  src="/Tile_Temp.webp"
                  alt="Living room template"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            {/* Navigation Arrows */}
            <button
              onClick={goPrev}
              className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 z-20 w-9 h-9 sm:w-11 sm:h-11 bg-white/90 hover:bg-white rounded-full flex items-center justify-center shadow-lg transition-all duration-200 hover:scale-105 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold"
              aria-label="Previous tile"
            >
              <ChevronLeft size={18} className="text-brand-black" />
            </button>
            <button
              onClick={goNext}
              className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 z-20 w-9 h-9 sm:w-11 sm:h-11 bg-white/90 hover:bg-white rounded-full flex items-center justify-center shadow-lg transition-all duration-200 hover:scale-105 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold"
              aria-label="Next tile"
            >
              <ChevronRight size={18} className="text-brand-black" />
            </button>

            {/* Current Tile Name Badge */}
            <div className="absolute bottom-3 sm:bottom-5 left-1/2 -translate-x-1/2 z-20 bg-black/70 backdrop-blur-sm text-white px-4 py-2 rounded-full text-xs font-medium tracking-wide shadow-lg">
              {activeTile.name}
            </div>
          </div>

          {/* Tile Strip Thumbnails */}
          <div className="mt-5 sm:mt-6 flex items-center justify-center gap-2 sm:gap-3 overflow-x-auto pb-2 px-4">
            {floorTiles.map((tile, idx) => (
              <button
                key={idx}
                onClick={() => goTo(idx)}
                className={`shrink-0 w-12 h-12 sm:w-14 sm:h-14 rounded-lg overflow-hidden border-2 transition-all duration-300 focus:outline-none ${activeIndex === idx
                    ? 'border-brand-gold shadow-md shadow-brand-gold/30 scale-105'
                    : 'border-transparent opacity-60 hover:opacity-100 hover:border-gray-300'
                  }`}
                aria-label={tile.name}
              >
                <img
                  src={tile.image}
                  alt={tile.name}
                  className="w-full h-full object-cover"
                />
              </button>
            ))}
          </div>
        </FadeUp>
      </div>
    </section>
  );
};

export default InspirationGallery;
