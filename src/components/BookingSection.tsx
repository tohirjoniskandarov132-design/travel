import { FormEvent, useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  Phone,
  Send,
} from 'lucide-react';
import {
  AGENCY_CONTACT,
  TOUR_PACKAGES,
  TourPackage,
} from '../data/samarkandData';

interface BookingSectionProps {
  selectedTourId: TourPackage['id'];
  onTourChange: (tourId: TourPackage['id']) => void;
}

interface BookingResponse {
  ok: boolean;
  bookingId?: string;
  saved?: boolean;
  telegramSent?: boolean;
  telegramStatus?: 'sent' | 'not_configured' | 'failed';
  message?: string;
  error?: string;
  fieldErrors?: Record<string, string>;
}

function getTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function BookingSection({
  selectedTourId,
  onTourChange,
}: BookingSectionProps) {
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [tourDate, setTourDate] = useState(getTodayIso());
  const [guests, setGuests] = useState(2);
  const [notes, setNotes] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [result, setResult] = useState<BookingResponse | null>(null);

  useEffect(() => {
    setFieldErrors((prev) => {
      if (!prev.tourId) return prev;
      const next = { ...prev };
      delete next.tourId;
      return next;
    });
  }, [selectedTourId]);

  const validateClient = (): Record<string, string> => {
    const errors: Record<string, string> = {};
    if (fullName.trim().length < 3) {
      errors.fullName = 'Ism va familiyangizni to‘liq kiriting.';
    }
    const digits = phone.replace(/\D/g, '');
    if (digits.length < 9 || digits.length > 15) {
      errors.phone = 'To‘g‘ri telefon raqamini kiriting (masalan, +998 90 123 45 67).';
    }
    if (!tourDate || tourDate < getTodayIso()) {
      errors.tourDate = 'Bugungi yoki kelgusi sanani tanlang.';
    }
    if (!Number.isInteger(guests) || guests < 1 || guests > 30) {
      errors.guests = 'Odamlar soni 1 dan 30 gacha bo‘lishi kerak.';
    }
    return errors;
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setResult(null);

    const clientErrors = validateClient();
    if (Object.keys(clientErrors).length > 0) {
      setFieldErrors(clientErrors);
      return;
    }

    setFieldErrors({});
    setSubmitting(true);

    try {
      const response = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: fullName.trim(),
          phone: phone.trim(),
          tourId: selectedTourId,
          tourDate,
          guests,
          notes: notes.trim(),
        }),
      });

      const data = (await response.json().catch(() => null)) as BookingResponse | null;

      if (!response.ok || !data || !data.ok) {
        if (data?.fieldErrors) {
          setFieldErrors(data.fieldErrors);
        }
        setResult({
          ok: false,
          saved: false,
          error:
            data?.error ??
            'Server bilan aloqa o‘rnatilmadi. Iltimos, qayta urinib ko‘ring yoki telefon orqali bog‘laning.',
        });
        return;
      }

      setResult(data);
      if (data.saved) {
        setFullName('');
        setPhone('');
        setNotes('');
        setGuests(2);
      }
    } catch {
      setResult({
        ok: false,
        saved: false,
        error:
          'Buyurtmani yuborishda tarmoq xatoligi yuz berdi. Internet aloqasini tekshirib, qayta urinib ko‘ring.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const activeTour = TOUR_PACKAGES.find((t) => t.id === selectedTourId);

  return (
    <section
      id="buyurtma"
      className="bg-[#0A0A0A] text-[#F5F3EE] py-20 lg:py-28 border-t border-white/10"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          <div className="lg:col-span-5">
            <p className="text-xs sm:text-sm font-medium tracking-[0.18em] text-[#E0BE6E] mb-3">
              Onlayn buyurtma
            </p>
            <h2 className="font-display text-3xl sm:text-5xl font-semibold text-white leading-tight [text-wrap:balance]">
              Samarqand sayohatingizni bugun band qiling
            </h2>
            <p className="mt-5 text-sm sm:text-base text-[#CFC9BC] leading-relaxed">
              Formani to‘ldirib yuboring — arizangiz to‘g‘ridan-to‘g‘ri serverimizda
              ro‘yxatga olinadi va sizga noyob buyurtma kodi beriladi. Shuningdek,
              menejerimiz Telegram yoki telefon orqali marshrut tafsilotlarini siz bilan
              kelishib oladi.
            </p>

            {activeTour && (
              <div className="mt-8 pt-6 border-t border-white/10">
                <p className="text-xs text-[#A39E93] mb-1">Tanlangan sayohat</p>
                <p className="font-display text-2xl text-white">
                  {activeTour.title}
                </p>
                <p className="mt-1 text-sm text-[#E0BE6E] tabular-nums">
                  {activeTour.duration} · {activeTour.price} ({activeTour.priceNote})
                </p>
              </div>
            )}

            <div className="mt-8 pt-6 border-t border-white/10 space-y-3 text-sm text-[#CFC9BC]">
              <p className="flex items-center gap-3">
                <Phone className="w-4 h-4 text-[#C8A24A]" aria-hidden="true" />
                <a
                  href={AGENCY_CONTACT.phoneHref}
                  className="hover:text-[#E0BE6E] transition-colors tabular-nums"
                >
                  {AGENCY_CONTACT.phoneDisplay}
                </a>
              </p>
              <p className="flex items-center gap-3">
                <Send className="w-4 h-4 text-[#C8A24A]" aria-hidden="true" />
                <a
                  href={AGENCY_CONTACT.telegramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#E0BE6E] transition-colors"
                >
                  {AGENCY_CONTACT.telegramHandle}
                </a>
              </p>
            </div>
          </div>

          <div className="lg:col-span-7 bg-[#141413] border border-[#C8A24A]/25 p-6 sm:p-10 rounded-sm">
            <form onSubmit={handleSubmit} noValidate className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label
                    htmlFor="booking-fullname"
                    className="block text-xs font-medium text-[#E5DFD3] mb-2"
                  >
                    Ism familiya *
                  </label>
                  <input
                    id="booking-fullname"
                    name="fullName"
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Masalan, Azizbek Rahimov"
                    className="w-full px-4 py-3 bg-[#0A0A0A] border border-white/15 focus:border-[#C8A24A] focus:outline-none text-sm text-white placeholder:text-[#78746B] rounded-sm transition-colors"
                  />
                  {fieldErrors.fullName && (
                    <p className="mt-1.5 text-xs text-rose-400">
                      {fieldErrors.fullName}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="booking-phone"
                    className="block text-xs font-medium text-[#E5DFD3] mb-2"
                  >
                    Telefon raqami *
                  </label>
                  <input
                    id="booking-phone"
                    name="phone"
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+998 90 123 45 67"
                    className="w-full px-4 py-3 bg-[#0A0A0A] border border-white/15 focus:border-[#C8A24A] focus:outline-none text-sm text-white placeholder:text-[#78746B] rounded-sm transition-colors tabular-nums"
                  />
                  {fieldErrors.phone && (
                    <p className="mt-1.5 text-xs text-rose-400">
                      {fieldErrors.phone}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label
                  htmlFor="booking-tour"
                  className="block text-xs font-medium text-[#E5DFD3] mb-2"
                >
                  Sayohat turi *
                </label>
                <select
                  id="booking-tour"
                  name="tourId"
                  value={selectedTourId}
                  onChange={(e) => onTourChange(e.target.value as TourPackage['id'])}
                  className="w-full px-4 py-3 bg-[#0A0A0A] border border-white/15 focus:border-[#C8A24A] focus:outline-none text-sm text-white rounded-sm transition-colors"
                >
                  {TOUR_PACKAGES.map((tour) => (
                    <option key={tour.id} value={tour.id}>
                      {tour.title} — {tour.price}
                    </option>
                  ))}
                </select>
                {fieldErrors.tourId && (
                  <p className="mt-1.5 text-xs text-rose-400">
                    {fieldErrors.tourId}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label
                    htmlFor="booking-date"
                    className="block text-xs font-medium text-[#E5DFD3] mb-2"
                  >
                    Sayohat sanasi *
                  </label>
                  <input
                    id="booking-date"
                    name="tourDate"
                    type="date"
                    min={getTodayIso()}
                    required
                    value={tourDate}
                    onChange={(e) => setTourDate(e.target.value)}
                    className="w-full px-4 py-3 bg-[#0A0A0A] border border-white/15 focus:border-[#C8A24A] focus:outline-none text-sm text-white rounded-sm transition-colors tabular-nums [color-scheme:dark]"
                  />
                  {fieldErrors.tourDate && (
                    <p className="mt-1.5 text-xs text-rose-400">
                      {fieldErrors.tourDate}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="booking-guests"
                    className="block text-xs font-medium text-[#E5DFD3] mb-2"
                  >
                    Odamlar soni *
                  </label>
                  <input
                    id="booking-guests"
                    name="guests"
                    type="number"
                    min={1}
                    max={30}
                    required
                    value={guests}
                    onChange={(e) =>
                      setGuests(Math.max(1, Math.min(30, Number(e.target.value) || 1)))
                    }
                    className="w-full px-4 py-3 bg-[#0A0A0A] border border-white/15 focus:border-[#C8A24A] focus:outline-none text-sm text-white rounded-sm transition-colors tabular-nums"
                  />
                  {fieldErrors.guests && (
                    <p className="mt-1.5 text-xs text-rose-400">
                      {fieldErrors.guests}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label
                  htmlFor="booking-notes"
                  className="block text-xs font-medium text-[#E5DFD3] mb-2"
                >
                  Qo‘shimcha izoh
                </label>
                <textarea
                  id="booking-notes"
                  name="notes"
                  rows={3}
                  maxLength={800}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Gid tili, aeroportdan kutib olish yoki maxsus istaklaringiz..."
                  className="w-full px-4 py-3 bg-[#0A0A0A] border border-white/15 focus:border-[#C8A24A] focus:outline-none text-sm text-white placeholder:text-[#78746B] rounded-sm transition-colors resize-y"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="gold-shimmer-btn w-full py-3.5 px-6 text-sm sm:text-base font-semibold text-[#0A0A0A] bg-[#C8A24A] hover:bg-[#E0BE6E] disabled:opacity-60 disabled:cursor-not-allowed rounded-sm transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                    <span>Yuborilmoqda...</span>
                  </>
                ) : (
                  <span>Buyurtmani yuborish</span>
                )}
              </button>

              {result && (
                <div
                  role="status"
                  aria-live="polite"
                  className={`p-4 rounded-sm border text-sm flex items-start gap-3 ${
                    result.ok
                      ? result.telegramSent
                        ? 'bg-emerald-950/50 border-emerald-500/40 text-emerald-100'
                        : 'bg-amber-950/50 border-amber-500/40 text-amber-100'
                      : 'bg-rose-950/50 border-rose-500/40 text-rose-100'
                  }`}
                >
                  {result.ok ? (
                    <CheckCircle2
                      className="w-5 h-5 shrink-0 mt-0.5 text-[#E0BE6E]"
                      aria-hidden="true"
                    />
                  ) : (
                    <AlertCircle
                      className="w-5 h-5 shrink-0 mt-0.5 text-rose-400"
                      aria-hidden="true"
                    />
                  )}
                  <div className="space-y-1">
                    {result.ok && result.bookingId && (
                      <p className="font-semibold tabular-nums">
                        Buyurtma kodi: {result.bookingId}
                      </p>
                    )}
                    <p>{result.ok ? result.message : result.error}</p>
                  </div>
                </div>
              )}
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
