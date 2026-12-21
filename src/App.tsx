import { Suspense, lazy, useCallback, useEffect, useState } from 'react';
import {
  ArrowRight,
  Clock,
  Instagram,
  Mail,
  MapPin,
  Phone,
  Send,
  ShieldCheck,
  Users,
  Compass,
} from 'lucide-react';
import {
  AGENCY_CONTACT,
  GALLERY_ITEMS,
  IMAGES,
  LANDMARKS,
  Landmark,
  TOUR_PACKAGES,
  TourPackage,
} from './data/samarkandData';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { ScrollReveal } from './components/ScrollReveal';
import { SmartImage } from './components/SmartImage';
import { TourModal } from './components/TourModal';
import { LandmarkModal } from './components/LandmarkModal';
import { LightboxModal } from './components/LightboxModal';
import { TestimonialsSlider } from './components/TestimonialsSlider';
import { BookingSection } from './components/BookingSection';

const SamarkandMap = lazy(() =>
  import('./components/SamarkandMap').then((mod) => ({
    default: mod.SamarkandMap,
  }))
);

type GalleryFilter = 'Barchasi' | 'Arxitektura' | 'Madaniyat' | 'Oqshom';

const GALLERY_FILTERS: GalleryFilter[] = [
  'Barchasi',
  'Arxitektura',
  'Madaniyat',
  'Oqshom',
];

const AGENCY_STATS = [
  { value: '12+ yil', label: 'Turizm sohasida amaliy tajriba' },
  { value: '4 800+', label: 'Mamnun mahalliy va xorijiy mehmonlar' },
  { value: '6 til', label: 'O‘zbek, rus, ingliz, turk, fransuz, nemis' },
  { value: '24/7', label: 'Sayohat davomida uzluksiz yordam' },
];

