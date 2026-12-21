import React, { useEffect, useMemo, useState } from 'react';
import {
  computeEstimate,
  formatAMD,
  Lang,
  PRICING_DATA,
  UI_TEXT,
} from '../data/portfolioData';

import { Currency, formatMoney } from '../lib/currency';
import { resolvePromoPercent, SiteSettings } from '../lib/promoAndVcard';
import { emitToast } from './ExperienceEnhancements';

interface CalculatorAndPricingProps {
  lang: Lang;
  currency: Currency;
  siteSettings?: SiteSettings | null;
  externalDims?: { w: number; h: number; nonce: number } | null;
  onSendPreset: (type: string, text: string) => void;
}

function formatPriceString(raw: string, currency: Currency): string {
  if (currency === 'AMD') return raw;
  const nums = raw.match(/\d[\d,\s]*/g);
  if (!nums || nums.length === 0) return raw;
  const cleanNums = nums.map((n) => Number(n.replace(/[^\d]/g, ''))).filter((n) => n >= 1000);
  if (cleanNums.length === 0) return raw;
  if (cleanNums.length >= 2) {
    return `${formatMoney(cleanNums[0], currency)} – ${formatMoney(cleanNums[1], currency)}`;
  }
  const suffix = raw.includes('/քմ')
    ? '/քմ'
    : raw.includes('/м²')
    ? '/м²'
    : raw.includes('/m²')
    ? '/m²'
    : raw.includes('+')
    ? '+'
    : '';
  return `${formatMoney(cleanNums[0], currency)}${suffix}`;
}

