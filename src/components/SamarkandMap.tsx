import { useEffect, useRef, useState } from 'react';
import {
  APIProvider,
  AdvancedMarker,
  InfoWindow,
  Map as GoogleMapView,
  Pin,
  useMap,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
import { ExternalLink, Loader2, MapPin } from 'lucide-react';
import { LANDMARKS, Landmark } from '../data/samarkandData';

interface ResolvedPlace {
  id: string;
  name: string;
  address: string;
  lat: number;
  lng: number;
}

interface SamarkandMapProps {
  activeLandmark: Landmark;
  onSelectLandmark: (landmark: Landmark) => void;
  quotaExceeded: boolean;
}

function LandmarkMapContent({
  activeLandmark,
  quotaExceeded,
}: {
  activeLandmark: Landmark;
  quotaExceeded: boolean;
}) {
  const map = useMap();
  const placesLib = useMapsLibrary('places');

  const [resolved, setResolved] = useState<ResolvedPlace | null>(null);
  const [loading, setLoading] = useState(false);
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [infoOpen, setInfoOpen] = useState(true);

  const cacheRef = useRef<Record<string, ResolvedPlace>>({});
  const failedRef = useRef<Record<string, boolean>>({});
  const inFlightRef = useRef<Record<string, Promise<ResolvedPlace | null> | undefined>>({});
  const activeNameRef = useRef<string>(activeLandmark.name);
  activeNameRef.current = activeLandmark.name;

  const mapQuery = activeLandmark.mapQuery;

  useEffect(() => {
    if (!placesLib || quotaExceeded) return;

    const cached = cacheRef.current[mapQuery];
    if (cached) {
      setResolved(cached);
      setLookupError(null);
      setInfoOpen(true);
      map?.panTo({ lat: cached.lat, lng: cached.lng });
      map?.setZoom(15);
      return;
    }

    if (failedRef.current[mapQuery]) {
      setLoading(false);
      setLookupError('Manzil ma’lumotlarini yuklashda xatolik yuz berdi.');
      return;
    }

    let cancelled = false;
    setLoading(true);
    setLookupError(null);

    const existingPromise = inFlightRef.current[mapQuery];
    const requestPromise: Promise<ResolvedPlace | null> =
      existingPromise ??
      placesLib.Place.searchByText({
        textQuery: mapQuery,
        fields: ['id', 'displayName', 'formattedAddress', 'location'],
        maxResultCount: 1,
      })
        .then(
          (res: {
            places?: Array<{
              id: string;
              displayName?: string | null;
              formattedAddress?: string | null;
              location?:
                | { lat: () => number; lng: () => number }
                | { lat: number; lng: number }
                | null;
            }>;
          }) => {
            const place = res.places?.[0];
            if (!place || !place.location) return null;
            const loc = place.location;
            const lat = typeof loc.lat === 'function' ? loc.lat() : loc.lat;
            const lng = typeof loc.lng === 'function' ? loc.lng() : loc.lng;
            if (typeof lat !== 'number' || typeof lng !== 'number') return null;

            const found: ResolvedPlace = {
              id: place.id,
              name: place.displayName || activeNameRef.current,
              address: place.formattedAddress || 'Samarqand, O‘zbekiston',
              lat,
              lng,
            };
            cacheRef.current[mapQuery] = found;
            return found;
          }
        )
        .catch((err: unknown) => {
          failedRef.current[mapQuery] = true;
          const msg = err instanceof Error ? err.message : String(err);
          if (
            msg.includes('RESOURCE_EXHAUSTED') ||
            msg.includes('OVER_QUERY_LIMIT') ||
            msg.includes('429')
          ) {
            window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
          }
          throw err;
        });

    inFlightRef.current[mapQuery] = requestPromise;

    requestPromise
      .then((found) => {
        if (cancelled) return;
        if (!found) {
          failedRef.current[mapQuery] = true;
          setLookupError('Tanlangan manzil xaritadan topilmadi.');
          return;
        }
        setResolved(found);
        setInfoOpen(true);
        map?.panTo({ lat: found.lat, lng: found.lng });
        map?.setZoom(15);
      })
      .catch(() => {
        if (cancelled) return;
        setLookupError('Manzil ma’lumotlarini yuklashda xatolik yuz berdi.');
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
        delete inFlightRef.current[mapQuery];
      });

    return () => {
      cancelled = true;
    };
  }, [placesLib, map, mapQuery, quotaExceeded]);

  return (
    <>
      {resolved && (
        <AdvancedMarker
          position={{ lat: resolved.lat, lng: resolved.lng }}
          title={resolved.name}
          onClick={() => setInfoOpen(true)}
        >
          <Pin
            background="#C8A24A"
            borderColor="#0A0A0A"
            glyphColor="#0A0A0A"
          />
        </AdvancedMarker>
      )}

      {resolved && infoOpen && (
        <InfoWindow
          position={{ lat: resolved.lat, lng: resolved.lng }}
          pixelOffset={[0, -38]}
          onCloseClick={() => setInfoOpen(false)}
        >
          <div className="p-1 max-w-[240px] text-[#0A0A0A]">
            <p className="font-semibold text-sm leading-snug">{resolved.name}</p>
            <p className="mt-1 text-xs text-[#4A463E] leading-relaxed">
              {resolved.address}
            </p>
          </div>
        </InfoWindow>
      )}

      {(loading || lookupError) && (
        <div className="absolute bottom-4 left-4 right-4 sm:right-auto z-10 px-4 py-2.5 bg-[#0A0A0A]/90 text-[#F5F3EE] text-xs rounded-sm border border-[#C8A24A]/30 flex items-center gap-2">
          {loading ? (
            <>
              <Loader2 className="w-3.5 h-3.5 animate-spin text-[#C8A24A]" />
              <span>Google Maps manzili aniqlanmoqda...</span>
            </>
          ) : (
            <span>{lookupError}</span>
          )}
        </div>
      )}
    </>
  );
}

export function SamarkandMap({
  activeLandmark,
  onSelectLandmark,
  quotaExceeded,
}: SamarkandMapProps) {
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY?.trim() ?? '';
  const mapsSearchUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    activeLandmark.mapQuery
  )}`;

  return (
    <div className="space-y-4">
      <div
        role="tablist"
        aria-label="Xaritada ko‘rsatiladigan joylar"
        className="flex flex-wrap items-center gap-2"
      >
        {LANDMARKS.map((landmark) => {
          const isActive = landmark.id === activeLandmark.id;
          return (
            <button
              key={landmark.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onSelectLandmark(landmark)}
              className={`px-3.5 py-2 text-xs font-medium rounded-sm transition-colors whitespace-nowrap cursor-pointer ${
                isActive
                  ? 'bg-[#0A0A0A] text-[#E0BE6E] border border-[#0A0A0A]'
                  : 'bg-white text-[#3D3A34] border border-black/15 hover:border-[#C8A24A] hover:text-[#0A0A0A]'
              }`}
            >
              {landmark.name}
            </button>
          );
        })}
      </div>

      <div className="relative w-full h-[420px] md:h-[480px] rounded-sm overflow-hidden border border-black/15 bg-[#EFECE4]">
        {apiKey && !quotaExceeded ? (
          <APIProvider apiKey={apiKey} language="uz" region="UZ">
            <GoogleMapView
              mapId="DEMO_MAP_ID"
              internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
              defaultCenter={{ lat: 39.6542, lng: 66.975 }}
              defaultZoom={13}
              gestureHandling="greedy"
              streetViewControl={false}
              mapTypeControl={false}
              className="w-full h-full"
            >
              <LandmarkMapContent
                activeLandmark={activeLandmark}
                quotaExceeded={quotaExceeded}
              />
            </GoogleMapView>
          </APIProvider>
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-[#141413] text-[#F5F3EE]">
            <MapPin className="w-9 h-9 text-[#C8A24A] mb-3" />
            <p className="font-display text-2xl text-white">
              {activeLandmark.name}
            </p>
            <p className="mt-2 text-sm text-[#CFC9BC] max-w-md">
              {quotaExceeded
                ? 'Google Maps xizmatining kunlik kvotasi vaqtincha tugagan. Joylashuvni to‘g‘ridan-to‘g‘ri Google Maps ilovasida ochishingiz mumkin.'
                : 'Interaktiv xaritani yuklash uchun Google Maps API kaliti sozlanishi kerak.'}
            </p>
            <a
              href={mapsSearchUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-[#0A0A0A] bg-[#C8A24A] hover:bg-[#E0BE6E] rounded-sm transition-colors"
            >
              <span>Google Maps’da ochish</span>
              <ExternalLink className="w-4 h-4" />
            </a>
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#5E594F]">
        <span>Tanlangan nuqta: {activeLandmark.name}</span>
        <a
          href={mapsSearchUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-[#7A6228] hover:text-[#0A0A0A] font-medium transition-colors"
        >
          <span>Yo‘nalish olish (Google Maps)</span>
          <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
        </a>
      </div>
    </div>
  );
}