export default function App() {
  const [selectedTourId, setSelectedTourId] =
    useState<TourPackage['id']>('bir-kunlik');
  const [modalTour, setModalTour] = useState<TourPackage | null>(null);
  const [modalLandmark, setModalLandmark] = useState<Landmark | null>(null);
  const [activeMapLandmark, setActiveMapLandmark] = useState<Landmark>(
    LANDMARKS[0]
  );
  const [galleryFilter, setGalleryFilter] = useState<GalleryFilter>('Barchasi');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [quotaExceeded, setQuotaExceeded] = useState(false);

  useEffect(() => {
    const handleQuota = () => setQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', handleQuota);
    return () => window.removeEventListener('gmp-quota-exceeded', handleQuota);
  }, []);

  const filteredGallery =
    galleryFilter === 'Barchasi'
      ? GALLERY_ITEMS
      : GALLERY_ITEMS.filter((item) => item.category === galleryFilter);

  const scrollToSection = useCallback((id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const handleBookTour = useCallback(
    (tourId?: TourPackage['id']) => {
      if (tourId) {
        setSelectedTourId(tourId);
      }
      scrollToSection('buyurtma');
    },
    [scrollToSection]
  );

  const handleShowLandmarkOnMap = useCallback(
    (landmark: Landmark) => {
      setActiveMapLandmark(landmark);
      scrollToSection('aloqa');
    },
    [scrollToSection]
  );

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-[#F5F3EE] overflow-x-clip">
      {quotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-[60] shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}

      <Navbar onBookClick={() => handleBookTour()} />

      <main>
        <HeroSection
          onStartJourney={() => handleBookTour()}
          onViewTours={() => scrollToSection('turlar')}
        />

        {/* Biz haqimizda */}
        <section
          id="haqimizda"
          className="bg-[#FAF9F6] text-[#141413] py-20 lg:py-28"
        >
          <div className="max-w-7xl mx-auto px-5 sm:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-stretch">
              <ScrollReveal className="lg:col-span-6 flex flex-col justify-center">
                <p className="text-xs sm:text-sm font-medium tracking-[0.18em] text-[#9E7C2F] mb-3">
                  Biz haqimizda
                </p>
                <h2 className="font-display text-3xl sm:text-5xl font-semibold text-[#0A0A0A] leading-[1.08] [text-wrap:balance]">
                  Tarixni hurmat, sayohatchini esa qulaylik bilan kutib olamiz
                </h2>
                <p className="mt-6 text-base text-[#3D3A34] leading-relaxed max-w-xl">
                  Samarkand Travel — Samarqand shahrida faoliyat yurituvchi
                  mahalliy sayohat agentligi. Biz har bir mehmon uchun shablon
                  ekskursiya emas, balki shaharning boy merosi, me’moriy sirlari
                  va samimiy mehmondo‘stligini chuqur his ettiradigan unutilmas
                  marshrutlar tayyorlaymiz.
                </p>
                <p className="mt-4 text-base text-[#3D3A34] leading-relaxed max-w-xl">
                  Litsenziyaga ega tarixchi gidlar, toza va qulay transport,
                  mehmonxonalarni aniq tanlash hamda 24/7 ko‘mak orqali safaringiz
                  osoyishta va mazmunli o‘tishiga kafolat beramiz.
                </p>

                <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-6 pt-8 border-t border-black/10">
                  <div>
                    <ShieldCheck
                      className="w-5 h-5 text-[#9E7C2F] mb-2.5"
                      aria-hidden="true"
                    />
                    <h3 className="text-sm font-semibold text-[#0A0A0A] font-sans">
                      Ishonchli xizmat
                    </h3>
                    <p className="mt-1 text-xs text-[#5E594F] leading-relaxed">
                      Shaffof narxlar, rasmiy shartnoma va o‘z vaqtida yetkazib
                      berish.
                    </p>
                  </div>
                  <div>
                    <Compass
                      className="w-5 h-5 text-[#9E7C2F] mb-2.5"
                      aria-hidden="true"
                    />
                    <h3 className="text-sm font-semibold text-[#0A0A0A] font-sans">
                      Mualliflik marshrutlar
                    </h3>
                    <p className="mt-1 text-xs text-[#5E594F] leading-relaxed">
                      Asosiy obidalar bilan birga sokin mahallalar va
                      ustaxonalar.
                    </p>
                  </div>
                  <div>
                    <Users
                      className="w-5 h-5 text-[#9E7C2F] mb-2.5"
                      aria-hidden="true"
                    />
                    <h3 className="text-sm font-semibold text-[#0A0A0A] font-sans">
                      Tajribali gidlar
                    </h3>
                    <p className="mt-1 text-xs text-[#5E594F] leading-relaxed">
                      Tarixni jonli hikoya qilib beruvchi ko‘p tilli
                      mutaxassislar.
                    </p>
                  </div>
                </div>
              </ScrollReveal>

              <ScrollReveal delayMs={120} className="lg:col-span-6">
                <div className="relative h-full min-h-[340px] lg:min-h-[460px] rounded-sm overflow-hidden border border-black/10">
                  <SmartImage
                    src={IMAGES.registan}
                    alt="Registon maydoni — quyosh botishidagi oltin manzara"
                    className="w-full h-full object-cover"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent"
                  />
                  <p className="absolute bottom-5 left-5 right-5 text-sm text-[#F5F3EE] font-medium">
                    Samarqandning yuragi — Registon ansambli
                  </p>
                </div>
              </ScrollReveal>
            </div>

            <div className="mt-16 pt-10 border-t border-black/12 grid grid-cols-2 lg:grid-cols-4 gap-8">
              {AGENCY_STATS.map((stat) => (
                <div key={stat.value}>
                  <p className="font-display text-4xl sm:text-5xl font-semibold text-[#0A0A0A] tabular-nums">
                    {stat.value}
                  </p>
                  <p className="mt-2 text-xs sm:text-sm text-[#5E594F]">
                    {stat.label}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Sayohat turlari */}
        <section
          id="turlar"
          className="bg-[#0A0A0A] text-[#F5F3EE] py-20 lg:py-28"
        >
          <div className="max-w-7xl mx-auto px-5 sm:px-8">
            <ScrollReveal className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
              <div className="max-w-2xl">
                <p className="text-xs sm:text-sm font-medium tracking-[0.18em] text-[#E0BE6E] mb-3">
                  Sayohat turlari
                </p>
                <h2 className="font-display text-3xl sm:text-5xl font-semibold text-white leading-tight [text-wrap:balance]">
                  Har bir sayohatchi uchun moslashtirilgan dasturlar
                </h2>
              </div>
              <p className="text-sm text-[#CFC9BC] max-w-sm">
                Qisqa bir kunlik ekskursiyadan tortib, to‘liq premium va oilaviy
                dasturlargacha istalgan turga onlayn buyurtma bering.
              </p>
            </ScrollReveal>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {TOUR_PACKAGES.map((tour, index) => (
                <ScrollReveal
                  key={tour.id}
                  delayMs={index * 70}
                  className={tour.featured ? 'lg:col-span-2' : ''}
                >
                  <article className="group h-full flex flex-col bg-[#141413] border border-white/10 hover:border-[#C8A24A]/50 rounded-sm overflow-hidden transition-colors duration-300">
                    <div
                      className={`relative overflow-hidden bg-[#1D1C18] ${
                        tour.featured
                          ? 'aspect-[16/9] lg:aspect-[21/10]'
                          : 'aspect-[4/3]'
                      }`}
                    >
                      <SmartImage
                        src={tour.image}
                        alt={tour.title}
                        className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                      />
                      <div
                        aria-hidden="true"
                        className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/10 to-transparent"
                      />
                    </div>

                    <div className="flex-1 p-6 sm:p-7 flex flex-col">
                      <div className="flex flex-wrap items-center gap-2.5 text-xs text-[#E0BE6E] mb-3">
                        <span className="inline-flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                          {tour.duration}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums font-semibold">
                          {tour.price} ({tour.priceNote})
                        </span>
                      </div>

                      <h3 className="font-display text-2xl sm:text-3xl font-semibold text-white leading-snug">
                        {tour.title}
                      </h3>

                      <p className="mt-3 text-sm text-[#CFC9BC] leading-relaxed flex-1">
                        {tour.shortDesc}
                      </p>

                      <div className="mt-6 pt-5 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
                        <button
                          type="button"
                          onClick={() => setModalTour(tour)}
                          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#E5DFD3] hover:text-[#E0BE6E] transition-colors cursor-pointer whitespace-nowrap"
                        >
                          <span>Batafsil ma’lumot</span>
                          <ArrowRight
                            className="w-4 h-4 transition-transform group-hover:translate-x-0.5"
                            aria-hidden="true"
                          />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleBookTour(tour.id)}
                          className="gold-shimmer-btn px-5 py-2.5 text-xs sm:text-sm font-semibold text-[#0A0A0A] bg-[#C8A24A] hover:bg-[#E0BE6E] rounded-sm transition-colors cursor-pointer whitespace-nowrap"
                        >
                          Buyurtma berish
                        </button>
                      </div>
                    </div>
                  </article>
                </ScrollReveal>
              ))}
            </div>
          </div>
        </section>

        {/* Mashhur tarixiy joylar */}
        <section
          id="joylar"
          className="bg-[#FAF9F6] text-[#141413] py-20 lg:py-28"
        >
          <div className="max-w-7xl mx-auto px-5 sm:px-8">
            <ScrollReveal className="max-w-2xl mb-14">
              <p className="text-xs sm:text-sm font-medium tracking-[0.18em] text-[#9E7C2F] mb-3">
                Mashhur tarixiy joylar
              </p>
              <h2 className="font-display text-3xl sm:text-5xl font-semibold text-[#0A0A0A] leading-tight [text-wrap:balance]">
                Asrlar ruhini saqlab kelayotgan Samarqand durdonalari
              </h2>
            </ScrollReveal>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-10">
              {LANDMARKS.map((landmark, index) => (
                <ScrollReveal key={landmark.id} delayMs={index * 60}>
                  <article className="group h-full flex flex-col bg-white border border-black/10 hover:border-[#C8A24A] rounded-sm overflow-hidden transition-colors duration-300">
                    <button
                      type="button"
                      onClick={() => setModalLandmark(landmark)}
                      className="block w-full aspect-[4/3] overflow-hidden bg-[#E7E3D8] text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C8A24A]"
                    >
                      <SmartImage
                        src={landmark.image}
                        alt={landmark.name}
                        className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                      />
                    </button>

                    <div className="flex-1 p-6 flex flex-col">
                      <p className="text-xs text-[#7A6228] font-medium mb-2">
                        {landmark.era} · {landmark.category}
                      </p>
                      <h3 className="font-display text-2xl sm:text-[1.75rem] font-semibold text-[#0A0A0A] leading-snug">
                        {landmark.name}
                      </h3>
                      <p className="mt-2.5 text-sm text-[#4A463E] leading-relaxed flex-1">
                        {landmark.shortDesc}
                      </p>

                      <div className="mt-5 pt-4 border-t border-black/8 flex items-center justify-between gap-3">
                        <button
                          type="button"
                          onClick={() => setModalLandmark(landmark)}
                          className="text-sm font-medium text-[#0A0A0A] hover:text-[#9E7C2F] transition-colors cursor-pointer"
                        >
                          Batafsil
                        </button>
                        <button
                          type="button"
                          onClick={() => handleShowLandmarkOnMap(landmark)}
                          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5E594F] hover:text-[#0A0A0A] transition-colors cursor-pointer"
                        >
                          <MapPin className="w-3.5 h-3.5 text-[#9E7C2F]" aria-hidden="true" />
                          <span>Xaritada</span>
                        </button>
                      </div>
                    </div>
                  </article>
                </ScrollReveal>
              ))}
            </div>
          </div>
        </section>

        {/* Galereya */}
        <section
          id="galereya"
          className="bg-[#0A0A0A] text-[#F5F3EE] py-20 lg:py-28"
        >
          <div className="max-w-7xl mx-auto px-5 sm:px-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
              <div>
                <p className="text-xs sm:text-sm font-medium tracking-[0.18em] text-[#E0BE6E] mb-3">
                  Galereya
                </p>
                <h2 className="font-display text-3xl sm:text-5xl font-semibold text-white leading-tight [text-wrap:balance]">
                  Sayohatlardan esda qolarli lahzalar
                </h2>
              </div>

              <div
                role="tablist"
                aria-label="Galereya bo‘limlari"
                className="flex flex-wrap items-center gap-1.5 p-1 bg-[#141413] border border-white/10 rounded-sm self-start md:self-auto"
              >
                {GALLERY_FILTERS.map((tab) => {
                  const active = galleryFilter === tab;
                  return (
                    <button
                      key={tab}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => {
                        setGalleryFilter(tab);
                        setLightboxIndex(null);
                      }}
                      className={`px-4 py-2 text-xs font-medium rounded-sm transition-colors cursor-pointer whitespace-nowrap ${
                        active
                          ? 'bg-[#C8A24A] text-[#0A0A0A]'
                          : 'text-[#CFC9BC] hover:text-white'
                      }`}
                    >
                      {tab}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 auto-rows-[230px] sm:auto-rows-[250px]">
              {filteredGallery.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setLightboxIndex(idx)}
                  aria-label={`${item.title} — katta ko‘rinishda ochish`}
                  className={`group relative overflow-hidden rounded-sm bg-[#141413] border border-white/10 hover:border-[#C8A24A]/60 text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C8A24A] ${
                    galleryFilter === 'Barchasi' ? item.aspectClass ?? '' : ''
                  }`}
                >
                  <SmartImage
                    src={item.image}
                    alt={item.title}
                    className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent opacity-80 group-hover:opacity-95 transition-opacity"
                  />
                  <div className="absolute bottom-4 left-4 right-4">
                    <p className="text-xs text-[#E0BE6E]">{item.location}</p>
                    <p className="font-display text-xl text-white leading-snug mt-0.5">
                      {item.title}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Mijozlar fikrlari */}
        <TestimonialsSlider />

        {/* Buyurtma berish */}
        <BookingSection
          selectedTourId={selectedTourId}
          onTourChange={setSelectedTourId}
        />

        {/* Aloqa va Google Maps xaritasi */}
        <section
          id="aloqa"
          className="bg-[#FAF9F6] text-[#141413] py-20 lg:py-28 border-t border-black/8"
        >
          <div className="max-w-7xl mx-auto px-5 sm:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-start">
              <div className="lg:col-span-5">
                <p className="text-xs sm:text-sm font-medium tracking-[0.18em] text-[#9E7C2F] mb-3">
                  Aloqa
                </p>
                <h2 className="font-display text-3xl sm:text-5xl font-semibold text-[#0A0A0A] leading-tight [text-wrap:balance]">
                  Biz bilan bog‘laning
                </h2>
                <p className="mt-4 text-sm sm:text-base text-[#4A463E] leading-relaxed">
                  Savollaringiz bormi yoki shaxsiy marshrut tuzmoqchimisiz?
                  Mutaxassislarimiz sizga har kuni javob berishga tayyor.
                </p>

                <dl className="mt-8 divide-y divide-black/10 border-y border-black/10">
                  <div className="py-4 flex items-start gap-4">
                    <Phone
                      className="w-5 h-5 text-[#9E7C2F] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <div>
                      <dt className="text-xs text-[#5E594F]">Telefon</dt>
                      <dd className="mt-0.5 font-medium text-[#0A0A0A] tabular-nums">
                        <a
                          href={AGENCY_CONTACT.phoneHref}
                          className="hover:text-[#9E7C2F] transition-colors"
                        >
                          {AGENCY_CONTACT.phoneDisplay}
                        </a>
                      </dd>
                    </div>
                  </div>

                  <div className="py-4 flex items-start gap-4">
                    <Send
                      className="w-5 h-5 text-[#9E7C2F] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <div>
                      <dt className="text-xs text-[#5E594F]">Telegram</dt>
                      <dd className="mt-0.5 font-medium text-[#0A0A0A]">
                        <a
                          href={AGENCY_CONTACT.telegramUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="hover:text-[#9E7C2F] transition-colors"
                        >
                          {AGENCY_CONTACT.telegramHandle}
                        </a>
                      </dd>
                    </div>
                  </div>

                  <div className="py-4 flex items-start gap-4">
                    <Instagram
                      className="w-5 h-5 text-[#9E7C2F] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <div>
                      <dt className="text-xs text-[#5E594F]">Instagram</dt>
                      <dd className="mt-0.5 font-medium text-[#0A0A0A]">
                        <a
                          href={AGENCY_CONTACT.instagramUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="hover:text-[#9E7C2F] transition-colors"
                        >
                          {AGENCY_CONTACT.instagramHandle}
                        </a>
                      </dd>
                    </div>
                  </div>

                  <div className="py-4 flex items-start gap-4">
                    <Mail
                      className="w-5 h-5 text-[#9E7C2F] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <div>
                      <dt className="text-xs text-[#5E594F]">Elektron pochta</dt>
                      <dd className="mt-0.5 font-medium text-[#0A0A0A]">
                        <a
                          href={`mailto:${AGENCY_CONTACT.email}`}
                          className="hover:text-[#9E7C2F] transition-colors"
                        >
                          {AGENCY_CONTACT.email}
                        </a>
                      </dd>
                    </div>
                  </div>

                  <div className="py-4 flex items-start gap-4">
                    <MapPin
                      className="w-5 h-5 text-[#9E7C2F] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <div>
                      <dt className="text-xs text-[#5E594F]">Manzil</dt>
                      <dd className="mt-0.5 font-medium text-[#0A0A0A]">
                        {AGENCY_CONTACT.address}
                      </dd>
                      <dd className="mt-1 text-xs text-[#5E594F]">
                        {AGENCY_CONTACT.hours}
                      </dd>
                    </div>
                  </div>
                </dl>
              </div>

              <div className="lg:col-span-7">
                <Suspense
                  fallback={
                    <div className="w-full h-[420px] md:h-[480px] rounded-sm border border-black/15 bg-[#EFECE4] flex items-center justify-center text-sm text-[#5E594F]">
                      Xarita yuklanmoqda...
                    </div>
                  }
                >
                  <SamarkandMap
                    activeLandmark={activeMapLandmark}
                    onSelectLandmark={setActiveMapLandmark}
                    quotaExceeded={quotaExceeded}
                  />
                </Suspense>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-[#0A0A0A] text-[#F5F3EE] border-t border-[#C8A24A]/20">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-14">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 pb-12 border-b border-white/10">
            <div className="lg:col-span-1">
              <a
                href="#bosh-sahifa"
                className="font-display text-2xl font-semibold tracking-[0.12em] text-white"
              >
                SAMARKAND TRAVEL
              </a>
              <p className="mt-3 text-sm text-[#A39E93] leading-relaxed">
                Samarqandning tarixiy merosi va zamonaviy mehmondo‘stligini
                birlashtiruvchi ishonchli sayohat agentligi.
              </p>
            </div>

            <div>
              <h3 className="text-xs font-semibold tracking-[0.14em] text-[#E0BE6E] mb-4 font-sans">
                Navigatsiya
              </h3>
              <ul className="space-y-2.5 text-sm text-[#CFC9BC]">
                <li>
                  <a href="#bosh-sahifa" className="hover:text-[#E0BE6E] transition-colors">
                    Bosh sahifa
                  </a>
                </li>
                <li>
                  <a href="#haqimizda" className="hover:text-[#E0BE6E] transition-colors">
                    Biz haqimizda
                  </a>
                </li>
                <li>
                  <a href="#turlar" className="hover:text-[#E0BE6E] transition-colors">
                    Sayohat turlari
                  </a>
                </li>
                <li>
                  <a href="#joylar" className="hover:text-[#E0BE6E] transition-colors">
                    Mashhur joylar
                  </a>
                </li>
                <li>
                  <a href="#galereya" className="hover:text-[#E0BE6E] transition-colors">
                    Galereya
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold tracking-[0.14em] text-[#E0BE6E] mb-4 font-sans">
                Ijtimoiy tarmoqlar
              </h3>
              <ul className="space-y-2.5 text-sm text-[#CFC9BC]">
                <li>
                  <a
                    href={AGENCY_CONTACT.telegramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 hover:text-[#E0BE6E] transition-colors"
                  >
                    <Send className="w-4 h-4 text-[#C8A24A]" aria-hidden="true" />
                    <span>Telegram</span>
                  </a>
                </li>
                <li>
                  <a
                    href={AGENCY_CONTACT.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 hover:text-[#E0BE6E] transition-colors"
                  >
                    <Instagram className="w-4 h-4 text-[#C8A24A]" aria-hidden="true" />
                    <span>Instagram</span>
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold tracking-[0.14em] text-[#E0BE6E] mb-4 font-sans">
                Aloqa ma’lumotlari
              </h3>
              <ul className="space-y-2.5 text-sm text-[#CFC9BC]">
                <li className="tabular-nums">
                  <a
                    href={AGENCY_CONTACT.phoneHref}
                    className="hover:text-[#E0BE6E] transition-colors"
                  >
                    {AGENCY_CONTACT.phoneDisplay}
                  </a>
                </li>
                <li>{AGENCY_CONTACT.address}</li>
                <li className="text-[#A39E93]">{AGENCY_CONTACT.hours}</li>
              </ul>
            </div>
          </div>

          <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#8E897E]">
            <p>© {new Date().getFullYear()} Samarkand Travel. Barcha huquqlar himoyalangan.</p>
            <p>
              Xarita ma’lumotlari Google Maps Platform orqali taqdim etiladi (
              <a
                href="https://maps.google.com/help/terms_maps/"
                target="_blank"
                rel="noopener noreferrer"
                className="underline hover:text-[#CFC9BC]"
              >
                foydalanish shartlari
              </a>
              ).
            </p>
          </div>
        </div>
      </footer>

      <TourModal
        tour={modalTour}
        onClose={() => setModalTour(null)}
        onBookTour={(id) => handleBookTour(id)}
      />

      <LandmarkModal
        landmark={modalLandmark}
        onClose={() => setModalLandmark(null)}
        onShowOnMap={handleShowLandmarkOnMap}
      />

      <LightboxModal
        items={filteredGallery}
        activeIndex={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onChangeIndex={setLightboxIndex}
      />
    </div>
  );
}
