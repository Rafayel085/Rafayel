import React, { useEffect, useRef, useState } from 'react';
import { ExternalLink, Play } from 'lucide-react';
import { CONTACT, Lang } from '../data/portfolioData';
import { BrandMark } from './BrandMark';

interface ProcessReelsGalleryProps {
  lang: Lang;
  videoErrorText: string;
  playVideoSignal?: number;
}

const REELS_COPY: Record<
  Lang,
  {
    title: string;
    sub: string;
    watchIg: string;
    cards: Array<{ num: string; title: string; desc: string; tag: string }>;
  }
> = {
  hy: {
    title: 'Գործընթացի տեսանյութեր և Reels',
    sub: 'Դիտեք պատի նախապատրաստման, գծանշման, ստվերանկարման և վերջնական ծածկույթի իրական կադրերը։',
    watchIg: 'Դիտել Instagram-ում',
    cards: [
      {
        num: '01',
        title: 'Հիմնական որմնանկարի ժամանակագրություն',
        desc: 'Ամբողջական ընթացքը՝ մաքուր պատից մինչև կերպարի մանրամասն ավարտը։',
        tag: 'Գլխավոր հոլովակ',
      },
      {
        num: '02',
        title: 'Ցանցային գծանշում և համամասնություններ',
        desc: 'Ինչպես է փոքր էսքիզը ճշգրիտ տեղափոխվում բարձր բացօթյա պատի վրա։',
        tag: 'Մասշտաբավորում',
      },
      {
        num: '03',
        title: 'Գույների շերտավորում և UV լաքապատում',
        desc: 'Երկարատև արևային ու տեղումային դիմացկունության ապահովում։',
        tag: 'Ավարտական շերտ',
      },
    ],
  },
  en: {
    title: 'Process Videos & Reels',
    sub: 'Behind-the-scenes clips from wall priming and grid sketching through final protective coating.',
    watchIg: 'Watch on Instagram',
    cards: [
      {
        num: '01',
        title: 'Main Mural Time-Lapse',
        desc: 'From bare concrete surface to finished portrait highlights and crisp linework.',
        tag: 'Featured Reel',
      },
      {
        num: '02',
        title: 'Grid Mapping & Proportions',
        desc: 'Translating a tight paper sketch accurately across a tall exterior facade.',
        tag: 'Scaling Stage',
      },
      {
        num: '03',
        title: 'Layering & Weatherproof Seal',
        desc: 'UV-stable pigment layering finished with protective outdoor varnish.',
        tag: 'Final Finish',
      },
    ],
  },
  ru: {
    title: 'Видео процесса и Reels',
    sub: 'Кадры со стройплощадки: от грунтовки и разметки сетки до финального защитного слоя.',
    watchIg: 'Смотреть в Instagram',
    cards: [
      {
        num: '01',
        title: 'Основной таймлапс мурала',
        desc: 'Весь путь от пустой стены до проработанных светотеней и финальных деталей.',
        tag: 'Главный ролик',
      },
      {
        num: '02',
        title: 'Разметка и перенос пропорций',
        desc: 'Точное масштабирование эскиза на высокий уличный фасад.',
        tag: 'Подготовка',
      },
      {
        num: '03',
        title: 'Слои краски и UV-защита',
        desc: 'Стойкие пигменты и защитный лак против солнца и осадков.',
        tag: 'Финал',
      },
    ],
  },
};

