import React, { useRef, useState } from 'react';
import { RotateCw } from 'lucide-react';
import { BrandMark } from './BrandMark';
import { ArtworkImage } from './ArtworkImage';

interface HeroShowcaseProps {
  alt: string;
  label: string;
  sublabel: string;
  flipHint: string;
  backMeta: string;
  backQuote: string;
  backBtn: string;
}

const HERO_ART_FALLBACK = '/src/assets/images/hero_mural_clean_1797767604284.jpg';

export const HeroShowcase: React.FC<HeroShowcaseProps> = ({
  alt,
  label,
  sublabel,
  flipHint,
  backMeta,
  backQuote,
  backBtn,
}) => {
  const [flipped, setFlipped] = useState(false);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const stageRef = useRef<HTMLDivElement>(null);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (flipped) return;
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ x: -py * 7, y: px * 7 });
  };

  const handleMouseLeave = () => {
    setTilt({ x: 0, y: 0 });
  };

  return (
    <div
      ref={stageRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative w-full max-w-[260px] sm:max-w-[295px] lg:max-w-[310px] mx-auto lg:mx-0 py-2 select-none"
    >
      {/* Layered lapis-blue & antique gold atmospheric glow behind the sculptural arch */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-8 rounded-full opacity-75 blur-3xl"
        style={{
          background:
            'radial-gradient(circle at 38% 28%, rgba(217,161,59,0.28), transparent 56%), radial-gradient(circle at 68% 68%, rgba(45,98,181,0.38), transparent 60%)',
        }}
      />

      {/* Sculptural Architectural Arch Container with subtle pointer tilt */}
      <div
        className="relative transition-transform duration-300 ease-out"
        style={{
          transform: flipped
            ? 'none'
            : `perspective(1200px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
        }}
      >
        {/* Outer engraved double-line SVG arch halo (gold to cobalt gradient) */}
        <svg
          aria-hidden="true"
          viewBox="0 0 420 550"
          fill="none"
          className="pointer-events-none absolute -inset-3.5 w-[calc(100%+1.75rem)] h-[calc(100%+1.75rem)] z-0 opacity-85"
        >
          <defs>
            <linearGradient id="archOuterGrad" x1="0" y1="0" x2="420" y2="550" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#ecc474" stopOpacity="0.9" />
              <stop offset="48%" stopColor="#d9a13b" stopOpacity="0.55" />
              <stop offset="100%" stopColor="#6fa3e6" stopOpacity="0.75" />
            </linearGradient>
            <linearGradient id="archInnerGrad" x1="420" y1="0" x2="0" y2="550" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#6fa3e6" stopOpacity="0.55" />
              <stop offset="55%" stopColor="#d9a13b" stopOpacity="0.35" />
              <stop offset="100%" stopColor="#ecc474" stopOpacity="0.7" />
            </linearGradient>
          </defs>
          {/* Outer cathedral arch */}
          <path
            d="M 16 534 L 16 210 A 194 194 0 0 1 404 210 L 404 534 Z"
            stroke="url(#archOuterGrad)"
            strokeWidth="1.2"
          />
          {/* Subtle offset inner hairline */}
          <path
            d="M 28 524 L 28 212 A 182 182 0 0 1 392 212 L 392 524"
            stroke="url(#archInnerGrad)"
            strokeWidth="0.75"
            strokeDasharray="6 8"
          />
          {/* Small top keystone diamond */}
          <path d="M 210 2 L 217 14 L 210 26 L 203 14 Z" fill="#ecc474" opacity="0.92" />
          {/* Side accent ticks */}
          <circle cx="16" cy="210" r="3" fill="#6fa3e6" />
          <circle cx="404" cy="210" r="3" fill="#d9a13b" />
        </svg>

        {/* Offset offset cobalt backdrop silhouette for depth (breaks the flat square look) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-2.5 -bottom-2.5 top-3 left-3 arch-mask border border-[#6fa3e6]/30 bg-gradient-to-br from-[#1d4587]/40 via-[#0e1b33]/60 to-[#070b14]/80 z-0"
        />

        {/* Interactive Flip Card masked into a Museum Arch */}
        <div className="flip-scene relative z-10">
          <div
            role="button"
            tabIndex={0}
            aria-label={flipHint}
            onClick={() => setFlipped((prev) => !prev)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                setFlipped((prev) => !prev);
              }
            }}
            className={`flip-card ${flipped ? 'flipped' : ''}`}
          >
            {/* Front Face — Exclusive Arched Mural Artwork */}
            <div className="flip-face arch-mask arch-keep-light overflow-hidden border border-[#ecc474]/45 bg-[#0a1324] shadow-[0_28px_70px_-15px_rgba(0,0,0,0.75),0_0_40px_-12px_rgba(45,98,181,0.45)]">
              <ArtworkImage
                src="images/1.jpg"
                fallbackSrc={HERO_ART_FALLBACK}
                alt={alt}
                label={label}
                sublabel={sublabel}
                className="w-full h-full object-cover object-center transition-transform duration-700 hover:scale-[1.035]"
                variant="mural"
              />
              {/* Subtle vignette + bottom editorial caption band */}
              <div className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-[#070b14]/40 to-transparent" />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#070b14]/90 via-[#091224]/45 to-transparent" />

              {/* Bottom caption inside arch */}
              <div className="absolute inset-x-0 bottom-4 px-5 flex items-end justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[10px] tracking-[0.22em] uppercase text-[#ecc474]/90">
                    № 01 · 2026
                  </p>
                  <p className="text-xs font-medium text-[#f4f2ed] truncate mt-0.5">{label}</p>
                </div>
                <span className="inline-flex items-center gap-1.5 shrink-0 text-[11px] font-medium text-[#f4f2ed] bg-[#0a1426]/85 backdrop-blur-sm px-2.5 py-1.5 rounded-md border border-[#6fa3e6]/30">
                  <RotateCw className="w-3 h-3 text-[#ecc474]" />
                  {flipHint}
                </span>
              </div>
            </div>

            {/* Back Face — Artist Monogram & Signature Quote in Royal Lapis + Gold */}
            <div className="flip-face flip-back arch-mask arch-keep-light border border-[#ecc474]/50 bg-[radial-gradient(ellipse_at_top,#1a3463_0%,#0c1629_58%,#070c17_100%)] p-8 pt-14 flex flex-col items-center justify-center text-center shadow-[0_28px_70px_-15px_rgba(0,0,0,0.8)]">
              <div className="w-16 h-16 rounded-full border border-[#ecc474]/35 bg-[#0a1324]/80 flex items-center justify-center mb-5 shadow-[0_0_28px_rgba(217,161,59,0.22)]">
                <BrandMark className="w-10 h-10" />
              </div>
              <p className="text-[10px] tracking-[0.26em] uppercase text-[#7fb0f0]">
                ARMENIA · WORLDWIDE
              </p>
              <h3 className="mt-2 font-decorative text-xl font-bold tracking-wider text-gold-blue brand-glow">
                RAFAYEL ATAYAN
              </h3>
              <p className="mt-1.5 text-xs text-[#a6b0c3]">{backMeta}</p>
              <div className="w-12 h-px bg-gradient-to-r from-transparent via-[#d9a13b] to-transparent my-5" />
              <p className="text-sm text-[#e6e9ef] leading-relaxed max-w-[260px]">{backQuote}</p>
              <a
                href="#contact"
                onClick={(e) => e.stopPropagation()}
                className="mt-7 inline-flex items-center h-10 px-6 rounded-lg bg-[#d9a13b] text-[#070b14] text-xs font-semibold hover:bg-[#ecc474] transition-colors shadow-[0_8px_24px_-6px_rgba(217,161,59,0.55)]"
              >
                {backBtn}
              </a>
            </div>
          </div>
        </div>

        {/* Sculptural Museum Plinth Bar beneath the arch */}
        <div
          aria-hidden="true"
          className="relative z-10 mt-3 mx-auto w-[82%] h-1.5 rounded-full bg-gradient-to-r from-transparent via-[#d9a13b]/70 to-transparent"
        />
      </div>
    </div>
  );
};
