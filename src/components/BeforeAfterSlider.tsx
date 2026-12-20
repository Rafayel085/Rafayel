import React, { useRef, useState } from 'react';
import { MoveHorizontal } from 'lucide-react';
import { Lang } from '../data/portfolioData';
import { ArtworkImage } from './ArtworkImage';

interface BeforeAfterSliderProps {
  lang: Lang;
  beforeLabel: string;
  afterLabel: string;
  heading: string;
  sub: string;
}

interface PresetScene {
  id: string;
  label: Record<Lang, string>;
  beforeSrc: string;
  afterSrc: string;
  afterFallback?: string;
  caption: Record<Lang, string>;
}

const SCENES: PresetScene[] = [
  {
    id: 'facade',
    label: { hy: 'Ֆասադային պատ', en: 'Facade Wall', ru: 'Фасадная стена' },
    beforeSrc: 'images/before.jpg',
    afterSrc: 'images/after.jpg',
    afterFallback: '/src/assets/images/hero_mural_clean_1797767604284.jpg',
    caption: {
      hy: 'Քաջարանի բացօթյա պատի փոխակերպում՝ մաքուր սվաղից մինչև պաշտպանված որմնանկար։',
      en: 'Exterior wall transformation in Kajaran from bare plaster to weather-sealed mural.',
      ru: 'Преображение уличной стены в Каджаране от голой штукатурки до защищённого мурала.',
    },
  },
  {
    id: 'street',
    label: { hy: 'Փողոցային տարածք', en: 'Urban Passage', ru: 'Городской проход' },
    beforeSrc: 'images/street-before.jpg',
    afterSrc: 'images/2.jpg',
    caption: {
      hy: 'Հասարակական անցման գունային ակտիվացում՝ հիմքի մշակումից մինչև վերջնական մանրամասներ։',
      en: 'Revitalizing a public walkway from surface prep and priming to finished mural work.',
      ru: 'Преображение общественного прохода от грунтовки поверхности до финальных деталей.',
    },
  },
  {
    id: 'interior',
    label: { hy: 'Ինտերիերի պատ', en: 'Interior Feature', ru: 'Интерьерная стена' },
    beforeSrc: 'images/interior-before.jpg',
    afterSrc: 'images/3.jpg',
    caption: {
      hy: 'Բնակելի կամ սրճարանի պատի ձևավորում՝ տարածքի լույսին և ոճին համապատասխան։',
      en: 'Custom interior feature wall tuned to the room’s natural light and furnishings.',
      ru: 'Роспись акцентной интерьерной стены с учётом света и стиля помещения.',
    },
  },
];

export const BeforeAfterSlider: React.FC<BeforeAfterSliderProps> = ({
  lang,
  beforeLabel,
  afterLabel,
  heading,
  sub,
}) => {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [sceneIdx, setSceneIdx] = useState(0);
  const [value, setValue] = useState(50);
  const draggingRef = useRef(false);

  const activeScene = SCENES[sceneIdx];

  const updateFromClientX = (clientX: number) => {
    const el = wrapRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0) return;
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setValue(Math.max(0, Math.min(100, pct)));
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    draggingRef.current = true;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // ignore
    }
    updateFromClientX(e.clientX);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    updateFromClientX(e.clientX);
  };

  const handlePointerEnd = () => {
    draggingRef.current = false;
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowLeft') {
      setValue((prev) => Math.max(0, prev - 5));
      e.preventDefault();
    } else if (e.key === 'ArrowRight') {
      setValue((prev) => Math.min(100, prev + 5));
      e.preventDefault();
    }
  };

  return (
    <section id="beforeAfter" className="scroll-mt-24 py-16 md:py-20 border-t border-[#6fa3e6]/15">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
        <div className="max-w-2xl">
          <h2 className="font-[var(--font-display)] text-2xl sm:text-3xl font-semibold tracking-tight text-[#f4f2ed]">
            {heading}
          </h2>
          <p className="mt-3 text-[15px] text-[#a6b0c3] leading-relaxed">{sub}</p>
        </div>

        {/* Scene Switcher */}
        <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[#0d172a] border border-[#6fa3e6]/20 self-start md:self-auto">
          {SCENES.map((scene, idx) => (
            <button
              key={scene.id}
              type="button"
              onClick={() => {
                setSceneIdx(idx);
                setValue(50);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                sceneIdx === idx
                  ? 'bg-[#2d62b5] text-[#f4f2ed]'
                  : 'text-[#a6b0c3] hover:text-[#f4f2ed]'
              }`}
            >
              {scene.label[lang]}
            </button>
          ))}
        </div>
      </div>

      <div
        ref={wrapRef}
        tabIndex={0}
        role="slider"
        aria-label={`${beforeLabel} / ${afterLabel}`}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(value)}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
        onLostPointerCapture={handlePointerEnd}
        onKeyDown={handleKeyDown}
        className="relative w-full max-w-4xl mx-auto aspect-[16/10] sm:aspect-[16/9.5] rounded-2xl overflow-hidden border border-[#6fa3e6]/25 bg-[#0a1324] cursor-ew-resize select-none touch-pan-y focus:outline-none focus-visible:ring-2 focus-visible:ring-[#d9a13b] shadow-[0_20px_50px_-20px_rgba(0,0,0,0.65)]"
      >
        <div className="absolute inset-0 pointer-events-none">
          <ArtworkImage
            key={`after-${activeScene.id}`}
            src={activeScene.afterSrc}
            fallbackSrc={activeScene.afterFallback}
            alt={afterLabel}
            label={afterLabel}
            sublabel={activeScene.label[lang]}
            variant="wall-after"
          />
        </div>

        <div
          className="absolute inset-0 pointer-events-none"
          style={{ clipPath: `inset(0 ${100 - value}% 0 0)` }}
        >
          <ArtworkImage
            key={`before-${activeScene.id}`}
            src={activeScene.beforeSrc}
            alt={beforeLabel}
            label={beforeLabel}
            sublabel={activeScene.label[lang]}
            variant="wall-before"
          />
        </div>

        <span className="pointer-events-none absolute top-4 left-4 text-xs font-medium tracking-wide text-[#f4f2ed] bg-[#08101f]/85 backdrop-blur-sm px-3 py-1 rounded-md border border-[#6fa3e6]/25">
          {beforeLabel}
        </span>
        <span className="pointer-events-none absolute top-4 right-4 text-xs font-medium tracking-wide text-[#ecc474] bg-[#08101f]/85 backdrop-blur-sm px-3 py-1 rounded-md border border-[#d9a13b]/40">
          {afterLabel}
        </span>

        <div
          className="pointer-events-none absolute top-0 bottom-0 w-px bg-gradient-to-b from-[#ecc474] via-[#d9a13b] to-[#6fa3e6] shadow-[0_0_12px_rgba(217,161,59,0.7)]"
          style={{ left: `${value}%` }}
        >
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-[#d9a13b] text-[#070b14] flex items-center justify-center shadow-lg border border-[#f6dfa6]/50">
            <MoveHorizontal className="w-5 h-5" />
          </div>
        </div>
      </div>

      <p className="mt-4 text-center text-xs text-[#a6b0c3] max-w-2xl mx-auto">
        {activeScene.caption[lang]}
      </p>
    </section>
  );
};