export const CalculatorAndPricing: React.FC<CalculatorAndPricingProps> = ({
  lang,
  currency,
  siteSettings,
  externalDims,
  onSendPreset,
}) => {
  const t = UI_TEXT[lang];
  const prices = PRICING_DATA[lang];

  const [width, setWidth] = useState(() => {
    try {
      const s = JSON.parse(localStorage.getItem('ra_saved_estimate') || 'null');
      return s?.width ? Number(s.width) : 12;
    } catch {
      return 12;
    }
  });
  const [height, setHeight] = useState(() => {
    try {
      const s = JSON.parse(localStorage.getItem('ra_saved_estimate') || 'null');
      return s?.height ? Number(s.height) : 3;
    } catch {
      return 3;
    }
  });
  const [surface, setSurface] = useState(() => {
    try {
      const s = JSON.parse(localStorage.getItem('ra_saved_estimate') || 'null');
      return typeof s?.surface === 'string' ? s.surface : 'wall';
    } catch {
      return 'wall';
    }
  });
  const [detail, setDetail] = useState(() => {
    try {
      const s = JSON.parse(localStorage.getItem('ra_saved_estimate') || 'null');
      return typeof s?.detail === 'string' ? s.detail : 'medium';
    } catch {
      return 'medium';
    }
  });
  const [promoInput, setPromoInput] = useState('');

  useEffect(() => {
    if (!externalDims) return;
    setWidth(externalDims.w);
    setHeight(externalDims.h);
  }, [externalDims]);

  const area = useMemo(() => Math.max(0.5, width || 0) * Math.max(0.5, height || 0), [width, height]);
  const estimate = useMemo(() => computeEstimate(area, detail), [area, detail]);
  const discountPct = useMemo(
    () => resolvePromoPercent(promoInput, siteSettings),
    [promoInput, siteSettings]
  );
  const finalMin = Math.round(estimate.min * (1 - discountPct / 100));
  const finalMax = Math.round(estimate.max * (1 - discountPct / 100));

  // Estimated working days & paint liters based on surface + detail complexity
  const workMetrics = useMemo(() => {
    const rate = detail === 'basic' ? 14 : detail === 'high' ? 6 : 9; // m² per day
    const daysMin = Math.max(1, Math.floor(area / (rate * 1.2)));
    const daysMax = Math.max(daysMin, Math.ceil(area / rate));
    const paintPerM2 = surface === 'garage' ? 0.34 : detail === 'high' ? 0.32 : 0.26;
    const liters = Math.max(1, Math.round(area * paintPerM2 * 10) / 10);
    return { daysMin, daysMax, liters };
  }, [area, detail, surface]);

  const surfaceLabel =
    surface === 'garage' ? t.optSurfGarage : surface === 'panel' ? t.optSurfPanel : t.optSurfWall;
  const detailLabel =
    detail === 'basic' ? t.optDetBasic : detail === 'high' ? t.optDetHigh : t.optDetMed;

  const summaryNote =
    lang === 'en'
      ? `Estimated area ${area.toFixed(1)} m² (${width}m × ${height}m). Approximate range based on detail & volume; final quote confirmed after inspecting the surface.`
      : lang === 'ru'
      ? `Расчётная площадь ${area.toFixed(1)} м² (${width} м × ${height} м). Ориентировочный диапазон с учётом детализации и объёма; точная цена уточняется после осмотра поверхности.`
      : `Հաշվարկված մակերեսը՝ ${area.toFixed(1)} քմ (${width}մ × ${height}մ)։ Կողմնորոշիչ արժեք՝ ըստ բարդության ու ծավալի։ Վերջնական գինը ճշտվում է մակերեսը տեսնելուց հետո։`;

  const handleTransferEstimate = () => {
    const areaText = `${area.toFixed(1)} ${t.unitArea}`;
    const rangeText = `${formatMoney(finalMin, currency)} – ${formatMoney(finalMax, currency)}`;
    const promoPart =
      discountPct > 0 ? ` [${promoInput.trim().toUpperCase()} -${discountPct}%]` : '';
    const amdRef =
      currency !== 'AMD' ? ` (${formatAMD(finalMin)} – ${formatAMD(finalMax)} ${t.unitCurr})` : '';
    onSendPreset(
      'mural',
      `${areaText} (${surfaceLabel}, ${detailLabel}, ${workMetrics.daysMin}–${workMetrics.daysMax}d, ~${workMetrics.liters}L, ${t.approx} ${rangeText}${amdRef}${promoPart}) — `
    );
  };

  return (
    <section id="calculator" className="scroll-mt-24 py-16 md:py-20 border-t border-[#6fa3e6]/15">
      <div className="mb-10 max-w-2xl">
        <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#f4f2ed]">
          {t.calcHeading}
        </h2>
        <p className="mt-3 text-[15px] text-[#a6b0c3] leading-relaxed">{t.calcSub}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
        {/* Estimator */}
        <div className="flex flex-col rounded-2xl border border-[#6fa3e6]/22 bg-[#0d172a]/90 p-6 sm:p-7">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
            <label className="flex flex-col gap-1.5 text-xs text-[#a6a29a]">
              <span>{t.lblCalcW}</span>
              <input
                type="number"
                min={0.5}
                max={300}
                step={0.5}
                value={width}
                onChange={(e) => setWidth(Number(e.target.value))}
                className="h-11 px-3.5 rounded-lg bg-[#0b0b0d] border border-white/[0.12] text-sm text-[#f3f1ec] tabular-nums focus:outline-none focus:border-[#d9a13b]"
              />
            </label>

            <label className="flex flex-col gap-1.5 text-xs text-[#a6a29a]">
              <span>{t.lblCalcH}</span>
              <input
                type="number"
                min={0.5}
                max={50}
                step={0.5}
                value={height}
                onChange={(e) => setHeight(Number(e.target.value))}
                className="h-11 px-3.5 rounded-lg bg-[#0b0b0d] border border-white/[0.12] text-sm text-[#f3f1ec] tabular-nums focus:outline-none focus:border-[#d9a13b]"
              />
            </label>

            <label className="flex flex-col gap-1.5 text-xs text-[#a6a29a]">
              <span>{t.lblCalcS}</span>
              <select
                value={surface}
                onChange={(e) => setSurface(e.target.value)}
                className="h-11 px-3 rounded-lg bg-[#0b0b0d] border border-white/[0.12] text-sm text-[#f3f1ec] focus:outline-none focus:border-[#d9a13b]"
              >
                <option value="wall">{t.optSurfWall}</option>
                <option value="garage">{t.optSurfGarage}</option>
                <option value="panel">{t.optSurfPanel}</option>
              </select>
            </label>

            <label className="flex flex-col gap-1.5 text-xs text-[#a6a29a]">
              <span>{t.lblCalcD}</span>
              <select
                value={detail}
                onChange={(e) => setDetail(e.target.value)}
                className="h-11 px-3 rounded-lg bg-[#0b0b0d] border border-white/[0.12] text-sm text-[#f3f1ec] focus:outline-none focus:border-[#d9a13b]"
              >
                <option value="basic">{t.optDetBasic}</option>
                <option value="medium">{t.optDetMed}</option>
                <option value="high">{t.optDetHigh}</option>
              </select>
            </label>
          </div>

          <div className="mt-auto pt-6 border-t border-white/[0.08] space-y-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div className="text-2xl font-semibold text-[#ecc474] tabular-nums">
                {area.toFixed(1)} {t.unitArea}
              </div>
              <div className="text-right">
                <div className="text-xl font-semibold text-[#f3f1ec] tabular-nums">
                  {formatMoney(finalMin, currency)} – {formatMoney(finalMax, currency)}
                </div>
                {discountPct > 0 && (
                  <div className="text-[11px] text-emerald-300 tabular-nums mt-0.5">
                    -{discountPct}% ({promoInput.trim().toUpperCase()})
                  </div>
                )}
                {currency !== 'AMD' && (
                  <div className="text-[11px] text-[#8f9cb5] tabular-nums mt-0.5">
                    ≈ {formatAMD(finalMin)} – {formatAMD(finalMax)} {t.unitCurr}
                  </div>
                )}
              </div>
            </div>

            {/* Mural Time & Paint Estimator */}
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="rounded-xl border border-[#6fa3e6]/18 bg-[#080f1e]/75 px-3.5 py-2.5">
                <div className="text-[#8f9cb5]">
                  {lang === 'hy' ? 'Մոտավոր ժամկետ' : lang === 'ru' ? 'Примерный срок' : 'Est. Time'}
                </div>
                <div className="mt-0.5 text-sm font-semibold text-[#f4f2ed] tabular-nums">
                  {workMetrics.daysMin === workMetrics.daysMax
                    ? `${workMetrics.daysMin}`
                    : `${workMetrics.daysMin}–${workMetrics.daysMax}`}{' '}
                  {lang === 'hy' ? 'օր' : lang === 'ru' ? 'дн.' : 'days'}
                </div>
              </div>
              <div className="rounded-xl border border-[#6fa3e6]/18 bg-[#080f1e]/75 px-3.5 py-2.5">
                <div className="text-[#8f9cb5]">
                  {lang === 'hy' ? 'Մոտավոր ներկ' : lang === 'ru' ? 'Примерный расход' : 'Est. Paint'}
                </div>
                <div className="mt-0.5 text-sm font-semibold text-[#7fb0f0] tabular-nums">
                  ~{workMetrics.liters} {lang === 'hy' ? 'լ' : lang === 'ru' ? 'л' : 'L'}
                </div>
              </div>
            </div>

            {/* Promo / Discount Code */}
            <label className="flex flex-col gap-1.5 text-xs text-[#a6a29a]">
              <span>
                {lang === 'hy'
                  ? 'Պրոմո-կոդ / զեղչի կոդ (ըստ ցանկության)'
                  : lang === 'ru'
                  ? 'Промокод / скидка (необязательно)'
                  : 'Promo / discount code (optional)'}
              </span>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  maxLength={24}
                  value={promoInput}
                  onChange={(e) => setPromoInput(e.target.value)}
                  placeholder="ATAYAN10"
                  className="flex-1 h-9 px-3 rounded-lg bg-[#0b0b0d] border border-white/[0.12] text-xs uppercase text-[#f3f1ec] focus:outline-none focus:border-[#d9a13b]"
                />
                {promoInput.trim() && (
                  <span
                    className={`text-[11px] font-medium whitespace-nowrap ${
                      discountPct > 0 ? 'text-emerald-300' : 'text-rose-300'
                    }`}
                  >
                    {discountPct > 0
                      ? `-${discountPct}%`
                      : lang === 'hy'
                      ? 'Սխալ կոդ'
                      : lang === 'ru'
                      ? 'Не найден'
                      : 'Invalid'}
                  </span>
                )}
              </div>
            </label>

            <p className="text-xs text-[#a6a29a] leading-relaxed">{summaryNote}</p>
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={handleTransferEstimate}
                className="flex-1 sm:flex-none h-10 px-5 rounded-lg bg-[#d9a13b] text-[#0b0b0d] text-sm font-medium hover:bg-[#e9bf6c] transition-colors"
              >
                {t.calcToForm}
              </button>
              <button
                type="button"
                onClick={() => {
                  try {
                    localStorage.setItem(
                      'ra_saved_estimate',
                      JSON.stringify({ width, height, surface, detail })
                    );
                  } catch {
                    // ignore storage errors
                  }
                  emitToast(
                    lang === 'hy'
                      ? 'Հաշվարկը պահպանվեց'
                      : lang === 'ru'
                      ? 'Расчёт сохранён'
                      : 'Estimate saved'
                  );
                }}
                className="h-10 px-4 rounded-lg border border-[#6fa3e6]/30 text-xs font-medium text-[#d6dce8] hover:border-[#d9a13b]/65 hover:text-[#ecc474] transition-colors whitespace-nowrap"
              >
                {lang === 'hy' ? 'Հիշել իմ հաշվարկը' : lang === 'ru' ? 'Сохранить расчёт' : 'Save Estimate'}
              </button>
            </div>
          </div>
        </div>

        {/* Indicative Price Guide */}
        <div className="flex flex-col rounded-2xl border border-[#6fa3e6]/22 bg-[#0d172a]/90 p-6 sm:p-7 gap-6">
          <div>
            <h3 className="text-lg font-semibold text-[#f3f1ec]">{t.priceGuideTitle}</h3>
            <p className="mt-1 text-sm text-[#a6a29a]">{t.priceGuideSub}</p>
          </div>

          <div>
            <p className="text-xs font-medium text-[#d9a13b] mb-2">{t.pgMuralTitle}</p>
            <div className="divide-y divide-white/[0.07] border-y border-white/[0.07]">
              {prices.murals.map((row) => (
                <button
                  key={row.title}
                  type="button"
                  onClick={() => onSendPreset(row.type, row.msg)}
                  className="w-full py-3 flex items-center justify-between gap-4 text-left hover:bg-white/[0.03] px-1 transition-colors"
                >
                  <div>
                    <div className="text-sm font-medium text-[#f3f1ec]">{row.title}</div>
                    <div className="text-xs text-[#858179]">{row.sub}</div>
                  </div>
                  <span className="text-sm font-semibold text-[#d9a13b] tabular-nums whitespace-nowrap">
                    {formatPriceString(row.price, currency)}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="text-xs font-medium text-[#d9a13b] mb-2">{t.pgPortraitTitle}</p>
            <div className="divide-y divide-white/[0.07] border-y border-white/[0.07]">
              {prices.portraits.map((row) => (
                <button
                  key={row.title}
                  type="button"
                  onClick={() => onSendPreset(row.type, row.msg)}
                  className="w-full py-3 flex items-center justify-between gap-4 text-left hover:bg-white/[0.03] px-1 transition-colors"
                >
                  <div>
                    <div className="text-sm font-medium text-[#f3f1ec]">{row.title}</div>
                    <div className="text-xs text-[#858179]">{row.sub}</div>
                  </div>
                  <span className="text-sm font-semibold text-[#d9a13b] tabular-nums whitespace-nowrap">
                    {formatPriceString(row.price, currency)}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <p className="text-xs text-[#858179] mt-auto">{t.priceFootnote}</p>
        </div>
      </div>
    </section>
  );
};
