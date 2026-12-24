import { useEffect, useRef, useState } from 'react';
import { PET_CATALOG } from '../data/catalog';
import { PetAccessory, PetCostume, PetSpecies } from '../types/knitpet';

interface PetPortraitProps {
  species: PetSpecies;
  equippedAccessories: PetAccessory[];
  equippedCostume?: PetCostume;
  isKnitting?: boolean;
  isDrowsy?: boolean;
  isTurtle?: boolean;
  interactive?: boolean;
  /** Skip card background/rounding so the pet sits seamlessly inside the room */
  bare?: boolean;
  /** Incrementing value (e.g. row counter) triggers a joyful hop + sparkle burst */
  reactKey?: number;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<PetPortraitProps['size']>, string> = {
  sm: 'w-20 h-20',
  md: 'w-32 h-32',
  lg: 'w-48 h-48',
  xl: 'w-64 h-64 sm:w-72 sm:h-72',
};

const IDLE_CLASSES: Record<PetSpecies, string> = {
  kitten: 'animate-pet-idle-kitten',
  owl: 'animate-pet-idle-owl',
  dragon: 'animate-pet-idle-dragon',
  bunny: 'animate-pet-idle-bunny',
  hippo: 'animate-pet-idle-hippo',
  mouse: 'animate-pet-idle-mouse',
  ninja_cat: 'animate-pet-idle-ninja',
};

export function PetPortrait({
  species,
  equippedAccessories,
  equippedCostume = 'none',
  isKnitting = false,
  isDrowsy = false,
  isTurtle = false,
  interactive = false,
  bare = false,
  reactKey,
  size = 'md',
  className = '',
}: PetPortraitProps) {
  const [imgError, setImgError] = useState(false);
  const [joyBurst, setJoyBurst] = useState(0);
  const prevReactKeyRef = useRef<number | undefined>(reactKey);
  const burstTimeoutRef = useRef<number | null>(null);
  const pet = PET_CATALOG.find((p) => p.id === species) ?? PET_CATALOG[0];

  // Reset image fallback when switching species
  useEffect(() => {
    setImgError(false);
  }, [species]);

  const triggerJoy = () => {
    setJoyBurst((k) => k + 1);
    if (burstTimeoutRef.current !== null) {
      window.clearTimeout(burstTimeoutRef.current);
    }
    burstTimeoutRef.current = window.setTimeout(() => {
      setJoyBurst(0);
    }, 1150);
  };

  useEffect(() => {
    return () => {
      if (burstTimeoutRef.current !== null) {
        window.clearTimeout(burstTimeoutRef.current);
      }
    };
  }, []);

  // Celebrate when row count increases (ignore initial mount and decrements)
  useEffect(() => {
    if (reactKey === undefined) return;
    if (prevReactKeyRef.current !== undefined && reactKey > prevReactKeyRef.current) {
      triggerJoy();
    }
    prevReactKeyRef.current = reactKey;
  }, [reactKey]);

  const baseAnimClass = isTurtle
    ? 'animate-pet-turtle'
    : isDrowsy
      ? 'animate-knit-drowse'
      : isKnitting
        ? 'animate-knit-bob'
        : IDLE_CLASSES[species];

  const shadowAnimClass = isDrowsy
    ? 'animate-pet-shadow-idle'
    : isKnitting
      ? 'animate-pet-shadow-knit'
      : 'animate-pet-shadow-idle';

  const isCompact = size === 'sm';

  return (
    <div
      role={interactive ? 'button' : undefined}
      tabIndex={interactive ? 0 : undefined}
      aria-label={interactive ? `Погладить питомца: ${pet.name}` : undefined}
      onClick={interactive ? triggerJoy : undefined}
      onKeyDown={
        interactive
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                triggerJoy();
              }
            }
          : undefined
      }
      className={`group relative flex items-center justify-center select-none transition-transform duration-200 ${
        bare
          ? ''
          : 'overflow-hidden rounded-2xl bg-[#F4F2EC] dark:bg-[#EAE6DC] dark:ring-1 dark:ring-white/15'
      } ${
        interactive
          ? 'cursor-pointer hover:scale-[1.015] active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-sage/50'
          : ''
      } ${SIZE_CLASSES[size]} ${className}`}
    >
      {/* Subtle grounded floor shadow */}
      {!isCompact && !bare && (
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 w-[58%] h-3 rounded-full bg-[#3A362E]/25 blur-[2px] ${shadowAnimClass}`}
        />
      )}

      {/* Joy hop wrapper (separate from continuous idle loop so animations never clash) */}
      <div
        key={joyBurst > 0 ? `joy-${joyBurst}` : 'steady'}
        className={`relative w-full h-full flex items-center justify-center ${
          joyBurst > 0 ? 'animate-pet-joy' : ''
        }`}
      >
        {isTurtle ? (
          /* Playful turtle joke state after 3 skipped break reminders */
          <div className={`relative w-full h-full flex items-center justify-center p-4 ${baseAnimClass}`}>
            <svg viewBox="0 0 180 180" className="w-full h-full" aria-label="Питомец в образе черепашки">
              <ellipse cx="90" cy="138" rx="58" ry="12" fill="#E1DDD2" />
              {/* Legs */}
              <ellipse cx="52" cy="122" rx="14" ry="9" fill="#6F947E" />
              <ellipse cx="122" cy="122" rx="14" ry="9" fill="#6F947E" />
              {/* Tail */}
              <path d="M36 108 L22 114 L38 118 Z" fill="#6F947E" />
              {/* Head */}
              <circle cx="142" cy="96" r="18" fill="#7DA28B" />
              <circle cx="147" cy="91" r="2.8" fill="#1E2522" />
              <path d="M144 102 Q150 105 154 101" stroke="#1E2522" strokeWidth="2" fill="none" strokeLinecap="round" />
              {/* Knitted cozy shell */}
              <path d="M36 116 C36 62 132 62 132 116 Z" fill="#2D6A56" />
              <path d="M52 112 C56 78 112 78 116 112" stroke="#DCE7E1" strokeWidth="3" fill="none" strokeDasharray="6 4" />
              <path d="M84 68 L84 114" stroke="#B87A2D" strokeWidth="3" />
              <path d="M44 96 L124 96" stroke="#B87A2D" strokeWidth="2.5" opacity="0.85" />
              <path d="M34 116 L134 116" stroke="#1E4D3E" strokeWidth="6" strokeLinecap="round" />
              {/* Little yarn ball */}
              <circle cx="152" cy="128" r="12" fill="#B87A2D" />
              <path d="M144 123 Q154 128 160 124" stroke="#F7F6F3" strokeWidth="1.8" fill="none" />
            </svg>
          </div>
        ) : imgError ? (
          <div className={`flex flex-col items-center justify-center p-4 text-center ${baseAnimClass}`}>
            <svg viewBox="0 0 80 80" className="w-16 h-16 text-[#2D6A56]" fill="none">
              <circle cx="40" cy="42" r="24" fill="#E8F1ED" stroke="currentColor" strokeWidth="2.5" />
              <path d="M22 36 Q40 24 58 36" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
              <path d="M20 46 Q40 36 60 46" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
              <path d="M14 66 L66 16" stroke="#B87A2D" strokeWidth="3" strokeLinecap="round" />
            </svg>
            <span className="mt-1 text-xs font-medium text-[#5B6460]">{pet.name}</span>
          </div>
        ) : (
          <div className={`relative w-full h-full flex items-center justify-center ${baseAnimClass}`}>
            <img
              src={pet.image}
              alt={pet.name}
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className={`w-full h-full object-contain p-1 pet-art-blend transition-all duration-300 ${
                isDrowsy ? 'saturate-[0.72]' : ''
              }`}
            />

            {/* Cozy SVG Costume Overlays */}
            {equippedCostume === 'knit_sweater' && (
              <svg
                viewBox="0 0 100 100"
                className="pointer-events-none absolute inset-0 w-full h-full"
                aria-hidden="true"
              >
                <path
                  d="M27 57 Q50 64 73 57 L76 74 Q50 82 24 74 Z"
                  fill="#48947A"
                  stroke="#245645"
                  strokeWidth="1.6"
                />
                <path d="M29 61 Q50 68 71 61" stroke="#E8F1ED" strokeWidth="2.4" strokeLinecap="round" fill="none" />
                <path d="M26 71 Q50 78 74 71" stroke="#E8F1ED" strokeWidth="2" strokeDasharray="3 2.5" fill="none" />
                <circle cx="50" cy="67" r="1.8" fill="#E5B24C" stroke="#8C591A" strokeWidth="0.6" />
                <circle cx="50" cy="73" r="1.8" fill="#E5B24C" stroke="#8C591A" strokeWidth="0.6" />
              </svg>
            )}

            {equippedCostume === 'raincoat' && (
              <svg
                viewBox="0 0 100 100"
                className="pointer-events-none absolute inset-0 w-full h-full"
                aria-hidden="true"
              >
                <path
                  d="M26 57 Q50 63 74 57 L78 75 Q50 83 22 75 Z"
                  fill="#F2C94C"
                  stroke="#9C7A1F"
                  strokeWidth="1.6"
                />
                <path d="M26 57 Q50 65 74 57 L70 53 Q50 58 30 53 Z" fill="#F7DC7E" stroke="#9C7A1F" strokeWidth="1.2" />
                <line x1="50" y1="61" x2="50" y2="79" stroke="#9C7A1F" strokeWidth="1.3" />
                <circle cx="46.5" cy="67" r="1.4" fill="#9C7A1F" />
                <circle cx="46.5" cy="73" r="1.4" fill="#9C7A1F" />
                <path d="M63 66 Q65 69 63 71 Q61 69 63 66 Z" fill="#5D9CEC" />
              </svg>
            )}

            {equippedCostume === 'kimono' && (
              <svg
                viewBox="0 0 100 100"
                className="pointer-events-none absolute inset-0 w-full h-full"
                aria-hidden="true"
              >
                <path
                  d="M27 57 Q50 63 73 57 L76 76 Q50 83 24 76 Z"
                  fill="#F2B8C6"
                  stroke="#A86173"
                  strokeWidth="1.5"
                />
                <path d="M36 58 L54 70 L64 58" fill="none" stroke="#FFFFFF" strokeWidth="2.6" strokeLinecap="round" />
                <rect x="24.5" y="67" width="51" height="6.5" rx="2.5" fill="#4E8D8A" stroke="#2D5C5A" strokeWidth="1.2" />
                <circle cx="50" cy="70.2" r="2.8" fill="#F9E07F" />
                <circle cx="35" cy="65" r="1.5" fill="#FFFFFF" opacity="0.8" />
                <circle cx="66" cy="64" r="1.5" fill="#FFFFFF" opacity="0.8" />
              </svg>
            )}

            {equippedCostume === 'explorer' && (
              <svg
                viewBox="0 0 100 100"
                className="pointer-events-none absolute inset-0 w-full h-full"
                aria-hidden="true"
              >
                {/* Safari pith hat */}
                <ellipse cx="50" cy="24.5" rx="22" ry="5" fill="#C9B38C" stroke="#6E5A3B" strokeWidth="1.4" />
                <path d="M33 24 C34 11 66 11 67 24 Z" fill="#E0CEA8" stroke="#6E5A3B" strokeWidth="1.4" />
                <path d="M33 21 Q50 24 67 21" stroke="#6F8C63" strokeWidth="2.8" fill="none" />
                {/* Bandana & vest collar */}
                <path d="M29 58 Q50 64 71 58 L73 70 Q50 76 27 70 Z" fill="#8FA37E" stroke="#536345" strokeWidth="1.4" />
                <path d="M40 59 L50 71 L60 59 Z" fill="#D98A4E" stroke="#8A4E21" strokeWidth="1.2" />
              </svg>
            )}

            {equippedCostume === 'wizard' && (
              <svg
                viewBox="0 0 100 100"
                className="pointer-events-none absolute inset-0 w-full h-full"
                aria-hidden="true"
              >
                {/* Pointed starry hat */}
                <ellipse cx="50" cy="26" rx="23" ry="5.5" fill="#3E4C8A" stroke="#222B54" strokeWidth="1.4" />
                <path d="M33 25 L54 4 L66 25 Z" fill="#485696" stroke="#222B54" strokeWidth="1.4" strokeLinejoin="round" />
                <path d="M33 22 Q50 26 66 22" stroke="#F2C94C" strokeWidth="2.4" fill="none" />
                <path d="M51 12 l1.1 2.4 2.6.3-1.9 1.8.5 2.5-2.3-1.2-2.3 1.2.5-2.5-1.9-1.8 2.6-.3z" fill="#F2C94C" />
                {/* Cape collar */}
                <path d="M26 57 Q50 65 74 57 L78 73 Q50 81 22 73 Z" fill="#485696" stroke="#222B54" strokeWidth="1.5" />
                <path d="M26 57 Q50 65 74 57" stroke="#F2C94C" strokeWidth="2" fill="none" />
                <circle cx="50" cy="64" r="3" fill="#F2C94C" stroke="#9C7A1F" strokeWidth="1" />
              </svg>
            )}

            {equippedCostume === 'royal' && (
              <svg
                viewBox="0 0 100 100"
                className="pointer-events-none absolute inset-0 w-full h-full"
                aria-hidden="true"
              >
                {/* Golden crown */}
                <path
                  d="M36 24 L38 11 L45 18 L50 8 L55 18 L62 11 L64 24 Z"
                  fill="#F2C94C"
                  stroke="#9C7A1F"
                  strokeWidth="1.4"
                  strokeLinejoin="round"
                />
                <circle cx="50" cy="20" r="2" fill="#C94A61" />
                <circle cx="41.5" cy="20.5" r="1.4" fill="#48947A" />
                <circle cx="58.5" cy="20.5" r="1.4" fill="#48947A" />
                {/* Velvet royal cape */}
                <path d="M24 57 Q50 65 76 57 L79 75 Q50 83 21 75 Z" fill="#A63A50" stroke="#631C2B" strokeWidth="1.5" />
                <path d="M25 57 Q50 65 75 57 L74 63 Q50 70 26 63 Z" fill="#FAF8F4" stroke="#C8C2B8" strokeWidth="1" />
                <circle cx="40" cy="60.5" r="1" fill="#2A2622" />
                <circle cx="60" cy="60.5" r="1" fill="#2A2622" />
                <circle cx="50" cy="64.5" r="2.8" fill="#F2C94C" stroke="#9C7A1F" strokeWidth="0.9" />
              </svg>
            )}

            {/* Cozy SVG Accessory Overlays */}
            {equippedAccessories.includes('beanie') && (
              <svg
                viewBox="0 0 100 100"
                className="pointer-events-none absolute inset-0 w-full h-full"
                aria-hidden="true"
              >
                <circle cx="50" cy="11" r="5" fill="#B87A2D" />
                <path d="M31 27 C32 12 68 12 69 27 Z" fill="#2D6A56" stroke="#1E4D3E" strokeWidth="1.4" />
                <rect x="29" y="24" width="42" height="6.5" rx="3.2" fill="#1E4D3E" />
                <path d="M36 22 L36 16 M44 21 L44 14 M52 21 L52 14 M60 22 L60 16" stroke="#E8F1ED" strokeWidth="1.2" opacity="0.65" />
              </svg>
            )}

            {equippedAccessories.includes('flower_crown') && (
              <svg
                viewBox="0 0 100 100"
                className="pointer-events-none absolute inset-0 w-full h-full"
                aria-hidden="true"
              >
                <path d="M30 27 Q50 22 70 27" stroke="#5C9172" strokeWidth="2.8" strokeLinecap="round" fill="none" />
                {[34, 42, 50, 58, 66].map((cx, i) => (
                  <g key={cx} transform={`translate(${cx} ${i % 2 === 0 ? 25 : 23.5})`}>
                    <circle r="3.6" fill={i === 2 ? '#F7B7C4' : '#FFFFFF'} stroke="#D9D3C7" strokeWidth="0.6" />
                    <circle r="1.4" fill="#F2C94C" />
                  </g>
                ))}
              </svg>
            )}

            {equippedAccessories.includes('bow') && (
              <svg
                viewBox="0 0 100 100"
                className="pointer-events-none absolute inset-0 w-full h-full"
                aria-hidden="true"
              >
                <g transform="translate(65 24) rotate(16)">
                  <path d="M0 0 L-9 -5 L-9 5 Z" fill="#F08A9D" stroke="#A64B5E" strokeWidth="1.1" strokeLinejoin="round" />
                  <path d="M0 0 L9 -5 L9 5 Z" fill="#F08A9D" stroke="#A64B5E" strokeWidth="1.1" strokeLinejoin="round" />
                  <circle r="2.7" fill="#F7B7C4" stroke="#A64B5E" strokeWidth="1" />
                </g>
              </svg>
            )}

            {equippedAccessories.includes('glasses') && (
              <svg
                viewBox="0 0 100 100"
                className="pointer-events-none absolute inset-0 w-full h-full"
                aria-hidden="true"
              >
                <circle cx="40" cy="46" r="7.2" fill="none" stroke="#1E2522" strokeWidth="1.8" />
                <circle cx="60" cy="46" r="7.2" fill="none" stroke="#1E2522" strokeWidth="1.8" />
                <path d="M47.2 46 L52.8 46" stroke="#1E2522" strokeWidth="1.8" />
              </svg>
            )}

            {equippedAccessories.includes('scarf') && (
              <svg
                viewBox="0 0 100 100"
                className="pointer-events-none absolute inset-0 w-full h-full"
                aria-hidden="true"
              >
                <path d="M31 56 Q50 63 69 56 L71 63 Q50 70 29 63 Z" fill="#B87A2D" stroke="#8C591A" strokeWidth="1.2" />
                <path d="M58 61 L64 61 L68 78 L61 79 Z" fill="#B87A2D" stroke="#8C591A" strokeWidth="1.2" />
                <path d="M59.5 67 L65.5 67 M60.5 73 L66.5 73" stroke="#F7F6F3" strokeWidth="1.6" />
              </svg>
            )}
          </div>
        )}
      </div>

      {/* Animated floating zZ sleep letters */}
      {isDrowsy && !isTurtle && (
        <div
          className="pointer-events-none absolute top-4 right-4 flex items-end select-none"
          aria-hidden="true"
        >
          <span className="font-display italic font-semibold text-xs text-[#5B6460]/80 animate-pet-zzz zzz-1">
            z
          </span>
          <span className="font-display italic font-semibold text-base text-[#5B6460]/90 -ml-0.5 animate-pet-zzz zzz-2">
            Z
          </span>
          {!isCompact && (
            <span className="font-display italic font-semibold text-xs text-[#5B6460]/75 -ml-0.5 animate-pet-zzz zzz-3">
              z
            </span>
          )}
        </div>
      )}

      {/* Subtle animated knitting needles badge + rising sparkles while knitting together */}
      {isKnitting && !isDrowsy && !isTurtle && !isCompact && (
        <>
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-7 left-5 w-2 h-2 rounded-full bg-amber/80 animate-pet-knit-sparkle-1"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-9 right-5 w-1.5 h-1.5 rounded-full bg-sage/80 animate-pet-knit-sparkle-2"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-2.5 right-2.5 w-9 h-9 rounded-full bg-[#FFFFFF]/90 border border-[#E3E0D8] shadow-xs flex items-center justify-center"
          >
            <svg viewBox="0 0 32 32" className="w-6 h-6" fill="none">
              <g className="animate-pet-needle-left">
                <line x1="7" y1="24" x2="22" y2="7" stroke="#B87A2D" strokeWidth="2.4" strokeLinecap="round" />
                <circle cx="22.5" cy="6.5" r="2" fill="#2D6A56" />
              </g>
              <g className="animate-pet-needle-right">
                <line x1="25" y1="24" x2="10" y2="7" stroke="#B87A2D" strokeWidth="2.4" strokeLinecap="round" />
                <circle cx="9.5" cy="6.5" r="2" fill="#2D6A56" />
              </g>
              <circle cx="16" cy="22" r="4.2" fill="#2D6A56" />
              <path d="M13 21 Q16 23 19 21" stroke="#E8F1ED" strokeWidth="1.2" strokeLinecap="round" />
            </svg>
          </div>
        </>
      )}

      {/* Joyful hearts & sparkles burst when tapped or when a row is knitted */}
      {joyBurst > 0 && (
        <div
          key={`burst-${joyBurst}`}
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-10 flex items-center justify-center"
        >
          <svg
            viewBox="0 0 24 24"
            className="w-4 h-4 text-[#B87A2D] animate-pet-mote-left -mr-1"
            fill="currentColor"
          >
            <path d="M12 21s-6.7-4.3-9.2-8.2C1.2 10.2 2.4 6.5 6 5.6c2-.5 4 .4 5.2 2 .3.4.5.4.8 0 1.2-1.6 3.2-2.5 5.2-2 3.6.9 4.8 4.6 3.2 7.2C18.7 16.7 12 21 12 21z" />
          </svg>
          <svg
            viewBox="0 0 24 24"
            className="w-5 h-5 text-[#2D6A56] animate-pet-mote-center"
            fill="currentColor"
          >
            <path d="M12 2l2.4 6.2L21 10.5l-5.2 4.2 1.6 6.5L12 17.6 6.6 21.2l1.6-6.5L3 10.5l6.6-2.3L12 2z" />
          </svg>
          <svg
            viewBox="0 0 24 24"
            className="w-3.5 h-3.5 text-[#B87A2D] animate-pet-mote-right -ml-1"
            fill="currentColor"
          >
            <path d="M12 21s-6.7-4.3-9.2-8.2C1.2 10.2 2.4 6.5 6 5.6c2-.5 4 .4 5.2 2 .3.4.5.4.8 0 1.2-1.6 3.2-2.5 5.2-2 3.6.9 4.8 4.6 3.2 7.2C18.7 16.7 12 21 12 21z" />
          </svg>
        </div>
      )}
    </div>
  );
}