export const ProcessReelsGallery: React.FC<ProcessReelsGalleryProps> = ({
  lang,
  videoErrorText,
  playVideoSignal,
}) => {
  const copy = REELS_COPY[lang];
  const [videoFailed, setVideoFailed] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (!playVideoSignal) return;
    const vid = videoRef.current;
    if (!vid) return;
    setTimeout(() => {
      vid.scrollIntoView({ behavior: 'smooth', block: 'center' });
      vid.play().catch(() => {
        // user can click play manually if blocked or file missing
      });
    }, 180);
  }, [playVideoSignal]);

  return (
    <div className="mt-10 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h3 className="font-display text-xl sm:text-2xl font-semibold text-[#f4f2ed]">
            {copy.title}
          </h3>
          <p className="mt-1.5 text-sm text-[#a6b0c3] max-w-2xl">{copy.sub}</p>
        </div>
        <a
          href={CONTACT.instagramUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 h-9 px-4 rounded-lg border border-[#6fa3e6]/30 text-xs font-medium text-[#7fb0f0] hover:border-[#d9a13b]/60 hover:text-[#ecc474] transition-colors self-start sm:self-auto whitespace-nowrap"
        >
          {copy.watchIg}
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Card 1: Main interactive playable video */}
        <article className="flex flex-col rounded-2xl overflow-hidden border border-[#d9a13b]/35 bg-[#0d172a]/90">
          <div className="relative aspect-[9/13] bg-[#070c16] overflow-hidden">
            {!videoFailed ? (
              <video
                ref={videoRef}
                id="mural-process-video"
                src="/images/mural.mp4"
                controls
                playsInline
                preload="metadata"
                poster="/images/2.jpg"
                onError={() => setVideoFailed(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center text-center p-6 bg-gradient-to-b from-[#132546] via-[#0c1629] to-[#070b14]">
                <div className="w-12 h-12 rounded-full border border-[#d9a13b]/40 bg-[#070b14]/60 flex items-center justify-center mb-3">
                  <Play className="w-5 h-5 text-[#ecc474] ml-0.5" />
                </div>
                <BrandMark className="w-8 h-8 mb-3 opacity-80" />
                <p className="text-xs text-[#a6b0c3] leading-relaxed">{videoErrorText}</p>
              </div>
            )}
          </div>
          <div className="p-4 flex flex-col gap-1.5">
            <span className="text-[11px] font-medium text-[#ecc474]">
              {copy.cards[0].num} · {copy.cards[0].tag}
            </span>
            <h4 className="text-sm font-semibold text-[#f4f2ed]">{copy.cards[0].title}</h4>
            <p className="text-xs text-[#a6b0c3] leading-relaxed">{copy.cards[0].desc}</p>
          </div>
        </article>

        {/* Cards 2 & 3: Stylized vertical Reel cards linking to Instagram */}
        {copy.cards.slice(1).map((card, i) => (
          <a
            key={card.num}
            href={CONTACT.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex flex-col rounded-2xl overflow-hidden border border-[#6fa3e6]/18 bg-[#0d172a]/90 hover:border-[#d9a13b]/50 transition-colors"
          >
            <div
              className="relative aspect-[9/13] flex flex-col items-center justify-center text-center p-6 overflow-hidden"
              style={{
                background:
                  i === 0
                    ? 'radial-gradient(ellipse at 30% 25%, rgba(45,98,181,0.45), transparent 62%), radial-gradient(ellipse at 75% 80%, rgba(217,161,59,0.22), transparent 60%), linear-gradient(180deg, #0f1e38 0%, #080f1d 100%)'
                    : 'radial-gradient(ellipse at 72% 28%, rgba(217,161,59,0.28), transparent 60%), radial-gradient(ellipse at 25% 78%, rgba(45,98,181,0.45), transparent 62%), linear-gradient(180deg, #101e36 0%, #080f1d 100%)',
              }}
            >
              {/* Subtle architectural grid overlay */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-20"
                style={{
                  backgroundImage:
                    'linear-gradient(to right, rgba(111,163,230,0.35) 1px, transparent 1px), linear-gradient(to bottom, rgba(111,163,230,0.25) 1px, transparent 1px)',
                  backgroundSize: '42px 42px',
                }}
              />
              <div className="relative z-10 w-14 h-14 rounded-full border border-[#ecc474]/45 bg-[#08101f]/75 flex items-center justify-center group-hover:scale-105 group-hover:border-[#ecc474] transition-transform">
                <Play className="w-5 h-5 text-[#ecc474] ml-0.5" />
              </div>
              <p className="relative z-10 mt-4 font-display text-lg tracking-wider text-[#f4f2ed]/90">
                REEL {card.num}
              </p>
              <span className="relative z-10 mt-2 inline-flex items-center gap-1 text-[11px] font-medium text-[#7fb0f0]">
                {copy.watchIg}
                <ExternalLink className="w-3 h-3" />
              </span>
            </div>
            <div className="p-4 flex flex-col gap-1.5">
              <span className="text-[11px] font-medium text-[#7fb0f0]">
                {card.num} · {card.tag}
              </span>
              <h4 className="text-sm font-semibold text-[#f4f2ed]">{card.title}</h4>
              <p className="text-xs text-[#a6b0c3] leading-relaxed">{card.desc}</p>
            </div>
          </a>
        ))}
      </div>
    </div>
  );
};
