import React, { useEffect, useRef, useState } from 'react';
import { Download, Maximize2, Minimize2, MoveHorizontal } from 'lucide-react';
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
      hy: 'Բացօթյա պատի փոխակերպում՝ մաքուր սվաղից մինչև պաշտպանված, պատրաստի որմնանկար։',
      en: 'Exterior wall transformation from bare plaster to weather-sealed finished mural.',
      ru: 'Преображение уличной стены от чистой штукатурки до защищённого готового мурала.',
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
  const [exporting, setExporting] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const draggingRef = useRef(false);

  useEffect(() => {
    const onFs = () => setIsFullscreen(document.fullscreenElement === wrapRef.current);
    document.addEventListener('fullscreenchange', onFs);
    return () => document.removeEventListener('fullscreenchange', onFs);
  }, []);

  const toggleFullscreen = async (e: React.MouseEvent) => {
    e.stopPropagation();
    const el = wrapRef.current;
    if (!el) return;
    try {
      if (document.fullscreenElement === el) {
        await document.exitFullscreen();
      } else if (el.requestFullscreen) {
        await el.requestFullscreen();
      }
    } catch {
      // ignore if fullscreen unavailable
    }
  };

  const activeScene = SCENES[sceneIdx];

  const loadImg = (src: string): Promise<HTMLImageElement> =>
    new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error('load_error'));
      img.src = src;
    });

  const handleDownloadCollage = async () => {
    if (exporting) return;
    setExporting(true);
    try {
      const w = 1080;
      const h = 1920;
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      ctx.fillStyle = '#060c1a';
      ctx.fillRect(0, 0, w, h);

      const drawCover = (
        img: HTMLImageElement | null,
        y: number,
        boxH: number,
        fallbackLabel: string,
        fallbackBg: string
      ) => {
        if (img) {
          const aspect = img.width / img.height;
          const boxAspect = w / boxH;
          let dw = w;
          let dh = boxH;
          let dx = 0;
          let dy = y;
          if (aspect > boxAspect) {
            dw = boxH * aspect;
            dx = (w - dw) / 2;
          } else {
            dh = w / aspect;
            dy = y + (boxH - dh) / 2;
          }
          ctx.save();
          ctx.beginPath();
          ctx.rect(0, y, w, boxH);
          ctx.clip();
          ctx.drawImage(img, dx, dy, dw, dh);
          ctx.restore();
        } else {
          ctx.fillStyle = fallbackBg;
          ctx.fillRect(0, y, w, boxH);
          ctx.textAlign = 'center';
          ctx.fillStyle = '#ecc474';
          ctx.font = '700 44px "Noto Sans Armenian", "Cinzel", serif';
          ctx.fillText(fallbackLabel, w / 2, y + boxH / 2);
        }
      };

      const beforeImg = await loadImg(activeScene.beforeSrc).catch(() => null);
      const afterImg = await loadImg(activeScene.afterSrc).catch(() =>
        activeScene.afterFallback ? loadImg(activeScene.afterFallback).catch(() => null) : null
      );

      // Header bar
      ctx.textAlign = 'center';
      ctx.fillStyle = '#f6e0a9';
      ctx.font = '700 42px "Cinzel Decorative", "Cinzel", Georgia, serif';
      ctx.fillText('RAFAYEL ATAYAN', w / 2, 108);
      ctx.fillStyle = '#84b4f2';
      ctx.font = '600 22px "Noto Sans Armenian", "Plus Jakarta Sans", sans-serif';
      ctx.fillText(activeScene.label[lang], w / 2, 152);

      // Before top half & After bottom half
      const panelH = 770;
      const topY = 190;
      const botY = topY + panelH + 16;

      drawCover(beforeImg, topY, panelH, beforeLabel, '#192233');
      drawCover(afterImg, botY, panelH, afterLabel, '#102446');

      // Labels sized dynamically to fit Armenian / Russian / English strings cleanly
      ctx.textAlign = 'left';
      ctx.font = '700 28px "Noto Sans Armenian", "Plus Jakarta Sans", sans-serif';
      const beforeW = Math.min(w - 72, Math.max(180, ctx.measureText(beforeLabel).width + 48));
      ctx.fillStyle = 'rgba(7,11,20,0.84)';
      ctx.fillRect(36, topY + 32, beforeW, 62);
      ctx.fillStyle = '#f4f2ed';
      ctx.fillText(beforeLabel, 58, topY + 73, beforeW - 40);

      const afterW = Math.min(w - 72, Math.max(180, ctx.measureText(afterLabel).width + 48));
      ctx.fillStyle = 'rgba(7,11,20,0.86)';
      ctx.fillRect(36, botY + 32, afterW, 62);
      ctx.fillStyle = '#ecc474';
      ctx.fillText(afterLabel, 58, botY + 73, afterW - 40);

      // Gold center divider
      const g = ctx.createLinearGradient(0, 0, w, 0);
      g.addColorStop(0, '#6fa3e6');
      g.addColorStop(0.5, '#f3d88e');
      g.addColorStop(1, '#6fa3e6');
      ctx.fillStyle = g;
      ctx.fillRect(0, topY + panelH, w, 16);

      // Footer
      ctx.textAlign = 'center';
      ctx.fillStyle = '#d9a13b';
      ctx.font = '600 30px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('atayanart.com', w / 2, 1838);

      const link = document.createElement('a');
      link.href = canvas.toDataURL('image/png');
      link.download = `before-after-${activeScene.id}-9x16.png`;
      link.click();
    } finally {
      setExporting(false);
    }
  };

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
          <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#f4f2ed]">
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

        <span className="arch-keep-light pointer-events-none absolute top-4 left-4 text-xs font-medium tracking-wide text-[#f4f2ed] bg-[#08101f]/85 backdrop-blur-sm px-3 py-1 rounded-md border border-[#6fa3e6]/25">
          {beforeLabel}
        </span>
        <span className="arch-keep-light pointer-events-none absolute top-4 right-4 text-xs font-medium tracking-wide text-[#ecc474] bg-[#08101f]/85 backdrop-blur-sm px-3 py-1 rounded-md border border-[#d9a13b]/40">
          {afterLabel}
        </span>

        <button
          type="button"
          onPointerDown={(e) => e.stopPropagation()}
          onClick={toggleFullscreen}
          aria-label={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
          title={lang === 'hy' ? (isFullscreen ? 'Փակել լիաէկրանը' : 'Լիաէկրան') : lang === 'ru' ? (isFullscreen ? 'Выйти' : 'На весь экран') : isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
          className="arch-keep-light absolute bottom-3 right-3 z-20 inline-flex items-center justify-center w-9 h-9 rounded-lg bg-[#08101f]/85 border border-[#6fa3e6]/30 text-[#ecc474] hover:border-[#d9a13b] backdrop-blur-sm transition-colors"
        >
          {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
        </button>

        <div
          className="pointer-events-none absolute top-0 bottom-0 w-px bg-gradient-to-b from-[#ecc474] via-[#d9a13b] to-[#6fa3e6] shadow-[0_0_12px_rgba(217,161,59,0.7)]"
          style={{ left: `${value}%` }}
        >
          <div className="arch-keep-light absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-gradient-to-br from-[#d9a13b]/55 to-[#2d62b5]/65 backdrop-blur-md text-[#fff8eb] flex items-center justify-center shadow-[-4px_0_18px_rgba(217,161,59,0.45),4px_0_18px_rgba(45,108,210,0.48),inset_0_1px_0_rgba(255,244,212,0.45)] border border-[#ecc474]/65 border-r-[#6fa3e6]/65">
            <MoveHorizontal className="w-5 h-5" />
          </div>
        </div>
      </div>

      <div className="mt-4 flex flex-col sm:flex-row items-center justify-between gap-3 max-w-4xl mx-auto">
        <p className="text-xs text-[#a6b0c3] text-center sm:text-left">
          {activeScene.caption[lang]}
        </p>
        <button
          type="button"
          disabled={exporting}
          onClick={handleDownloadCollage}
          className="inline-flex items-center gap-2 h-9 px-4 rounded-lg border border-[#d9a13b]/45 bg-[#0d172a] text-xs font-medium text-[#ecc474] hover:bg-[#d9a13b] hover:text-[#070b14] disabled:opacity-55 transition-colors whitespace-nowrap shrink-0"
        >
          <Download className="w-3.5 h-3.5" />
          {lang === 'hy'
            ? exporting
              ? 'Ստեղծվում է…'
              : 'Ներբեռնել 9:16 կոլաժ'
            : lang === 'ru'
            ? exporting
              ? 'Создание…'
              : 'Скачать коллаж 9:16'
            : exporting
            ? 'Creating…'
            : 'Download 9:16 Collage'}
        </button>
      </div>
    </section>
  );
};
