import { useEffect, useState } from 'react';
import { ArrowDown } from 'lucide-react';
import { HERO_VIDEO_URL, IMAGES } from '../data/samarkandData';

interface HeroSectionProps {
  onStartJourney: () => void;
  onViewTours: () => void;
}

export function HeroSection({ onStartJourney, onViewTours }: HeroSectionProps) {
  const [parallaxY, setParallaxY] = useState(0);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    let rafId = 0;
    const onScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        const y = Math.min(window.scrollY, window.innerHeight);
        setParallaxY(y * 0.22);
      });
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  return (
    <section
      id="bosh-sahifa"
      className="relative w-full h-[100svh] min-h-[620px] overflow-hidden bg-[#0A0A0A] flex items-center justify-center"
    >
      <div
        className="absolute inset-0 w-full h-full will-change-transform"
        style={{ transform: `translate3d(0, ${parallaxY}px, 0) scale(1.06)` }}
      >
        <video
          src={HERO_VIDEO_URL}
          poster={IMAGES.registan}
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          className="w-full h-full object-cover object-center"
        />
      </div>

      {/* Layered contrast scrim so text stays crystal clear over every video frame */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-b from-black/80 via-black/48 to-black/82"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(0,0,0,0.2)_0%,rgba(0,0,0,0.68)_100%)]"
      />

      <div className="relative z-10 max-w-4xl mx-auto px-6 text-center">
        <p className="text-xs sm:text-sm tracking-[0.28em] text-[#E0BE6E] mb-5 font-medium">
          O‘zbekiston · Qadimiy Ipak yo‘li
        </p>

        <h1 className="font-display font-semibold text-white tracking-[0.06em] leading-[1.05] text-[clamp(2.6rem,7vw,5.4rem)] [text-wrap:balance] drop-shadow-[0_4px_24px_rgba(0,0,0,0.5)]">
          SAMARKAND TRAVEL
        </h1>

        <div
          aria-hidden="true"
          className="mx-auto my-6 w-20 h-px bg-[#C8A24A]"
        />

        <p className="text-base sm:text-xl md:text-2xl text-[#F0ECE2] font-normal max-w-2xl mx-auto leading-relaxed [text-wrap:balance]">
          “Samarqandning tarixiy go‘zalligini biz bilan kashf eting!”
        </p>

        <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
          <button
            type="button"
            onClick={onStartJourney}
            className="gold-shimmer-btn w-full sm:w-auto px-8 py-3.5 text-sm sm:text-base font-semibold text-[#0A0A0A] bg-[#C8A24A] hover:bg-[#E0BE6E] transition-colors rounded-sm whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E0BE6E]"
          >
            Sayohatni boshlash
          </button>
          <button
            type="button"
            onClick={onViewTours}
            className="w-full sm:w-auto px-8 py-3.5 text-sm sm:text-base font-medium text-[#F5F3EE] border border-[#F5F3EE]/55 hover:border-[#C8A24A] hover:text-[#E0BE6E] bg-black/25 backdrop-blur-sm transition-colors rounded-sm whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C8A24A]"
          >
            Turlarni ko‘rish
          </button>
        </div>
      </div>

      <a
        href="#haqimizda"
        aria-label="Pastga aylantirish"
        className="absolute bottom-7 left-1/2 -translate-x-1/2 z-10 text-[#E0BE6E]/85 hover:text-[#F5F3EE] transition-colors p-2 focus-visible:outline-2 focus-visible:outline-[#C8A24A]"
      >
        <ArrowDown className="w-5 h-5" />
      </a>
    </section>
  );
}
