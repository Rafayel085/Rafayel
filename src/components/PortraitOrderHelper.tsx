import React, { useMemo, useRef, useState } from 'react';
import { Clock, Send, Upload, X } from 'lucide-react';
import { Lang } from '../data/portfolioData';

import { Currency, formatMoney } from '../lib/currency';
import { PhotoQualityChecker } from './PhotoQualityChecker';

interface PortraitOrderHelperProps {
  lang: Lang;
  currency: Currency;
  onSendPortraitOrder: (summary: string, refPhotoDataUrl: string | null) => void;
}

type FormatKey = 'a4' | 'a3' | 'a2';
type TechKey = 'pencil' | 'stippling';

const COPY = {
  hy: {
    heading: 'Դիմանկարի պատվերի օգնական',
    sub: 'Ընտրեք թղթի չափսը, տեխնիկան և դեմքերի քանակը՝ մոտավոր գինն ու պատրաստման ժամկետը տեսնելու համար։ Կարող եք նաև կցել հղման լուսանկար։',
    format: 'Թղթի չափս',
    technique: 'Տեխնիկա',
    pencil: 'Մատիտ / Գրաֆիտ',
    stippling: 'Կետագրություն (Stippling)',
    faces: 'Դեմքերի քանակ',
    framing: 'Շրջանակավորում',
    noFrame: 'Առանց շրջանակի',
    withFrame: 'Ապակիով փայտե շրջանակ (+12,000 ֏)',
    urgent: 'Շտապ պատվեր (կրճատված ժամկետ, +30%)',
    uploadRef: 'Կցել հղման լուսանկար (ըստ ցանկության)',
    changeRef: 'Փոխել լուսանկարը',
    removeRef: 'Հեռացնել',
    estPrice: 'Մոտավոր արժեք',
    estDays: 'Պատրաստման ժամկետ',
    daysSuffix: 'օր',
    note: 'Ճշգրիտ գինն ու առաքման պայմանները հաստատվում են լուսանկարը դիտելուց հետո։',
    sendBtn: 'Տեղափոխել պատվերի ձև',
    refAttachedLabel: 'Հղման լուսանկարը պատրաստ է ուղարկման',
    summaryTitle: 'Դիմանկարի պատվեր',
    sizeLabels: { a4: 'A4 (21×30 սմ)', a3: 'A3 (30×42 սմ)', a2: 'A2 (42×59 սմ)' },
  },
  en: {
    heading: 'Portrait Commission Helper',
    sub: 'Choose size, technique, and number of subjects to preview an estimated price and turnaround time. Optionally attach a reference photo.',
    format: 'Paper Format',
    technique: 'Technique',
    pencil: 'Graphite Pencil',
    stippling: 'Fine Stippling (Ink)',
    faces: 'Number of Subjects',
    framing: 'Framing',
    noFrame: 'Unframed (Protective Tube)',
    withFrame: 'Gallery Frame + Mat (+12,000 ֏)',
    urgent: 'Priority Turnaround (+30%)',
    uploadRef: 'Attach Reference Photo (optional)',
    changeRef: 'Change Photo',
    removeRef: 'Remove',
    estPrice: 'Estimated Price',
    estDays: 'Estimated Turnaround',
    daysSuffix: 'days',
    note: 'Final quote and shipping details are confirmed after reviewing the photo.',
    sendBtn: 'Send to Order Form',
    refAttachedLabel: 'Reference photo ready to attach',
    summaryTitle: 'Portrait Order',
    sizeLabels: { a4: 'A4 (21×30 cm)', a3: 'A3 (30×42 cm)', a2: 'A2 (42×59 cm)' },
  },
  ru: {
    heading: 'Помощник заказа портрета',
    sub: 'Выберите формат, технику и количество лиц, чтобы увидеть ориентировочную стоимость и срок выполнения. При желании прикрепите фото-референс.',
    format: 'Формат бумаги',
    technique: 'Техника',
    pencil: 'Карандаш / Графит',
    stippling: 'Пуантилизм (Stippling)',
    faces: 'Количество лиц',
    framing: 'Оформление в раму',
    noFrame: 'Без рамы (в тубусе)',
    withFrame: 'Деревянная рама с паспарту (+12 000 ֏)',
    urgent: 'Срочный заказ (+30%)',
    uploadRef: 'Прикрепить фото-референс (необязательно)',
    changeRef: 'Заменить фото',
    removeRef: 'Убрать',
    estPrice: 'Ориентировочная цена',
    estDays: 'Срок выполнения',
    daysSuffix: 'дн.',
    note: 'Точная стоимость и доставка подтверждаются после просмотра фотографии.',
    sendBtn: 'Перенести в форму заказа',
    refAttachedLabel: 'Фото-референс готово к отправке',
    summaryTitle: 'Заказ портрета',
    sizeLabels: { a4: 'A4 (21×30 см)', a3: 'A3 (30×42 см)', a2: 'A2 (42×59 см)' },
  },
} as const;

