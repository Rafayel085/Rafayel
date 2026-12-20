import React, { useEffect, useState } from 'react';
import { Award, ExternalLink, Newspaper, Palette } from 'lucide-react';
import { collection, getDocs, limit, orderBy, query } from 'firebase/firestore';
import { Lang } from '../data/portfolioData';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';

export interface PressItemData {
  id: string;
  kind: 'exhibition' | 'award' | 'press';
  year: string;
  title: string;
  venue?: string;
  summary?: string;
  linkUrl?: string;
}

const BASELINE_PRESS: Record<Lang, PressItemData[]> = {
  hy: [
    {
      id: 'pr-1',
      kind: 'exhibition',
      year: '2026',
      title: 'Քաջարանի բացօթյա մոնումենտալ որմնանկարների շարք',
      venue: 'Քաջարան, Սյունիք',
      summary: 'Քաղաքային հանրային տարածքներում իրականացված լայնամասշտաբ դիմանկարային և խորհրդանշական որմնանկարներ։',
    },
    {
      id: 'pr-2',
      kind: 'award',
      year: '2024',
      title: 'Երիտասարդ արվեստագետի համայնքային նախաձեռնություն',
      venue: 'Սյունիքի մարզ',
      summary: 'Առաջին ինքնուրույն բացօթյա որմնանկարի իրականացում՝ 16 տարեկանում։',
    },
  ],
  en: [
    {
      id: 'pr-1',
      kind: 'exhibition',
      year: '2026',
      title: 'Kajaran Outdoor Monumental Mural Series',
      venue: 'Kajaran, Syunik',
      summary: 'Permanent public-space portrait and heritage murals spanning urban walls across the city.',
    },
    {
      id: 'pr-2',
      kind: 'award',
      year: '2024',
      title: 'Youth Community Public Art Initiative',
      venue: 'Syunik Province',
      summary: 'Completed first independent exterior facade mural at age 16.',
    },
  ],
  ru: [
    {
      id: 'pr-1',
      kind: 'exhibition',
      year: '2026',
      title: 'Серия уличных монументальных муралов Каджарана',
      venue: 'Каджаран, Сюник',
      summary: 'Постоянные портретные и символические росписи на фасадах общественных пространств города.',
    },
    {
      id: 'pr-2',
      kind: 'award',
      year: '2024',
      title: 'Молодёжная инициатива городского искусства',
      venue: 'Сюникская область',
      summary: 'Реализация первого самостоятельного уличного мурала в 16 лет.',
    },
  ],
};

const COPY = {
  hy: {
    heading: 'Ցուցահանդեսներ, մրցանակներ և մամուլ',
    sub: 'Նախագծային հանգրվաններ, համայնքային նախաձեռնություններ և անդրադարձներ։',
    readLink: 'Բացել նյութը',
    kind: { exhibition: 'Ցուցահանդես / Նախագիծ', award: 'Մրցանակ / Նշում', press: 'Մամուլ' },
  },
  en: {
    heading: 'Exhibitions, Awards & Press',
    sub: 'Milestones, public art initiatives, awards, and media coverage.',
    readLink: 'Read Feature',
    kind: { exhibition: 'Exhibition / Project', award: 'Award / Milestone', press: 'Press' },
  },
  ru: {
    heading: 'Выставки, награды и пресса',
    sub: 'Ключевые этапы, общественные проекты, достижения и публикации.',
    readLink: 'Открыть материал',
    kind: { exhibition: 'Выставка / Проект', award: 'Награда', press: 'Пресса' },
  },
} as const;

export const PressSection: React.FC<{ lang: Lang; refreshToken: number }> = ({
  lang,
  refreshToken,
}) => {
  const t = COPY[lang];
  const [items, setItems] = useState<PressItemData[]>(BASELINE_PRESS[lang]);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const q = query(collection(db, 'pressItems'), orderBy('year', 'desc'), limit(24));
        const snap = await getDocs(q);
        if (!active) return;
        if (!snap.empty) {
          setItems(
            snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<PressItemData, 'id'>) }))
          );
        } else {
          setItems(BASELINE_PRESS[lang]);
        }
      } catch (err) {
        try {
          handleFirestoreError(err, OperationType.LIST, 'pressItems');
        } catch {
          if (active) setItems(BASELINE_PRESS[lang]);
        }
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [refreshToken, lang]);

  return (
    <section id="press" className="scroll-mt-24 py-16 md:py-20 border-t border-[#6fa3e6]/15">
      <div className="mb-10 max-w-2xl">
        <h2 className="font-[var(--font-display)] text-2xl sm:text-3xl font-semibold tracking-tight text-[#f4f2ed]">
          {t.heading}
        </h2>
        <p className="mt-3 text-[15px] text-[#a6b0c3] leading-relaxed">{t.sub}</p>
      </div>

      <div className="divide-y divide-[#6fa3e6]/16 border-y border-[#6fa3e6]/16">
        {items.map((item) => {
          const Icon =
            item.kind === 'award' ? Award : item.kind === 'press' ? Newspaper : Palette;
          return (
            <article
              key={item.id}
              className="py-5 grid grid-cols-1 md:grid-cols-[120px_1fr_auto] gap-3 md:gap-6 items-start"
            >
              <div className="flex items-center gap-2 text-xs text-[#ecc474] tabular-nums font-semibold">
                <Icon className="w-4 h-4 text-[#7fb0f0]" />
                <span>{item.year}</span>
              </div>
              <div className="space-y-1">
                <p className="text-[11px] font-medium text-[#7fb0f0]">
                  {t.kind[item.kind]}
                  {item.venue ? ` · ${item.venue}` : ''}
                </p>
                <h3 className="text-base font-semibold text-[#f4f2ed]">{item.title}</h3>
                {item.summary && (
                  <p className="text-sm text-[#a6b0c3] leading-relaxed max-w-2xl">{item.summary}</p>
                )}
              </div>
              {item.linkUrl && item.linkUrl.startsWith('https://') && (
                <a
                  href={item.linkUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#ecc474] hover:underline whitespace-nowrap"
                >
                  {t.readLink}
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
};
