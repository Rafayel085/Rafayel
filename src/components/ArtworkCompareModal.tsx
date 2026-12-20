import React, { useEffect, useState } from 'react';
import { Columns2, X } from 'lucide-react';
import { Lang, WorkItem } from '../data/portfolioData';
import { ArtworkImage } from './ArtworkImage';

interface ArtworkCompareModalProps {
  open: boolean;
  lang: Lang;
  works: WorkItem[];
  onClose: () => void;
  onOrderStyle: (work: WorkItem) => void;
}

const COPY = {
  hy: {
    title: 'Աշխատանքների համեմատություն',
    left: 'Աշխատանք 1',
    right: 'Աշխատանք 2',
    year: 'Տարեթիվ',
    place: 'Վայրը',
    specs: 'Տեխնիկական տվյալներ',
    order: 'Պատվիրել այս ոճով',
    close: 'Փակել',
  },
  en: {
    title: 'Side-by-Side Comparison',
    left: 'Artwork 1',
    right: 'Artwork 2',
    year: 'Year',
    place: 'Location',
    specs: 'Specifications',
    order: 'Order in This Style',
    close: 'Close',
  },
  ru: {
    title: 'Сравнение работ рядом',
    left: 'Работа 1',
    right: 'Работа 2',
    year: 'Год',
    place: 'Локация',
    specs: 'Характеристики',
    order: 'Заказать в этом стиле',
    close: 'Закрыть',
  },
} as const;

export const ArtworkCompareModal: React.FC<ArtworkCompareModalProps> = ({
  open,
  lang,
  works,
  onClose,
  onOrderStyle,
}) => {
  const t = COPY[lang];
  const [leftId, setLeftId] = useState<number>(works[0]?.id ?? 0);
  const [rightId, setRightId] = useState<number>(works[1]?.id ?? works[0]?.id ?? 0);

  useEffect(() => {
    if (!open) return;
    document.body.classList.add('no-scroll');
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.classList.remove('no-scroll');
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  if (!open || works.length === 0) return null;

  const leftWork = works.find((w) => w.id === leftId) ?? works[0];
  const rightWork = works.find((w) => w.id === rightId) ?? works[1] ?? works[0];

  const renderColumn = (
    label: string,
    work: WorkItem,
    selectedId: number,
    onChange: (id: number) => void
  ) => {
    const d = work[lang];
    return (
      <div className="flex flex-col gap-3 rounded-xl border border-[#6fa3e6]/22 bg-[#080f1e]/80 p-3.5 sm:p-4">
        <label className="flex flex-col gap-1 text-[11px] text-[#a6b0c3]">
          <span>{label}</span>
          <select
            value={selectedId}
            onChange={(e) => onChange(Number(e.target.value))}
            className="h-9 px-2.5 rounded-lg bg-[#0d172a] border border-[#6fa3e6]/25 text-xs text-[#f4f2ed] focus:outline-none focus:border-[#d9a13b]"
          >
            {works.map((w) => (
              <option key={w.id} value={w.id}>
                {w[lang].shortLabel} ({w.year})
              </option>
            ))}
          </select>
        </label>

        <div className="aspect-[4/3] w-full overflow-hidden rounded-lg border border-[#6fa3e6]/16 bg-[#060a14]">
          <ArtworkImage
            src={work.img}
            alt={d.title}
            label={d.shortLabel}
            sublabel={d.streetLabel}
            variant={work.category === 'drawing' ? 'drawing' : 'mural'}
            className="w-full h-full object-cover object-top"
          />
        </div>

        <h4 className="font-display text-sm sm:text-base font-semibold text-[#f4f2ed] leading-snug">
          {d.title}
        </h4>

        <dl className="grid grid-cols-1 gap-1.5 text-xs border-t border-[#6fa3e6]/14 pt-3">
          <div className="flex items-start justify-between gap-2">
            <dt className="text-[#8f9cb5] shrink-0">{t.year}</dt>
            <dd className="text-[#ecc474] font-medium tabular-nums text-right">{work.year}</dd>
          </div>
          <div className="flex items-start justify-between gap-2">
            <dt className="text-[#8f9cb5] shrink-0">{t.place}</dt>
            <dd className="text-[#d6dce8] text-right">{d.streetLabel}</dd>
          </div>
          <div className="pt-1">
            <dt className="text-[#8f9cb5] mb-1">{t.specs}</dt>
            <dd className="text-[#a6b0c3] leading-relaxed">{d.specs.join(' · ')}</dd>
          </div>
        </dl>

        <button
          type="button"
          onClick={() => {
            onClose();
            onOrderStyle(work);
          }}
          className="mt-auto inline-flex items-center justify-center h-9 px-3 rounded-lg bg-[#d9a13b] text-[#fff8eb] text-xs font-semibold transition-colors"
        >
          {t.order}
        </button>
      </div>
    );
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t.title}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-3 sm:p-5"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-4xl max-h-[90dvh] flex flex-col rounded-2xl border border-[#6fa3e6]/28 bg-[#0d172a] shadow-2xl overflow-hidden"
      >
        <div className="shrink-0 flex items-center justify-between gap-3 px-5 py-4 border-b border-[#6fa3e6]/18">
          <div className="flex items-center gap-2 text-[#f4f2ed]">
            <Columns2 className="w-4 h-4 text-[#ecc474]" />
            <h3 className="font-display text-base sm:text-lg font-semibold">{t.title}</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.close}
            className="w-9 h-9 rounded-full border border-[#6fa3e6]/25 flex items-center justify-center text-[#d6dce8] hover:border-[#d9a13b]/60 shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="overflow-y-auto flex-1 min-h-0 p-4 sm:p-5 grid grid-cols-1 md:grid-cols-2 gap-4">
          {renderColumn(t.left, leftWork, leftId, setLeftId)}
          {renderColumn(t.right, rightWork, rightId, setRightId)}
        </div>
      </div>
    </div>
  );
};
