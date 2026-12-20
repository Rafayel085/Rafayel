import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { Lang } from '../data/portfolioData';

interface CreativeTimelineProps {
  lang: Lang;
  onFilterYear: (year: '2023' | '2024' | '2026') => void;
}

interface MilestoneItem {
  year: string;
  filterYear?: '2023' | '2024' | '2026';
  age: string;
  title: string;
  desc: string;
  tag: string;
}

const TIMELINE_COPY: Record<
  Lang,
  { heading: string; sub: string; viewWorks: string; items: MilestoneItem[] }
> = {
  hy: {
    heading: 'Ստեղծագործական ուղին · 2023 → 2026',
    sub: 'Առաջին կետագրության դիմանկարներից մինչև Քաջարանի լայնամասշտաբ փողոցային որմնանկարները՝ երեք տարվա հետևողական աճ։',
    viewWorks: 'Դիտել այս տարվա աշխատանքները',
    items: [
      {
        year: '2023 · Ապրիլ',
        filterYear: '2023',
        age: '14 տարեկան',
        title: 'Գրաֆիկա, մատիտ և կետագրություն (Stippling)',
        desc: 'Սկզբնական մանրակրկիտ դիմանկարները՝ կառուցված հազարավոր մանր կետերով ու գրաֆիտային ստվերներով։ Այստեղ ձևավորվեց լույսի և ծավալի ճշգրիտ զգացողությունը։',
        tag: 'Մատիտ և թանաք',
      },
      {
        year: '2023 · Օգոստոս',
        filterYear: '2023',
        age: '14 տարեկան',
        title: 'Դիմանկարային շարքի առաջին պատվերները',
        desc: 'Հավասարակշռված դեմքի համամասնություններ, ռեալիստիկ դիտակետ և երկարատև մշակումով անհատական դիմանկարներ՝ թղթի վրա։',
        tag: 'Դիմանկար',
      },
      {
        year: '2024',
        filterYear: '2024',
        age: '16 տարեկան',
        title: 'Անցում բացօթյա պատերին',
        desc: 'Թղթից դեպի քաղաքային միջավայր․ առաջին լայնամասշտաբ աշխատանքները դիմացկուն ֆասադային ներկերով ու պաշտպանիչ ծածկով։',
        tag: 'Առաջին որմնանկար',
      },
      {
        year: '2026 · Օգոստոս',
        filterYear: '2026',
        age: '17 տարեկան',
        title: 'Քաջարանի հուշարձանային որմնանկարները',
        desc: 'Հրապարակային տարածքների և բարձր պատերի ձևավորում՝ Գարեգին Նժդեհի և խորհրդանշական կերպարների պատկերումով, հաշվի առնելով լեռնային կլիման ու ճարտարապետությունը։',
        tag: 'Մոնումենտալ որմնանկար',
      },
      {
        year: '2026+',
        age: 'Բաց պատվերների համար',
        title: 'Համագործակցություններ ամբողջ Հայաստանում',
        desc: 'Պատվերով ֆասադային և ինտերիերային որմնանկարներ, անհատական դիմանկարներ և համայնքային/հովանավորչական նախագծեր։',
        tag: 'Նոր նախագծեր',
      },
    ],
  },
  en: {
    heading: 'Creative Journey · 2023 → 2026',
    sub: 'Three years of steady growth from delicate stippling portraits at age 14 to monumental outdoor murals across Kajaran.',
    viewWorks: 'View works from this year',
    items: [
      {
        year: '2023 · April',
        filterYear: '2023',
        age: 'Age 14',
        title: 'Graphite & Fine Stippling Foundations',
        desc: 'Early detailed portraits built from thousands of ink dots and careful graphite shading, sharpening contrast control and anatomical accuracy.',
        tag: 'Pencil & Ink',
      },
      {
        year: '2023 · August',
        filterYear: '2023',
        age: 'Age 14',
        title: 'First Realism Portrait Studies',
        desc: 'Balanced facial proportions, fine texture study, and commissioned paper portraits executed with patient layering.',
        tag: 'Portraiture',
      },
      {
        year: '2024',
        filterYear: '2024',
        age: 'Age 16',
        title: 'Stepping onto Outdoor Walls',
        desc: 'Transition from paper to urban surfaces using weather-resistant exterior paints, primers, and structured grid scaling.',
        tag: 'First Outdoor Mural',
      },
      {
        year: '2026 · August',
        filterYear: '2026',
        age: 'Age 17',
        title: 'Monumental Murals in Kajaran',
        desc: 'Public-space walls and iconic Armenian portraiture engineered for mountain light, architectural scale, and multi-year outdoor durability.',
        tag: 'Monumental Mural',
      },
      {
        year: '2026+',
        age: 'Open for Commissions',
        title: 'Projects Across Armenia',
        desc: 'Available for exterior facades, interior feature walls, custom portraits, and municipal or corporate sponsorship murals.',
        tag: 'Next Chapter',
      },
    ],
  },
  ru: {
    heading: 'Творческий путь · 2023 → 2026',
    sub: 'Три года последовательного роста: от кропотливой точечной графики в 14 лет до монументальных муралов в Каджаране.',
    viewWorks: 'Смотреть работы этого года',
    items: [
      {
        year: '2023 · Апрель',
        filterYear: '2023',
        age: '14 лет',
        title: 'Графика, карандаш и пуантилизм (Stippling)',
        desc: 'Первые детальные портреты из тысяч мелких точек и графитной штриховки — здесь сформировалось чувство света и объёма.',
        tag: 'Карандаш и тушь',
      },
      {
        year: '2023 · Август',
        filterYear: '2023',
        age: '14 лет',
        title: 'Первые реалистичные портреты',
        desc: 'Точная передача пропорций лица, проработка фактуры и индивидуальные графические портреты на бумаге.',
        tag: 'Портрет',
      },
      {
        year: '2024',
        filterYear: '2024',
        age: '16 лет',
        title: 'Выход на городские стены',
        desc: 'Переход от бумаги к масштабным фасадным поверхностям с применением стойких уличных красок и грунтовки.',
        tag: 'Первый мурал',
      },
      {
        year: '2026 · Август',
        filterYear: '2026',
        age: '17 лет',
        title: 'Монументальные муралы Каджарана',
        desc: 'Крупные общественные росписи с учётом горного климата, архитектуры и долгой сохранности цвета.',
        tag: 'Монументальная роспись',
      },
      {
        year: '2026+',
        age: 'Открыт к заказам',
        title: 'Проекты по всей Армении',
        desc: 'Фасадные и интерьерные росписи на заказ, индивидуальные портреты, муниципальные и спонсорские проекты.',
        tag: 'Новый этап',
      },
    ],
  },
};

