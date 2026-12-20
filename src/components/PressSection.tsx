import React, { useEffect, useState } from 'react';
import { Award, Check, Copy, ExternalLink, Newspaper, Palette, Share2 } from 'lucide-react';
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
    kitTitle: 'Մամուլի կարճ բիոգրաֆիա և կիսվելու հղում',
    bio: 'Ռաֆայել Աթայանը (ծնվ․ 2008 թ․) հայ որմնանկարիչ և դիմանկարիչ է Քաջարանից։ Ստեղծում է մոնումենտալ բացօթյա որմնանկարներ պատերի վրա և մատիտով ու stippling տեխնիկայով դիմանկարներ թղթի վրա։ Կայք՝ atayanart.com · Կապ՝ rafayelatayan2@gmail.com։',
    copyBio: 'Պատճենել բիոգրաֆիան',
    copyLink: 'Պատճենել կայքի հղումը',
    copied: 'Պատճենված է',
  },
  en: {
    heading: 'Exhibitions, Awards & Press',
    sub: 'Milestones, public art initiatives, awards, and media coverage.',
    readLink: 'Read Feature',
    kind: { exhibition: 'Exhibition / Project', award: 'Award / Milestone', press: 'Press' },
    kitTitle: 'Press Bio & Quick Share',
    bio: 'Rafayel Atayan (b. 2008) is an Armenian muralist, street artist, and portrait artist from Kajaran. He creates large-scale exterior murals on walls and hand-drawn pencil and ink stippling portraits on paper. Website: atayanart.com · Contact: rafayelatayan2@gmail.com.',
    copyBio: 'Copy Press Bio',
    copyLink: 'Copy Site Link',
    copied: 'Copied',
  },
  ru: {
    heading: 'Выставки, награды и пресса',
    sub: 'Ключевые этапы, общественные проекты, достижения и публикации.',
    readLink: 'Открыть материал',
    kind: { exhibition: 'Выставка / Проект', award: 'Награда', press: 'Пресса' },
    kitTitle: 'Краткая биография для прессы и ссылка',
    bio: 'Рафаэль Атаян (род. 2008) — армянский художник-муралист и портретист из Каджарана. Создаёт монументальные уличные муралы на стенах и портреты карандашом и в технике stippling на бумаге. Сайт: atayanart.com · Контакт: rafayelatayan2@gmail.com.',
    copyBio: 'Скопировать био',
    copyLink: 'Скопировать ссылку',
    copied: 'Скопировано',
  },
} as const;

export const PressSection: React.FC<{ lang: Lang; refreshToken: number }> = ({
  lang,
  refreshToken,
}) => {
  const t = COPY[lang];
  const [items, setItems] = useState<PressItemData[]>(BASELINE_PRESS[lang]);
  const [copiedBio, setCopiedBio] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  const handleCopy = async (text: string, which: 'bio' | 'link') => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    if (which === 'bio') {
      setCopiedBio(true);
      setTimeout(() => setCopiedBio(false), 1800);
    } else {
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 1800);
    }
  };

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
        <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#f4f2ed]">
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

      {/* Media Kit & Quick Share Card */}
      <div className="mt-8 rounded-2xl border border-[#6fa3e6]/22 bg-[#0d172a]/85 p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="space-y-1.5 max-w-2xl">
          <p className="text-xs font-semibold text-[#ecc474] inline-flex items-center gap-2">
            <Share2 className="w-3.5 h-3.5 text-[#7fb0f0]" />
            {t.kitTitle}
          </p>
          <p className="text-sm text-[#c7d0e0] leading-relaxed">{t.bio}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => handleCopy(t.bio, 'bio')}
            className="inline-flex items-center gap-2 h-9 px-4 rounded-lg bg-[#d9a13b] text-[#070b14] text-xs font-semibold hover:bg-[#ecc474] transition-colors whitespace-nowrap"
          >
            {copiedBio ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            {copiedBio ? t.copied : t.copyBio}
          </button>
          <button
            type="button"
            onClick={() => handleCopy('https://atayanart.com/', 'link')}
            className="inline-flex items-center gap-2 h-9 px-4 rounded-lg border border-[#6fa3e6]/35 bg-[#080f1e] text-xs font-medium text-[#f4f2ed] hover:border-[#d9a13b]/60 transition-colors whitespace-nowrap"
          >
            {copiedLink ? <Check className="w-3.5 h-3.5 text-[#ecc474]" /> : <Copy className="w-3.5 h-3.5" />}
            {copiedLink ? t.copied : t.copyLink}
          </button>
        </div>
      </div>
    </section>
  );
};
