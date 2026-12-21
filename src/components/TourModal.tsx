import { useEffect } from 'react';
import { Check, Clock, X } from 'lucide-react';
import { TourPackage } from '../data/samarkandData';
import { SmartImage } from './SmartImage';

interface TourModalProps {
  tour: TourPackage | null;
  onClose: () => void;
  onBookTour: (tourId: TourPackage['id']) => void;
}

export function TourModal({ tour, onClose, onBookTour }: TourModalProps) {
  useEffect(() => {
    if (!tour) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [tour, onClose]);

  if (!tour) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="tour-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/80 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-3xl max-h-[90vh] overflow-y-auto bg-[#121110] border border-[#C8A24A]/30 rounded-sm text-[#F5F3EE] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Oynani yopish"
          className="absolute top-4 right-4 z-10 w-10 h-10 flex items-center justify-center bg-black/70 hover:bg-[#C8A24A] text-[#F5F3EE] hover:text-[#0A0A0A] rounded-sm transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="aspect-[16/9] w-full overflow-hidden bg-[#1A1916]">
          <SmartImage src={tour.image} alt={tour.title} loading="eager" />
        </div>

        <div className="p-6 sm:p-8">
          <div className="flex flex-wrap items-center gap-3 text-xs sm:text-sm text-[#E0BE6E] mb-3">
            <span className="inline-flex items-center gap-1.5">
              <Clock className="w-4 h-4" aria-hidden="true" />
              {tour.duration}
            </span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums font-semibold">
              {tour.price} ({tour.priceNote})
            </span>
          </div>

          <h3
            id="tour-modal-title"
            className="font-display text-3xl sm:text-4xl font-semibold text-white leading-tight"
          >
            {tour.title}
          </h3>

          <p className="mt-4 text-sm sm:text-base text-[#CFC9BC] leading-relaxed">
            {tour.fullDesc}
          </p>

          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-8 pt-6 border-t border-white/10">
            <div>
              <h4 className="text-sm font-semibold text-[#E0BE6E] mb-4">
                Sayohat dasturi
              </h4>
              <ul className="space-y-2.5 text-sm text-[#E5DFD3]">
                {tour.highlights.map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <span
                      aria-hidden="true"
                      className="mt-2 w-1.5 h-1.5 rounded-full bg-[#C8A24A] shrink-0"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="text-sm font-semibold text-[#E0BE6E] mb-4">
                Narx ichiga kiradi
              </h4>
              <ul className="space-y-2.5 text-sm text-[#E5DFD3]">
                {tour.includes.map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <Check
                      className="w-4 h-4 text-[#C8A24A] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="mt-8 pt-6 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="text-xs text-[#A39E93] block">Boshlang‘ich narx</span>
              <span className="font-display text-3xl font-semibold text-[#E0BE6E] tabular-nums">
                {tour.price}
              </span>{' '}
              <span className="text-xs text-[#CFC9BC]">{tour.priceNote}</span>
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-3 text-sm font-medium text-[#E5DFD3] border border-white/20 hover:border-[#C8A24A] rounded-sm transition-colors cursor-pointer whitespace-nowrap"
              >
                Yopish
              </button>
              <button
                type="button"
                onClick={() => {
                  const id = tour.id;
                  onClose();
                  onBookTour(id);
                }}
                className="gold-shimmer-btn px-6 py-3 text-sm font-semibold text-[#0A0A0A] bg-[#C8A24A] hover:bg-[#E0BE6E] rounded-sm transition-colors cursor-pointer whitespace-nowrap"
              >
                Buyurtma berish
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
