import React, { useEffect, useState } from 'react';
import { BrandMark } from './BrandMark';

interface ArtworkImageProps {
  src: string;
  alt: string;
  label?: string;
  sublabel?: string;
  className?: string;
  variant?: 'mural' | 'drawing' | 'wall-before' | 'wall-after';
  fallbackSrc?: string;
}

const PALETTES: Record<string, string> = {
  mural: 'from-[#16294a] via-[#0e182b] to-[#080d18]',
  drawing: 'from-[#14223d] via-[#0c1424] to-[#070b14]',
  'wall-before': 'from-[#1d2432] via-[#131926] to-[#0b0f18]',
  'wall-after': 'from-[#232018] via-[#13223e] to-[#080f1d]',
};

export const ArtworkImage: React.FC<ArtworkImageProps> = ({
  src,
  alt,
  label,
  sublabel,
  className = 'w-full h-full object-cover',
  variant = 'mural',
  fallbackSrc,
}) => {
  const [stage, setStage] = useState<'primary' | 'fallback' | 'placeholder'>('primary');
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setStage('primary');
    setLoaded(false);
  }, [src, fallbackSrc]);

  if (stage === 'placeholder') {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`relative flex flex-col items-center justify-center w-full h-full bg-gradient-to-br ${PALETTES[variant]} text-center px-6 py-8 overflow-hidden select-none`}
      >
        <div
          aria-hidden="true"
          className="absolute inset-0 opacity-30"
          style={{
            backgroundImage:
              variant === 'wall-after'
                ? 'radial-gradient(circle at 28% 35%, rgba(217,161,59,0.42), transparent 55%), radial-gradient(circle at 75% 70%, rgba(45,98,181,0.42), transparent 58%)'
                : variant === 'wall-before'
                ? 'repeating-linear-gradient(0deg, rgba(130,174,232,0.06) 0px, rgba(130,174,232,0.06) 1px, transparent 1px, transparent 28px), repeating-linear-gradient(90deg, rgba(130,174,232,0.04) 0px, rgba(130,174,232,0.04) 1px, transparent 1px, transparent 48px)'
                : 'radial-gradient(circle at 35% 32%, rgba(217,161,59,0.24), transparent 56%), radial-gradient(circle at 72% 72%, rgba(45,98,181,0.34), transparent 60%)',
          }}
        />
        <BrandMark className="w-10 h-10 mb-3 opacity-85 relative z-10" />
        {label && (
          <p className="relative z-10 font-medium text-sm text-[#f4f2ed] leading-snug max-w-[260px]">
            {label}
          </p>
        )}
        {sublabel && (
          <p className="relative z-10 text-xs text-[#a6b0c3] mt-1 max-w-[240px]">
            {sublabel}
          </p>
        )}
      </div>
    );
  }

  const normalizePath = (p?: string) => (p && p.startsWith('images/') ? `/${p}` : p);

  return (
    <div className="relative w-full h-full">
      {!loaded && (
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-br from-[#0e1a30] via-[#152746] to-[#0a1324] animate-pulse"
        />
      )}
      <img
        src={normalizePath(stage === 'primary' ? src : fallbackSrc!)}
        alt={alt}
        decoding="async"
        loading="eager"
      fetchPriority="high"
referrerPolicy="no-referrer"
        onLoad={() => setLoaded(true)}
        onError={() => {
          if (stage === 'primary' && fallbackSrc) {
            setStage('fallback');
            setLoaded(false);
          } else {
            setStage('placeholder');
          }
        }}
        className={`${className} transition-all duration-500 ${
         loaded ? 'opacity-100 blur-0' : 'opacity-100'։
        }`}
      />
    </div>
  );
};