export const CreativeTimeline: React.FC<CreativeTimelineProps> = ({ lang, onFilterYear }) => {
  const copy = TIMELINE_COPY[lang];

  return (
    <section
      id="timeline"
      className="scroll-mt-24 py-16 md:py-20 border-t border-[#6fa3e6]/15"
    >
      <div className="mb-12 max-w-2xl">
        <h2 className="font-[var(--font-display)] text-2xl sm:text-3xl font-semibold tracking-tight text-[#f4f2ed]">
          {copy.heading}
        </h2>
        <p className="mt-3 text-[15px] text-[#a6b0c3] leading-relaxed">{copy.sub}</p>
      </div>

      <div className="relative pl-6 sm:pl-10">
        {/* Vertical Gold-to-Cobalt Timeline Spine */}
        <div
          aria-hidden="true"
          className="absolute left-[7px] sm:left-[15px] top-2 bottom-2 w-px bg-gradient-to-b from-[#ecc474] via-[#6fa3e6]/70 to-[#2d62b5]/25"
        />

        <div className="space-y-6">
          {copy.items.map((item, idx) => {
            const isGold = idx % 2 === 0;
            return (
              <article
                key={item.year}
                className="relative group rounded-2xl border border-[#6fa3e6]/16 bg-[#0d172a]/85 hover:border-[#d9a13b]/50 transition-colors p-5 sm:p-6"
              >
                {/* Node dot on spine */}
                <span
                  aria-hidden="true"
                  className={`absolute -left-[22px] sm:-left-[30px] top-7 w-3 h-3 rounded-full border-2 border-[#070b14] ${
                    isGold
                      ? 'bg-[#ecc474] shadow-[0_0_12px_rgba(236,196,116,0.7)]'
                      : 'bg-[#6fa3e6] shadow-[0_0_12px_rgba(111,163,230,0.7)]'
                  }`}
                />

                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <div className="flex flex-wrap items-center gap-3 text-xs">
                    <span className="font-semibold text-[#ecc474] tabular-nums">{item.year}</span>
                    <span className="text-[#6fa3e6]/50">·</span>
                    <span className="text-[#7fb0f0] font-medium">{item.age}</span>
                  </div>
                  <span className="text-[11px] font-medium text-[#a6b0c3]">{item.tag}</span>
                </div>

                <h3 className="text-base sm:text-lg font-semibold text-[#f4f2ed]">{item.title}</h3>
                <p className="mt-2 text-sm text-[#a6b0c3] leading-relaxed max-w-3xl">
                  {item.desc}
                </p>

                {item.filterYear && (
                  <button
                    type="button"
                    onClick={() => {
                      onFilterYear(item.filterYear!);
                      document.getElementById('works')?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-[#ecc474] hover:text-[#f6dfa6] transition-colors"
                  >
                    {copy.viewWorks}
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};