const BASE_PRICES: Record<FormatKey, number> = {
  a4: 25000,
  a3: 42000,
  a2: 68000,
};

const BASE_DAYS: Record<FormatKey, [number, number]> = {
  a4: [4, 6],
  a3: [6, 9],
  a2: [10, 14],
};

function compressImageFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      try {
        const maxDim = 1080;
        let w = img.width;
        let h = img.height;
        if (w > maxDim || h > maxDim) {
          const ratio = Math.min(maxDim / w, maxDim / h);
          w = Math.round(w * ratio);
          h = Math.round(h * ratio);
        }
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) throw new Error('canvas_unavailable');
        ctx.drawImage(img, 0, 0, w, h);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.82);
        resolve(dataUrl);
      } catch (err) {
        reject(err);
      } finally {
        URL.revokeObjectURL(objectUrl);
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('load_failed'));
    };
    img.src = objectUrl;
  });
}

export const PortraitOrderHelper: React.FC<PortraitOrderHelperProps> = ({
  lang,
  currency,
  onSendPortraitOrder,
}) => {
  const t = COPY[lang];
  const fileRef = useRef<HTMLInputElement>(null);

  const [format, setFormat] = useState<FormatKey>('a3');
  const [tech, setTech] = useState<TechKey>('stippling');
  const [faces, setFaces] = useState<1 | 2 | 3>(1);
  const [framed, setFramed] = useState(false);
  const [urgent, setUrgent] = useState(false);
  const [refPhotoUrl, setRefPhotoUrl] = useState<string | null>(null);

  const estimate = useMemo(() => {
    const base = BASE_PRICES[format];
    const techMult = tech === 'stippling' ? 1.25 : 1;
    const faceAddon = (faces - 1) * Math.round(base * 0.45);
    const frameCost = framed ? 12000 : 0;
    const subtotal = Math.round((base * techMult + faceAddon + frameCost) / 1000) * 1000;
    const total = urgent ? Math.round((subtotal * 1.3) / 1000) * 1000 : subtotal;
    const high = Math.round((total * 1.15) / 1000) * 1000;

    const [dMin, dMax] = BASE_DAYS[format];
    const techDays = tech === 'stippling' ? 2 : 0;
    const faceDays = (faces - 1) * 2;
    const factor = urgent ? 0.65 : 1;
    const minDays = Math.max(2, Math.round((dMin + techDays + faceDays) * factor));
    const maxDays = Math.max(minDays + 1, Math.round((dMax + techDays + faceDays) * factor));

    return { total, high, minDays, maxDays };
  }, [format, tech, faces, framed, urgent]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !file.type.startsWith('image/')) return;
    try {
      const compressed = await compressImageFile(file);
      setRefPhotoUrl(compressed);
    } catch {
      // ignore invalid image
    } finally {
      e.target.value = '';
    }
  };

  const handleApply = () => {
    const priceLabel = `${formatMoney(estimate.total, currency)} – ${formatMoney(estimate.high, currency)}`;
    const amdRef =
      currency !== 'AMD'
        ? ` (${estimate.total.toLocaleString()} – ${estimate.high.toLocaleString()} ֏)`
        : '';
    const frameLabel = framed
      ? lang === 'en'
        ? `Gallery Frame + Mat (+${formatMoney(12000, currency)})`
        : lang === 'ru'
        ? `Деревянная рама с паспарту (+${formatMoney(12000, currency)})`
        : `Ապակիով փայտե շրջանակ (+${formatMoney(12000, currency)})`
      : t.noFrame;
    const lines = [
      `${t.summaryTitle}:`,
      `• ${t.format}: ${t.sizeLabels[format]}`,
      `• ${t.technique}: ${tech === 'stippling' ? t.stippling : t.pencil}`,
      `• ${t.faces}: ${faces === 3 ? '3+' : faces}`,
      `• ${t.framing}: ${frameLabel}`,
      urgent ? `• ${t.urgent}` : '',
      `• ${t.estPrice}: ${priceLabel}${amdRef}`,
      `• ${t.estDays}: ${estimate.minDays}–${estimate.maxDays} ${t.daysSuffix}`,
    ].filter(Boolean);
    onSendPortraitOrder(lines.join('\n'), refPhotoUrl);
  };

  return (
    <section
      id="portrait-helper"
      className="scroll-mt-24 py-16 md:py-20 border-t border-[#6fa3e6]/15"
    >
      <div className="mb-10 max-w-2xl">
        <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#f4f2ed]">
          {t.heading}
        </h2>
        <p className="mt-3 text-[15px] text-[#a6b0c3] leading-relaxed">{t.sub}</p>
      </div>

      <div className="rounded-2xl border border-[#6fa3e6]/20 bg-[#0d172a]/90 p-5 sm:p-7 grid grid-cols-1 lg:grid-cols-[1.35fr_0.85fr] gap-8 items-start">
        <div className="space-y-6">
          {/* Format Selector */}
          <div>
            <p className="text-xs font-medium text-[#7fb0f0] mb-2.5">{t.format}</p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {(['a4', 'a3', 'a2'] as FormatKey[]).map((key) => {
                const active = format === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setFormat(key)}
                    className={`p-3.5 rounded-xl border text-left transition-colors ${
                      active
                        ? 'border-[#d9a13b] bg-[#d9a13b]/14 text-[#f4f2ed]'
                        : 'border-[#6fa3e6]/16 bg-[#080f1e]/80 text-[#a6b0c3] hover:border-[#6fa3e6]/45 hover:text-[#f4f2ed]'
                    }`}
                  >
                    <div className="text-sm font-semibold">{t.sizeLabels[key]}</div>
                    <div className="text-xs tabular-nums text-[#ecc474] mt-1">
                      {formatMoney(BASE_PRICES[key], currency)}+
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Technique Selector */}
          <div>
            <p className="text-xs font-medium text-[#7fb0f0] mb-2.5">{t.technique}</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {(['pencil', 'stippling'] as TechKey[]).map((key) => {
                const active = tech === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setTech(key)}
                    className={`px-4 py-3 rounded-xl border text-left text-sm font-medium transition-colors ${
                      active
                        ? 'border-[#d9a13b] bg-[#d9a13b]/14 text-[#f4f2ed]'
                        : 'border-[#6fa3e6]/16 bg-[#080f1e]/80 text-[#a6b0c3] hover:border-[#6fa3e6]/45 hover:text-[#f4f2ed]'
                    }`}
                  >
                    {key === 'pencil' ? t.pencil : t.stippling}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Faces & Framing */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <p className="text-xs font-medium text-[#7fb0f0] mb-2.5">{t.faces}</p>
              <div className="inline-flex p-1 rounded-xl bg-[#080f1e] border border-[#6fa3e6]/18 w-full">
                {([1, 2, 3] as const).map((cnt) => (
                  <button
                    key={cnt}
                    type="button"
                    onClick={() => setFaces(cnt)}
                    className={`flex-1 py-2 rounded-lg text-xs font-semibold tabular-nums transition-colors ${
                      faces === cnt
                        ? 'bg-[#2d62b5] text-[#f4f2ed]'
                        : 'text-[#a6b0c3] hover:text-[#f4f2ed]'
                    }`}
                  >
                    {cnt === 3 ? '3+' : cnt}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="text-xs font-medium text-[#7fb0f0] mb-2.5">{t.framing}</p>
              <div className="inline-flex p-1 rounded-xl bg-[#080f1e] border border-[#6fa3e6]/18 w-full">
                <button
                  type="button"
                  onClick={() => setFramed(false)}
                  className={`flex-1 py-2 px-2 rounded-lg text-xs font-medium transition-colors truncate ${
                    !framed
                      ? 'bg-[#2d62b5] text-[#f4f2ed]'
                      : 'text-[#a6b0c3] hover:text-[#f4f2ed]'
                  }`}
                >
                  {t.noFrame}
                </button>
                <button
                  type="button"
                  onClick={() => setFramed(true)}
                  className={`flex-1 py-2 px-2 rounded-lg text-xs font-medium transition-colors truncate ${
                    framed
                      ? 'bg-[#d9a13b] text-[#070b14]'
                      : 'text-[#a6b0c3] hover:text-[#f4f2ed]'
                  }`}
                >
                  + {lang === 'hy' ? 'Շրջանակ' : lang === 'ru' ? 'Рама' : 'Frame'} ({formatMoney(12000, currency)})
                </button>
              </div>
            </div>
          </div>

          {/* Priority Toggle */}
          <label className="inline-flex items-center gap-2.5 cursor-pointer text-xs text-[#d6dce8]">
            <input
              type="checkbox"
              checked={urgent}
              onChange={(e) => setUrgent(e.target.checked)}
              className="w-4 h-4 rounded accent-[#d9a13b]"
            />
            <span>{t.urgent}</span>
          </label>

          {/* Reference Photo Upload */}
          <div className="pt-2 border-t border-[#6fa3e6]/14">
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
            />
            {!refPhotoUrl ? (
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="inline-flex items-center gap-2 h-10 px-4 rounded-lg border border-dashed border-[#6fa3e6]/40 bg-[#080f1e]/60 text-xs font-medium text-[#d6dce8] hover:border-[#d9a13b]/70 transition-colors"
              >
                <Upload className="w-3.5 h-3.5 text-[#ecc474]" />
                {t.uploadRef}
              </button>
            ) : (
              <div className="space-y-2.5">
                <div className="flex items-center gap-3.5 p-2.5 rounded-xl border border-[#d9a13b]/40 bg-[#080f1e]/80">
                  <img
                    src={refPhotoUrl}
                    alt="Reference preview"
                    className="w-16 h-16 object-cover rounded-lg border border-[#6fa3e6]/25 shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-[#ecc474] truncate">{t.refAttachedLabel}</p>
                    <div className="flex items-center gap-3 mt-1.5">
                      <button
                        type="button"
                        onClick={() => fileRef.current?.click()}
                        className="text-[11px] text-[#7fb0f0] hover:underline"
                      >
                        {t.changeRef}
                      </button>
                      <button
                        type="button"
                        onClick={() => setRefPhotoUrl(null)}
                        className="inline-flex items-center gap-1 text-[11px] text-[#a6b0c3] hover:text-[#f4f2ed]"
                      >
                        <X className="w-3 h-3" />
                        {t.removeRef}
                      </button>
                    </div>
                  </div>
                </div>
                <PhotoQualityChecker lang={lang} photoDataUrl={refPhotoUrl} />
              </div>
            )}
          </div>
        </div>

        {/* Summary Card */}
        <div className="rounded-xl border border-[#d9a13b]/35 bg-gradient-to-b from-[#132444]/85 to-[#091224]/95 p-6 space-y-5">
          <div>
            <p className="text-xs text-[#7fb0f0]">{t.estPrice}</p>
            <p className="mt-1 font-display text-2xl sm:text-3xl font-semibold text-gold-blue tabular-nums">
              {formatMoney(estimate.total, currency)} – {formatMoney(estimate.high, currency)}
            </p>
            {currency !== 'AMD' && (
              <p className="mt-1 text-[11px] text-[#8f9cb5] tabular-nums">
                ≈ {estimate.total.toLocaleString()} – {estimate.high.toLocaleString()} ֏
              </p>
            )}
          </div>

          <div className="flex items-center gap-2.5 py-3 border-y border-[#6fa3e6]/16 text-sm text-[#e6e9ef]">
            <Clock className="w-4 h-4 text-[#ecc474] shrink-0" />
            <span>
              {t.estDays}:{' '}
              <strong className="tabular-nums text-[#f4f2ed]">
                {estimate.minDays}–{estimate.maxDays} {t.daysSuffix}
              </strong>
            </span>
          </div>

          <p className="text-xs text-[#a6b0c3] leading-relaxed">{t.note}</p>

          <button
            type="button"
            onClick={handleApply}
            className="w-full inline-flex items-center justify-center gap-2 h-11 px-5 rounded-lg bg-[#d9a13b] text-[#070b14] text-sm font-semibold hover:bg-[#ecc474] transition-colors shadow-[0_10px_28px_-10px_rgba(217,161,59,0.55)]"
          >
            <Send className="w-4 h-4" />
            {t.sendBtn}
          </button>
        </div>
      </div>
    </section>
  );
};
