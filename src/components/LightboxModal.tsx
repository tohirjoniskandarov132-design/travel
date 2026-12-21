import { useEffect } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { GalleryItem } from '../data/samarkandData';
import { SmartImage } from './SmartImage';

interface LightboxModalProps {
  items: GalleryItem[];
  activeIndex: number | null;
  onClose: () => void;
  onChangeIndex: (index: number) => void;
}

export function LightboxModal({
  items,
  activeIndex,
  onClose,
  onChangeIndex,
}: LightboxModalProps) {
  useEffect(() => {
    if (activeIndex === null) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowRight') {
        onChangeIndex((activeIndex + 1) % items.length);
      } else if (e.key === 'ArrowLeft') {
        onChangeIndex((activeIndex - 1 + items.length) % items.length);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [activeIndex, items.length, onClose, onChangeIndex]);

  if (activeIndex === null || !items[activeIndex]) return null;

  const current = items[activeIndex];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={current.title}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 p-4 sm:p-8"
      onClick={onClose}
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Galereyani yopish"
        className="absolute top-4 right-4 sm:top-6 sm:right-6 z-20 w-11 h-11 flex items-center justify-center text-[#F5F3EE] hover:text-[#E0BE6E] bg-white/5 hover:bg-white/10 rounded-sm transition-colors cursor-pointer"
      >
        <X className="w-6 h-6" />
      </button>

      {items.length > 1 && (
        <>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onChangeIndex((activeIndex - 1 + items.length) % items.length);
            }}
            aria-label="Oldingi rasm"
            className="absolute left-3 sm:left-6 z-20 w-11 h-11 flex items-center justify-center text-[#F5F3EE] hover:text-[#E0BE6E] bg-black/60 hover:bg-black/80 border border-white/15 rounded-sm transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onChangeIndex((activeIndex + 1) % items.length);
            }}
            aria-label="Keyingi rasm"
            className="absolute right-3 sm:right-6 z-20 w-11 h-11 flex items-center justify-center text-[#F5F3EE] hover:text-[#E0BE6E] bg-black/60 hover:bg-black/80 border border-white/15 rounded-sm transition-colors cursor-pointer"
          >
            <ChevronRight className="w-6 h-6" />
          </button>
        </>
      )}

      <figure
        className="relative max-w-5xl w-full flex flex-col items-center"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-full max-h-[76vh] aspect-[16/10] flex items-center justify-center overflow-hidden bg-black">
          <SmartImage
            src={current.image}
            alt={current.title}
            loading="eager"
            className="w-full h-full object-contain"
          />
        </div>
        <figcaption className="mt-4 text-center px-4">
          <p className="font-display text-2xl sm:text-3xl text-white">
            {current.title}
          </p>
          <p className="mt-1 text-xs sm:text-sm text-[#CFC9BC] tabular-nums">
            {current.location} · {current.category} · {activeIndex + 1} / {items.length}
          </p>
        </figcaption>
      </figure>
    </div>
  );
}
