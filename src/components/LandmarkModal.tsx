import { useEffect } from 'react';
import { Clock, MapPin, X } from 'lucide-react';
import { Landmark } from '../data/samarkandData';
import { SmartImage } from './SmartImage';

interface LandmarkModalProps {
  landmark: Landmark | null;
  onClose: () => void;
  onShowOnMap: (landmark: Landmark) => void;
}

export function LandmarkModal({
  landmark,
  onClose,
  onShowOnMap,
}: LandmarkModalProps) {
  useEffect(() => {
    if (!landmark) return;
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
  }, [landmark, onClose]);

  if (!landmark) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="landmark-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/80 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-[#FAF9F6] text-[#141413] rounded-sm shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Oynani yopish"
          className="absolute top-4 right-4 z-10 w-10 h-10 flex items-center justify-center bg-black/70 hover:bg-[#C8A24A] text-white hover:text-[#0A0A0A] rounded-sm transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="aspect-[16/10] w-full overflow-hidden bg-[#E7E3D8]">
          <SmartImage src={landmark.image} alt={landmark.name} loading="eager" />
        </div>

        <div className="p-6 sm:p-8">
          <div className="flex flex-wrap items-center gap-2.5 text-xs sm:text-sm text-[#7A6228] font-medium mb-2">
            <span>{landmark.era}</span>
            <span aria-hidden="true">·</span>
            <span>{landmark.category}</span>
          </div>

          <h3
            id="landmark-modal-title"
            className="font-display text-3xl sm:text-4xl font-semibold text-[#0A0A0A]"
          >
            {landmark.name}
          </h3>

          <p className="mt-4 text-sm sm:text-base text-[#3D3A34] leading-relaxed">
            {landmark.detailDesc}
          </p>

          <div className="mt-6 pt-5 border-t border-black/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <span className="inline-flex items-center gap-2 text-sm text-[#5E594F]">
              <Clock className="w-4 h-4 text-[#9E7C2F]" aria-hidden="true" />
              Tavsiya etiladigan vaqt: {landmark.visitDuration}
            </span>
            <button
              type="button"
              onClick={() => {
                const chosen = landmark;
                onClose();
                onShowOnMap(chosen);
              }}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-[#0A0A0A] bg-[#C8A24A] hover:bg-[#E0BE6E] rounded-sm transition-colors cursor-pointer whitespace-nowrap"
            >
              <MapPin className="w-4 h-4" aria-hidden="true" />
              <span>Xaritada ko‘rish</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
