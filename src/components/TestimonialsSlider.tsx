import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Star } from 'lucide-react';
import { TESTIMONIALS } from '../data/samarkandData';

export function TestimonialsSlider() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const timer = window.setInterval(() => {
      setActive((prev) => (prev + 1) % TESTIMONIALS.length);
    }, 6500);
    return () => window.clearInterval(timer);
  }, [paused]);

  const current = TESTIMONIALS[active];

  const goPrev = () => {
    setActive((prev) => (prev - 1 + TESTIMONIALS.length) % TESTIMONIALS.length);
  };

  const goNext = () => {
    setActive((prev) => (prev + 1) % TESTIMONIALS.length);
  };

  return (
    <section
      aria-label="Mijozlar fikrlari"
      className="bg-[#FAF9F6] text-[#141413] py-20 lg:py-28 border-t border-black/8"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="max-w-5xl mx-auto px-5 sm:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <p className="text-xs sm:text-sm font-medium tracking-[0.18em] text-[#9E7C2F] mb-3">
            Mijozlar fikrlari
          </p>
          <h2 className="font-display text-3xl sm:text-5xl font-semibold text-[#0A0A0A] leading-tight [text-wrap:balance]">
            Mehmonlarimiz Samarqand safarini qanday eslaydi
          </h2>
        </div>

        <div className="relative bg-white border border-black/10 p-8 sm:p-12 md:p-14 rounded-sm">
          <div className="flex items-center justify-center gap-1 mb-6" aria-label={`${current.rating} yulduzdan 5`}>
            {Array.from({ length: current.rating }).map((_, idx) => (
              <Star
                key={idx}
                className="w-4 h-4 fill-[#C8A24A] text-[#C8A24A]"
                aria-hidden="true"
              />
            ))}
          </div>

          <blockquote className="font-display text-2xl sm:text-3xl md:text-[2rem] text-center text-[#141413] leading-snug max-w-3xl mx-auto [text-wrap:balance]">
            “{current.quote}”
          </blockquote>

          <div className="mt-8 text-center">
            <p className="text-base font-semibold text-[#0A0A0A]">
              {current.name}
            </p>
            <p className="mt-1 text-sm text-[#5E594F]">
              {current.role} · {current.tour} · {current.date}
            </p>
          </div>

          <div className="mt-10 flex items-center justify-between gap-4 pt-6 border-t border-black/8">
            <button
              type="button"
              onClick={goPrev}
              aria-label="Oldingi fikr"
              className="w-11 h-11 flex items-center justify-center border border-black/15 hover:border-[#C8A24A] hover:text-[#9E7C2F] rounded-sm transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2.5" role="tablist" aria-label="Fikrlar slaydlari">
              {TESTIMONIALS.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={idx === active}
                  aria-label={`${item.name} fikri`}
                  onClick={() => setActive(idx)}
                  className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                    idx === active
                      ? 'w-8 bg-[#C8A24A]'
                      : 'w-2 bg-black/20 hover:bg-black/40'
                  }`}
                />
              ))}
            </div>

            <button
              type="button"
              onClick={goNext}
              aria-label="Keyingi fikr"
              className="w-11 h-11 flex items-center justify-center border border-black/15 hover:border-[#C8A24A] hover:text-[#9E7C2F] rounded-sm transition-colors cursor-pointer"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
